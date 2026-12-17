import { sql } from "kysely";
import { describe, expect, it } from "vitest";
import { createDb } from "../src/server/db.js";
import { crearMigratorReplica, crearMigratorWeb } from "../src/server/migrator.js";
import { type BdTemporal, crearBd } from "./pg.js";

const MIGRACIONES_WEB = [
  "0003_acceso_provisional",
  "0004_suplantaciones",
  "0005_suplantacion_revocada",
  "0006_catalogo_funciones",
  "0009_mapeo_lanzadera",
];

/** Todo lo que cuelga de `expedientes_legacy`: relaciones, restricciones e índices. */
async function huella(bd: BdTemporal): Promise<string[]> {
  const r = await sql<{ x: string }>`
    SELECT 'rel ' || c.relname || ' ' || c.relkind::text AS x FROM pg_class c
      JOIN pg_namespace s ON s.oid = c.relnamespace WHERE s.nspname = 'expedientes_legacy'
    UNION ALL
    SELECT 'con ' || conname || ' ' || pg_get_constraintdef(oid) FROM pg_constraint
      WHERE connamespace = 'expedientes_legacy'::regnamespace
    UNION ALL
    SELECT 'idx ' || indexdef FROM pg_indexes WHERE schemaname = 'expedientes_legacy'
    ORDER BY 1`.execute(bd.db);
  return r.rows.map((f) => f.x);
}

/** Simula el PostgreSQL común: `expedientes_legacy` con una tabla que no ha creado la web. */
async function baseComun(): Promise<BdTemporal> {
  const bd = await crearBd(false);
  await sql`CREATE SCHEMA expedientes_legacy`.execute(bd.db);
  await sql`CREATE TABLE expedientes_legacy.tbexpedientes (idexpediente integer PRIMARY KEY, expediente varchar(50))`.execute(
    bd.db,
  );
  await sql`CREATE INDEX ix_ajeno ON expedientes_legacy.tbexpedientes (expediente)`.execute(bd.db);
  return bd;
}

const existe = async (bd: BdTemporal, nombre: string) =>
  (await sql<{ e: boolean }>`SELECT to_regclass(${nombre}) IS NOT NULL AS e`.execute(bd.db)).rows[0]
    ?.e;

describe("migraciones en el PostgreSQL común: la web nunca ejecuta DDL sobre *_legacy", () => {
  it("la cadena web solo crea objetos de `expedientes` y deja `expedientes_legacy` intacto", async () => {
    const bd = await baseComun();
    try {
      const antes = await huella(bd);
      const r = await crearMigratorWeb(bd.db).migrateToLatest();
      expect(r.error).toBeUndefined();
      expect(r.results?.map((m) => m.migrationName)).toEqual(MIGRACIONES_WEB);
      expect(await huella(bd)).toEqual(antes);
      expect(await existe(bd, "expedientes.usuarios")).toBe(true);
      // Repetirla no hace nada.
      expect((await crearMigratorWeb(bd.db).migrateToLatest()).results).toEqual([]);
    } finally {
      await bd.cerrar();
    }
  }, 30_000);

  it("la cadena de la réplica se niega si `expedientes_legacy` tiene tablas que no creó y no cambia nada", async () => {
    const bd = await baseComun();
    try {
      const antes = await huella(bd);
      const r = await crearMigratorReplica(bd.db).migrateToLatest();
      expect(String(r.error)).toContain(
        "El esquema expedientes_legacy ya contiene tablas que la réplica no ha creado",
      );
      expect(r.results).toBeUndefined();
      expect(await huella(bd)).toEqual(antes);
      expect(await existe(bd, "kysely_migration")).toBe(false);
      expect(await existe(bd, "expedientes.usuarios")).toBe(false);
    } finally {
      await bd.cerrar();
    }
  }, 30_000);

  it("la cadena de la réplica se niega en una base con la marca de base común", async () => {
    const bd = await crearBd(false);
    try {
      const { nombre } = (
        await sql<{ nombre: string }>`SELECT current_database() AS nombre`.execute(bd.db)
      ).rows[0] as { nombre: string };
      await sql.raw(`ALTER DATABASE ${nombre} SET expedientes.base_comun = 'on'`).execute(bd.db);
      const db = createDb(bd.url); // la marca solo la ven las sesiones nuevas
      try {
        const r = await crearMigratorReplica(db).migrateToLatest();
        expect(String(r.error)).toContain("marca de base común");
        expect(r.results).toBeUndefined();
        expect(await existe(bd, "expedientes_legacy.tbexpedientes")).toBe(false);
        expect(await existe(bd, "kysely_migration")).toBe(false);
      } finally {
        await db.destroy();
      }
    } finally {
      await bd.cerrar();
    }
  }, 30_000);

  it("una base migrada con la cadena única se reconoce: ni se repite ni falla", async () => {
    const bd = await crearBd();
    try {
      const antes = await huella(bd);
      const registro = () =>
        sql<{ name: string }>`SELECT name FROM kysely_migration ORDER BY name`.execute(bd.db);
      const nombres = (await registro()).rows.map((f) => f.name);
      expect(nombres).toHaveLength(12);

      const web = await crearMigratorWeb(bd.db).migrateToLatest();
      expect(web.error).toBeUndefined();
      expect(web.results).toEqual([]);
      const replica = await crearMigratorReplica(bd.db).migrateToLatest();
      expect(replica.error).toBeUndefined();
      expect(replica.results).toEqual([]);

      expect((await registro()).rows.map((f) => f.name)).toEqual(nombres);
      expect(await huella(bd)).toEqual(antes);
      // La web no deshace migraciones de la réplica.
      expect((await crearMigratorWeb(bd.db).migrateDown()).error).toBeDefined();
      expect(await huella(bd)).toEqual(antes);
    } finally {
      await bd.cerrar();
    }
  }, 60_000);
});
