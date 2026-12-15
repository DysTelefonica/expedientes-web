import ExcelJS from "exceljs";
import type { FastifyInstance } from "fastify";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { CONSULTA, crearApp, limpiarEstado, MARTA, sesionDe, TRAMITADORA } from "./helpers.js";
import { type BdTemporal, crearBd } from "./pg.js";

const VERSION = "2026-011";
const SOLO_LECTURA = { error: "Solo lectura: estás viendo como otra persona" };
const SOLO_ADMIN = { error: "Solo las personas administradoras pueden hacer esto." };
const XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const MOTIVO = "Incidencia: no ve el expediente de su responsable";
const MOTIVO_ACTUAR = "Reproducir el error con su perfil exacto";

let bd: BdTemporal;
let app: FastifyInstance;

beforeAll(async () => {
  bd = await crearBd();
});
afterAll(async () => {
  await bd.cerrar();
});
beforeEach(async () => {
  await limpiarEstado(bd.db);
  await bd.db.deleteFrom("expedientes.catalogo_respuestas").execute();
  await bd.db.deleteFrom("expedientes.catalogo_cierres").execute();
  app = await crearApp(bd, { ahora: () => new Date("2026-12-15T10:00:00Z") });
});
afterEach(async () => {
  await app.close();
});

type Cabeceras = { cookie: string } & Record<string, string>;

const idDe = async (email: string) =>
  (
    await bd.db
      .selectFrom("expedientes.usuarios")
      .select("id")
      .where("email", "=", email)
      .executeTakeFirstOrThrow()
  ).id;
const nombreDe = async (email: string) =>
  (
    await bd.db
      .selectFrom("expedientes.usuarios")
      .select("nombre")
      .where("email", "=", email)
      .executeTakeFirstOrThrow()
  ).nombre;
const respuestas = () =>
  bd.db
    .selectFrom("expedientes.catalogo_respuestas")
    .select(["usuario_id", "funcion_id", "decision", "comentario", "version"])
    .orderBy("usuario_id")
    .orderBy("funcion_id")
    .execute();
const cierres = () =>
  bd.db
    .selectFrom("expedientes.catalogo_cierres")
    .select(["usuario_id", "version", "terminado_en"])
    .orderBy("usuario_id")
    .execute();
const nada = async () => ({ respuestas: await respuestas(), cierres: await cierres() });

const guardar = (headers: Cabeceras | undefined, funcion: string, payload: unknown) =>
  app.inject({
    method: "PUT",
    url: `/api/catalogo/respuestas/${funcion}`,
    ...(headers && { headers }),
    payload: payload as object,
  });
const terminar = (headers: Cabeceras | undefined, payload: unknown) =>
  app.inject({
    method: "PUT",
    url: "/api/catalogo/terminado",
    ...(headers && { headers }),
    payload: payload as object,
  });
const leer = (headers: Cabeceras | undefined, url = "/api/catalogo") =>
  app.inject({ method: "GET", url, ...(headers && { headers }) });

describe("GET /api/catalogo", () => {
  it("devuelve el cuestionario de la versión 2026-011 con sus 17 áreas y 185 funciones, sin respuestas", async () => {
    const res = await leer(await sesionDe(app, TRAMITADORA));
    expect(res.statusCode).toBe(200);
    const cuerpo = res.json();
    expect(cuerpo).toMatchObject({ version: VERSION, respuestas: {}, terminado: false });
    expect(cuerpo.areas).toHaveLength(17);
    expect(cuerpo.funciones).toHaveLength(185);
    expect(cuerpo.funciones[0]).toEqual({
      id: "EXP-001",
      area: "a1",
      nombre: "Pantalla de arranque",
      descripcion: expect.stringContaining("EXPEDIENTES · Control y Gestión de los Expedientes"),
      donde: "Al abrir la aplicación",
      quien: "Todos los usuarios",
      uso: "normal",
    });
  });

  it("responde 401 sin sesión", async () => {
    const res = await leer(undefined);
    expect(res.statusCode).toBe(401);
  });
});

