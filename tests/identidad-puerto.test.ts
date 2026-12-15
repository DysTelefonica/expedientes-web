import type { FastifyInstance, FastifyPluginAsync } from "fastify";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { USUARIOS } from "../src/server/identidad/provisional/seed-usuarios.js";
import { crearApp, limpiarEstado, MARTA, sesionDe, TRAMITADORA } from "./helpers.js";
import { type BdTemporal, crearBd } from "./pg.js";

let bd: BdTemporal;
let app: FastifyInstance;

/** Ruta solo de pruebas: devuelve lo que el resto de la aplicación ve del puerto. */
const rutaIdentidad: FastifyPluginAsync = async (instancia) => {
  instancia.get("/api/pruebas/identidad", async (request) => ({ identidad: request.identidad }));
};

beforeAll(async () => {
  bd = await crearBd();
});
afterAll(async () => {
  await bd.cerrar();
});
beforeEach(async () => {
  await limpiarEstado(bd.db);
  app = await crearApp(bd, { plugins: [rutaIdentidad] });
});
afterEach(async () => {
  await app.close();
});

const identidad = async (email: string) => {
  const headers = await sesionDe(app, email);
  return (await app.inject({ method: "GET", url: "/api/pruebas/identidad", headers })).json()
    .identidad;
};

describe("puerto de identidad", () => {
  it("expone usuarioId opaco, nombre, perfil y esAdmin, sin suplantación", async () => {
    expect(await identidad(TRAMITADORA)).toEqual({
      usuarioId: expect.any(String),
      nombre: "Carla Cervera Hidalgo",
      perfil: "Tramitación",
      esAdmin: false,
      idLanzadera: expect.any(Number),
      usuarioRed: "carla.cervera",
    });
  });

  it("todo usuario sembrado tiene mapeo a la Lanzadera: id en el rango reservado y usuario de red único", async () => {
    const filas = await bd.db
      .selectFrom("expedientes.usuarios")
      .select(["email", "id_lanzadera", "usuario_red"])
      .execute();
    expect(filas).toHaveLength(USUARIOS.length);
    for (const f of filas) {
      expect(f.id_lanzadera).toBeGreaterThanOrEqual(900001);
      expect(f.usuario_red).toBe(f.email.split("@")[0]);
    }
    expect(new Set(filas.map((f) => f.id_lanzadera)).size).toBe(filas.length);
    expect(new Set(filas.map((f) => f.usuario_red)).size).toBe(filas.length);
  });

  it("el sujeto de una suplantación aporta su idLanzadera y su usuarioRed, no los del actor", async () => {
    const headers = await sesionDe(app, MARTA);
    const sujeto = await bd.db
      .selectFrom("expedientes.usuarios")
      .select(["id", "id_lanzadera"])
      .where("email", "=", TRAMITADORA)
      .executeTakeFirstOrThrow();
    const res = await app.inject({
      method: "POST",
      url: "/api/suplantacion",
      headers,
      payload: { sujetoId: sujeto.id, motivo: "Incidencia: no ve su expediente", minutos: 30 },
    });
    expect(res.statusCode).toBe(201);
    const { identidad: visto } = (
      await app.inject({ method: "GET", url: "/api/pruebas/identidad", headers })
    ).json();
    expect(visto).toMatchObject({
      nombre: "Carla Cervera Hidalgo",
      idLanzadera: sujeto.id_lanzadera,
      usuarioRed: "carla.cervera",
    });
  });

  it("una persona administradora lo es también para el puerto", async () => {
    expect(await identidad(MARTA)).toMatchObject({ nombre: "Marta Iglesias Prado", esAdmin: true });
  });

  it("sin sesión no hay identidad: la petición ni llega a la ruta", async () => {
    const res = await app.inject({ method: "GET", url: "/api/pruebas/identidad" });
    expect(res.statusCode).toBe(401);
  });
});
