import { randomBytes } from "node:crypto";
import { hash } from "@node-rs/argon2";
import { type Kysely, sql } from "kysely";
import type { Database } from "../../src/server/db.js";
import { ajustarIdentidades } from "../../src/server/identidades.js";
import { type Ctx, Interrumpido, info } from "./comprobaciones.js";

/*
 * Elección de los datos del recorrido, siempre por consulta y de forma determinista (el id más bajo
 * que cumple el criterio): ni un id inventado ni un dato personal en la salida (solo ids).
 * Y la preparación mínima que la API no puede hacer: la persona de la web que escribe, en el esquema
 * `expedientes` (adaptador provisional de identidad).
 */

export const CORREO_CERT = "cert-recorrido@ejemplo.test";

export type Datos = {
  /** `TbUsuariosAplicaciones.ID` de la persona que escribe. */
  u0: number;
  /** Los dos responsables que se asignan en Entidades. */
  responsables: [number, number];
  calidad: number | null;
  seguridad: number | null;
  organo: number;
  ejercito: { id: number; nombre: string };
  grado: number | null;
  oficina: number | null;
  /** Hasta dos del catálogo: el segundo se añade y se quita. */
  comerciales: number[];
  cpvs: number[];
  racs: number[];
  lugares: number[];
  pecal: number[];
  /** `CadenaPECAL` con el primer PECAL y con los dos (orden de la base: `ORDER BY pecal`). */
  cadenaPecal: [string, string | null];
  /** Un suministrador de consorcio propio y dos que no lo son. */
  propio: number;
  ajenos: [number, number];
};

const L = "expedientes_legacy";

async function primeros(
  db: Kysely<Database>,
  tabla: string,
  columna: string,
  n: number,
  donde = sql`true`,
): Promise<number[]> {
  const { rows } = await sql<{ id: number }>`SELECT ${sql.ref(columna)} AS id
    FROM ${sql.table(`${L}.${tabla}`)} WHERE ${donde} ORDER BY ${sql.ref(columna)} LIMIT ${n}`.execute(
    db,
  );
  return rows.map((r) => r.id);
}

const exigir = (valores: number[], minimo: number, que: string): number[] => {
  if (valores.length < minimo) throw new Interrumpido(`Catálogo sin datos suficientes: ${que}`);
  return valores;
};

/** Elige la persona que escribe: la ya mapeada a la web o, si no, la de menor id sin fila de TbUltimoCambio. */
async function elegirPersona(db: Kysely<Database>): Promise<number> {
  let rows: { id: number }[];
  try {
    rows = (
      await sql<{ id: number }>`SELECT l.id
        FROM lanzadera_legacy.tbusuariosaplicaciones l
        WHERE NOT EXISTS (SELECT 1 FROM expedientes.usuarios u
                          WHERE u.id_lanzadera = l.id AND u.email <> ${CORREO_CERT})
        ORDER BY EXISTS (SELECT 1 FROM expedientes.usuarios u
                         WHERE u.id_lanzadera = l.id AND u.email = ${CORREO_CERT}) DESC,
                 EXISTS (SELECT 1 FROM ${sql.table(`${L}.tbultimocambio`)} c
                         WHERE c.idusuariocambio = l.id),
                 l.id
        LIMIT 1`.execute(db)
    ).rows;
  } catch {
    throw new Interrumpido("No se puede leer lanzadera_legacy.tbusuariosaplicaciones");
  }
  const id = rows[0]?.id;
  if (id === undefined) throw new Interrumpido("Sin personas elegibles en la Lanzadera");
  return id;
}