describe("PUT /api/catalogo/respuestas/:funcionId", () => {
  it("guarda la respuesta de quien la hace con la versión del catálogo", async () => {
    const headers = await sesionDe(app, TRAMITADORA);
    const res = await guardar(headers, "EXP-001", {
      decision: "queda",
      comentario: "La uso a diario",
    });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ decision: "queda", comentario: "La uso a diario" });
    expect(await respuestas()).toEqual([
      {
        usuario_id: await idDe(TRAMITADORA),
        funcion_id: "EXP-001",
        decision: "queda",
        comentario: "La uso a diario",
        version: VERSION,
      },
    ]);
    const catalogo = (await leer(headers)).json();
    expect(catalogo.respuestas).toEqual({
      "EXP-001": { decision: "queda", comentario: "La uso a diario" },
    });
  });

  it("cambia la respuesta sin duplicarla", async () => {
    const headers = await sesionDe(app, TRAMITADORA);
    await guardar(headers, "EXP-001", { decision: "queda", comentario: "" });
    const res = await guardar(headers, "EXP-001", { decision: "depreca", comentario: "Ya no" });
    expect(res.statusCode).toBe(200);
    const filas = await respuestas();
    expect(filas).toHaveLength(1);
    expect(filas[0]).toMatchObject({ decision: "depreca", comentario: "Ya no" });
  });

  it("sin decisión ni comentario borra la respuesta", async () => {
    const headers = await sesionDe(app, TRAMITADORA);
    await guardar(headers, "EXP-001", { decision: "nose", comentario: "" });
    const res = await guardar(headers, "EXP-001", { decision: null, comentario: "" });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ decision: null, comentario: "" });
    expect(await respuestas()).toEqual([]);
    expect((await leer(headers)).json().respuestas).toEqual({});
  });

  it("conserva un comentario sin decisión y recorta los espacios", async () => {
    const headers = await sesionDe(app, TRAMITADORA);
    const res = await guardar(headers, "EXP-002", { decision: null, comentario: "  Dudo  " });
    expect(res.json()).toEqual({ decision: null, comentario: "Dudo" });
    expect(await respuestas()).toMatchObject([{ decision: null, comentario: "Dudo" }]);
  });

  it("guarda cada respuesta con quien la hace, sin mezclar personas", async () => {
    await guardar(await sesionDe(app, TRAMITADORA), "EXP-001", {
      decision: "queda",
      comentario: "",
    });
    await guardar(await sesionDe(app, CONSULTA), "EXP-001", {
      decision: "depreca",
      comentario: "",
    });
    const filas = await respuestas();
    expect(filas.map((f) => f.decision).sort()).toEqual(["depreca", "queda"]);
    expect(new Set(filas.map((f) => f.usuario_id)).size).toBe(2);
  });

  it.each([
    ["una función que no existe", "EXP-999", { decision: "queda", comentario: "" }],
    ["un id con otra forma", "cualquiera", { decision: "queda", comentario: "" }],
    ["una decisión inválida", "EXP-001", { decision: "quizá", comentario: "" }],
    ["sin decisión", "EXP-001", { comentario: "x" }],
    [
      "un comentario demasiado largo",
      "EXP-001",
      { decision: "queda", comentario: "x".repeat(2001) },
    ],
    ["un comentario que no es texto", "EXP-001", { decision: "queda", comentario: 3 }],
  ])("responde 400 con %s y no guarda nada", async (_caso, funcion, payload) => {
    const res = await guardar(await sesionDe(app, TRAMITADORA), funcion, payload);
    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: expect.any(String) });
    expect(await nada()).toEqual({ respuestas: [], cierres: [] });
  });

  it("responde 401 sin sesión y no guarda nada", async () => {
    const res = await guardar(undefined, "EXP-001", { decision: "queda", comentario: "" });
    expect(res.statusCode).toBe(401);
    expect(await nada()).toEqual({ respuestas: [], cierres: [] });
  });
});

describe("PUT /api/catalogo/terminado", () => {
  it("marca y desmarca «He terminado» con la versión del catálogo", async () => {
    const headers = await sesionDe(app, TRAMITADORA);
    const res = await terminar(headers, { terminado: true });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ terminado: true });
    expect(await cierres()).toMatchObject([
      { usuario_id: await idDe(TRAMITADORA), version: VERSION },
    ]);
    expect((await leer(headers)).json().terminado).toBe(true);

    // Repetirlo no duplica la fila.
    await terminar(headers, { terminado: true });
    expect(await cierres()).toHaveLength(1);

    const quitar = await terminar(headers, { terminado: false });
    expect(quitar.json()).toEqual({ terminado: false });
    expect(await cierres()).toEqual([]);
    expect((await leer(headers)).json().terminado).toBe(false);
  });

  it("terminar no impide cambiar respuestas", async () => {
    const headers = await sesionDe(app, TRAMITADORA);
    await terminar(headers, { terminado: true });
    const res = await guardar(headers, "EXP-001", { decision: "queda", comentario: "" });
    expect(res.statusCode).toBe(200);
  });

  it.each([
    ["sin el campo", {}],
    ["con un valor que no es booleano", { terminado: "si" }],
  ])("responde 400 %s y no guarda nada", async (_caso, payload) => {
    const res = await terminar(await sesionDe(app, TRAMITADORA), payload);
    expect(res.statusCode).toBe(400);
    expect(await nada()).toEqual({ respuestas: [], cierres: [] });
  });

  it("responde 401 sin sesión", async () => {
    const res = await terminar(undefined, { terminado: true });
    expect(res.statusCode).toBe(401);
    expect(await cierres()).toEqual([]);
  });
});

