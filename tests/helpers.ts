import type { FastifyInstance } from "fastify";
import { type Kysely, sql } from "kysely";
import { type AppOptions, buildApp } from "../src/server/app.js";
import type { Database } from "../src/server/db.js";
import {
  PASSWORD_DEV,
  sembrarUsuarios,
} from "../src/server/identidad/provisional/seed-usuarios.js";
import type { BdTemporal } from "./pg.js";

export const SESSION_SECRET = "secreto-solo-para-pruebas-0123456789";
/** Tramitación (id 3 de las personas sintéticas) y Consulta (id 16). */
export const TRAMITADORA = "carla.cervera@ejemplo.test";
export const CONSULTA = "pelayo.quintana@ejemplo.test";
export const MARTA = "marta.iglesias@ejemplo.test";
export const IVAN = "ivan.roldan@ejemplo.test";

type Opciones = Pick<AppOptions, "ahora" | "trustProxy" | "plugins" | "webRoot">;

/** App sobre la BD de la prueba, con los usuarios sintéticos en su estado inicial. */
export async function crearApp(bd: BdTemporal, opciones: Opciones = {}): Promise<FastifyInstance> {
  await sembrarUsuarios(bd.db);
  return buildApp({ commit: "test", db: bd.db, sessionSecret: SESSION_SECRET, ...opciones });
}

const TABLAS_DE_ESTADO = ["auditoria", "avisos_usuario", "sesiones", "suplantaciones"];

/** Vacía sesiones, suplantaciones, auditoría y avisos para que cada prueba parta de cero. */
export async function limpiarEstado(db: Kysely<Database>): Promise<void> {
  const tablas = TABLAS_DE_ESTADO.map((t) => `expedientes.${t}`).join(", ");
  await sql`truncate ${sql.raw(tablas)} restart identity cascade`.execute(db);
}

export function login(app: FastifyInstance, email: string, password = PASSWORD_DEV) {
  return app.inject({ method: "POST", url: "/api/auth/login", payload: { email, password } });
}

/** Inicia sesión y devuelve la cabecera Cookie lista para reutilizar. */
export async function sesionDe(app: FastifyInstance, email: string): Promise<{ cookie: string }> {
  const res = await login(app, email);
  const c = res.cookies[0];
  if (res.statusCode !== 204 || !c) throw new Error(`login falló: ${res.statusCode}`);
  return { cookie: `${c.name}=${c.value}` };
}