export async function elegirDatos(ctx: Pick<Ctx, "db" | "salida">): Promise<Datos> {
  const { db } = ctx;
  const u0 = await elegirPersona(db);

  const personas = (
    await sql<{ id: number }>`SELECT id FROM lanzadera_legacy.tbusuariosaplicaciones
      WHERE id <> ${u0} ORDER BY id LIMIT 2`.execute(db)
  ).rows.map((r) => r.id);
  const [r1, r2] = exigir(personas, 2, "dos personas más en la Lanzadera");

  const conRol = async (rol: string): Promise<number | null> =>
    (
      await sql<{ id: number | null }>`SELECT min(r.idusuario) AS id
        FROM ${sql.table(`${L}.tbresponsablesporrol`)} r
        JOIN lanzadera_legacy.tbusuariosaplicaciones l ON l.id = r.idusuario
        WHERE lower(r.rol) = ${rol}`.execute(db)
    ).rows[0]?.id ?? null;

  const [organo] = exigir(
    await primeros(db, "tborganoscontratacion", "idorganocontratacion", 1),
    1,
    "órganos de contratación",
  );
  const ejercitos = await sql<{ id: number; nombre: string }>`
    SELECT idejercito AS id, ejercito AS nombre FROM ${sql.table(`${L}.tbejercitos`)}
    WHERE btrim(coalesce(ejercito, '')) <> '' AND lower(ejercito) <> 'n/a'
    ORDER BY idejercito LIMIT 1`.execute(db);
  const ejercito = ejercitos.rows[0];
  if (!ejercito) throw new Interrumpido("Catálogo sin datos suficientes: ejércitos");

  const pecal = exigir(
    await primeros(
      db,
      "tbpecal",
      "idpecal",
      2,
      sql`btrim(coalesce(pecal, '')) <> '' AND lower(pecal) <> 'n/a'`,
    ),
    1,
    "PECAL",
  );
  const cadena = async (ids: number[]): Promise<string | null> =>
    ids.length === 0
      ? null
      : ((
          await sql<{ c: string }>`SELECT string_agg(p, '|' ORDER BY p) AS c
            FROM (SELECT DISTINCT pecal AS p FROM ${sql.table(`${L}.tbpecal`)}
                  WHERE idpecal = ANY(${ids}::int[])) x`.execute(db)
        ).rows[0]?.c ?? null);

  const propio = exigir(
    await primeros(
      db,
      "tbsuministradores",
      "idsuministrador",
      1,
      sql`lower(coalesce(consorciopropio, 'No')) = 'sí'`,
    ),
    1,
    "suministradores de consorcio propio",
  )[0] as number;
  const ajenos = exigir(
    await primeros(
      db,
      "tbsuministradores",
      "idsuministrador",
      2,
      sql`lower(coalesce(consorciopropio, 'No')) <> 'sí'`,
    ),
    2,
    "dos suministradores que no son de consorcio propio",
  );

  const datos: Datos = {
    u0,
    responsables: [r1 as number, r2 as number],
    calidad: await conRol("calidad"),
    seguridad: await conRol("seguridad"),
    organo: organo as number,
    ejercito,
    grado: (await primeros(db, "tbgradosclasificacion", "idgradoclasificacion", 1))[0] ?? null,
    oficina: (await primeros(db, "tboficinasprograma", "idoficinaprograma", 1))[0] ?? null,
    comerciales: exigir(await primeros(db, "tbcomerciales", "idcomercial", 2), 1, "comerciales"),
    cpvs: exigir(await primeros(db, "tbcpv", "idcpv", 2), 1, "CPV"),
    racs: exigir(await primeros(db, "tbracs", "idrac", 2), 1, "RAC"),
    lugares: exigir(await primeros(db, "tblugaresejecucion", "idlugarejecucion", 2), 1, "lugares"),
    pecal,
    cadenaPecal: [(await cadena(pecal.slice(0, 1))) as string, await cadena(pecal)],
    propio,
    ajenos: [ajenos[0] as number, ajenos[1] as number],
  };
  info(
    ctx,
    `selección (solo ids): persona Lanzadera=${u0}, responsables=${datos.responsables.join(",")}, calidad=${datos.calidad ?? "-"}, seguridad=${datos.seguridad ?? "-"}, órgano=${datos.organo}, ejército=${datos.ejercito.id}, grado=${datos.grado ?? "-"}, oficina=${datos.oficina ?? "-"}, comerciales=${datos.comerciales.join(",")}, cpv=${datos.cpvs.join(",")}, rac=${datos.racs.join(",")}, lugares=${datos.lugares.join(",")}, pecal=${datos.pecal.join(",")}, suministrador propio=${datos.propio}, ajenos=${datos.ajenos.join(",")}`,
  );
  return datos;
}

/**
 * Lo mínimo que la API no puede hacer, solo en el esquema `expedientes`:
 *  - la persona de la web que escribe (perfil Tramitación), con la contraseña de esta ejecución (nunca
 *    se muestra) y mapeada a su persona de la Lanzadera;
 *  - una persona web por cada responsable con el MISMO id que en la Lanzadera: la web valida y guarda
 *    el responsable por `expedientes.usuarios.id` (entidades-ficha.ts `altaResponsable`, catalogo-combos.ts
 *    `porRol`) y la FK de la base común lo exige de la Lanzadera, así que solo coinciden si los ids coinciden.
 *    Es el único `INSERT` con id explícito del recorrido y no toca `*_legacy`; si la fila ya existe
 *    (mismo id o correo) se respeta tal cual.
 * Devuelve la contraseña de la persona que escribe.
 */
export async function prepararPersonas(db: Kysely<Database>, datos: Datos): Promise<string> {
  const password = randomBytes(24).toString("hex");
  const hashPassword = await hash(password);
  const espejos = new Set(
    [...datos.responsables, datos.calidad, datos.seguridad].filter((x): x is number => x !== null),
  );
  const hashAjeno = await hash(randomBytes(24).toString("hex"));
  for (const id of espejos) {
    await sql`INSERT INTO expedientes.usuarios
        (id, email, nombre, cargo, perfil, es_admin, password_hash)
      OVERRIDING SYSTEM VALUE
      VALUES (${id}, ${`cert-persona-${id}@ejemplo.test`}, ${`Persona de certificación ${id}`},
        'Certificación', 'Consulta', false, ${hashAjeno})
      ON CONFLICT DO NOTHING`.execute(db);
  }
  // Las secuencias de `expedientes` por encima de los ids explícitos (herramienta del proyecto).
  await ajustarIdentidades(db, "expedientes");
  await sql`INSERT INTO expedientes.usuarios
      (email, nombre, cargo, perfil, es_admin, password_hash, id_lanzadera, usuario_red)
    VALUES (${CORREO_CERT}, 'Persona de certificación', 'Certificación', 'Tramitación', false,
      ${hashPassword}, ${datos.u0}, 'cert.recorrido')
    ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash,
      perfil = 'Tramitación', es_admin = false, id_lanzadera = EXCLUDED.id_lanzadera,
      fallos_login = 0, bloqueado_hasta = NULL`.execute(db);
  return password;
}