describe("suplantación", () => {
  async function martaComoTramitadora() {
    const headers = await sesionDe(app, MARTA);
    const res = await app.inject({
      method: "POST",
      url: "/api/suplantacion",
      headers,
      payload: { sujetoId: await idDe(TRAMITADORA), motivo: MOTIVO, minutos: 30 },
    });
    expect(res.statusCode).toBe(201);
    return headers;
  }

  it("«Ver como» rechaza guardar respuestas y «He terminado», y no guarda nada", async () => {
    const headers = await martaComoTramitadora();
    const a = await guardar(headers, "EXP-001", { decision: "queda", comentario: "" });
    expect(a.statusCode).toBe(403);
    expect(a.json()).toEqual(SOLO_LECTURA);
    const b = await terminar(headers, { terminado: true });
    expect(b.statusCode).toBe(403);
    expect(b.json()).toEqual(SOLO_LECTURA);
    expect(await nada()).toEqual({ respuestas: [], cierres: [] });
    // Leer sí: ve lo de la persona vista.
    expect((await leer(headers)).statusCode).toBe(200);
  });

  it("«Actuar como» guarda como el sujeto y audita ambas identidades", async () => {
    const headers = await martaComoTramitadora();
    const escalar = await app.inject({
      method: "POST",
      url: "/api/suplantacion/actuar",
      headers,
      payload: { motivo: MOTIVO_ACTUAR },
    });
    expect(escalar.statusCode).toBe(200);

    const sinConfirmar = await guardar(headers, "EXP-001", { decision: "queda", comentario: "" });
    expect(sinConfirmar.statusCode).toBe(428);
    expect(await nada()).toEqual({ respuestas: [], cierres: [] });

    const confirmado = { ...headers, "x-confirmar-actuar": "1" };
    const res = await guardar(confirmado, "EXP-001", { decision: "depreca", comentario: "" });
    expect(res.statusCode).toBe(200);
    const sujeto = await idDe(TRAMITADORA);
    expect(await respuestas()).toMatchObject([{ usuario_id: sujeto, decision: "depreca" }]);

    const auditoria = await bd.db
      .selectFrom("expedientes.auditoria")
      .select(["actor_id", "sujeto_id", "metodo", "ruta", "resultado"])
      .where("metodo", "=", "PUT")
      .orderBy("id")
      .execute();
    const marta = await idDe(MARTA);
    const ruta = "/api/catalogo/respuestas/EXP-001";
    // El intento sin confirmar y el guardado confirmado, ambos con actor y sujeto.
    expect(auditoria).toEqual([
      { actor_id: marta, sujeto_id: sujeto, metodo: "PUT", ruta, resultado: 428 },
      { actor_id: marta, sujeto_id: sujeto, metodo: "PUT", ruta, resultado: 200 },
    ]);
  });
});

/** Respuestas de prueba: dos personas discrepan en EXP-001; una comenta EXP-002. */
async function sembrarRespuestas() {
  const carla = await sesionDe(app, TRAMITADORA);
  const pelayo = await sesionDe(app, CONSULTA);
  await guardar(carla, "EXP-001", { decision: "queda", comentario: "La uso a diario" });
  await guardar(pelayo, "EXP-001", { decision: "depreca", comentario: "" });
  await guardar(carla, "EXP-002", { decision: "nose", comentario: "No sé" });
  await guardar(pelayo, "EXP-003", { decision: null, comentario: "Solo comento" });
  await terminar(carla, { terminado: true });
  return { carla, pelayo };
}

describe("GET /api/catalogo/resultados", () => {
  it.each([
    ["sin sesión", undefined, 401],
    ["una tramitadora", TRAMITADORA, 403],
  ])("responde %s con %s", async (_caso, email, estado) => {
    const headers = email ? await sesionDe(app, email) : undefined;
    const res = await leer(headers, "/api/catalogo/resultados");
    expect(res.statusCode).toBe(estado);
    if (estado === 403) expect(res.json()).toEqual(SOLO_ADMIN);
  });

  it("cuenta por función, lista los comentarios con su autor y el progreso de cada persona", async () => {
    await sembrarRespuestas();
    const res = await leer(await sesionDe(app, MARTA), "/api/catalogo/resultados");
    expect(res.statusCode).toBe(200);
    const r = res.json();
    expect(r.version).toBe(VERSION);
    expect(r.totalFunciones).toBe(185);
    expect(r.funciones).toHaveLength(185);

    const f = (id: string) => r.funciones.find((x: { id: string }) => x.id === id);
    expect(f("EXP-001")).toEqual({
      id: "EXP-001",
      queda: 1,
      depreca: 1,
      nose: 0,
      sinRespuesta: Number(r.personas.length) - 2,
      comentarios: [
        { persona: await nombreDe(TRAMITADORA), decision: "queda", texto: "La uso a diario" },
      ],
    });
    expect(f("EXP-002")).toMatchObject({ queda: 0, depreca: 0, nose: 1 });
    // Un comentario sin decisión cuenta como sin respuesta pero se muestra.
    expect(f("EXP-003")).toMatchObject({
      queda: 0,
      depreca: 0,
      nose: 0,
      sinRespuesta: r.personas.length,
      comentarios: [{ decision: null, texto: "Solo comento" }],
    });
    expect(f("EXP-004")).toMatchObject({ sinRespuesta: r.personas.length, comentarios: [] });

    const persona = (id: number) => r.personas.find((p: { id: number }) => p.id === id);
    expect(persona(await idDe(TRAMITADORA))).toEqual({
      id: await idDe(TRAMITADORA),
      nombre: await nombreDe(TRAMITADORA),
      respondidas: 2,
      terminado: true,
      terminadoEn: "2026-12-15T10:00:00.000Z",
    });
    // Un comentario sin decisión no cuenta como respondida.
    expect(persona(await idDe(CONSULTA))).toMatchObject({
      respondidas: 1,
      terminado: false,
      terminadoEn: null,
    });
    expect(persona(await idDe(MARTA))).toMatchObject({ respondidas: 0, terminado: false });
  });
});

describe("GET /api/catalogo/resultados.xlsx", () => {
  it.each([
    ["sin sesión", undefined, 401],
    ["una tramitadora", TRAMITADORA, 403],
  ])("responde %s con %s", async (_caso, email, estado) => {
    const headers = email ? await sesionDe(app, email) : undefined;
    const res = await leer(headers, "/api/catalogo/resultados.xlsx");
    expect(res.statusCode).toBe(estado);
  });

  it("exporta una fila por persona y función respondida", async () => {
    await sembrarRespuestas();
    const res = await app.inject({
      method: "GET",
      url: "/api/catalogo/resultados.xlsx",
      headers: await sesionDe(app, MARTA),
    });
    expect(res.statusCode).toBe(200);
    expect(res.headers["content-type"]).toBe(XLSX);
    expect(res.headers["content-disposition"]).toBe(
      'attachment; filename="catalogo-funciones-20261215.xlsx"',
    );
    const libro = new ExcelJS.Workbook();
    await libro.xlsx.load(res.rawPayload as unknown as ExcelJS.Buffer);
    const hoja = libro.worksheets[0];
    if (!hoja) throw new Error("sin hoja");
    const filas = hoja.getSheetValues().slice(1) as unknown[][];
    const carla = await nombreDe(TRAMITADORA);
    const pelayo = await nombreDe(CONSULTA);
    const texto = (fila: unknown[]) => Array.from(fila.slice(1), (c) => c ?? null);
    expect(texto(filas[0] ?? [])).toEqual([
      "Persona",
      "Función",
      "Área",
      "Nombre de la función",
      "Decisión",
      "Comentario",
      "Ha terminado",
      "Versión",
    ]);
    expect(filas.slice(1).map(texto)).toEqual([
      [
        carla,
        "EXP-001",
        "Arranque y menú principal",
        "Pantalla de arranque",
        "Se queda",
        "La uso a diario",
        "Sí",
        VERSION,
      ],
      [
        carla,
        "EXP-002",
        "Arranque y menú principal",
        "Aviso del origen de los datos (modo prueba)",
        "No lo sé",
        "No sé",
        "Sí",
        VERSION,
      ],
      [
        pelayo,
        "EXP-001",
        "Arranque y menú principal",
        "Pantalla de arranque",
        "Se depreca",
        null,
        "No",
        VERSION,
      ],
      [
        pelayo,
        "EXP-003",
        "Arranque y menú principal",
        "Menú principal: Búsqueda de Expedientes",
        null,
        "Solo comento",
        "No",
        VERSION,
      ],
    ]);
  });
});
