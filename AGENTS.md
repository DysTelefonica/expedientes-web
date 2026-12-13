# AGENTS.md

Expedientes web: versión web de solo lectura de la aplicación de expedientes (bandeja, ficha, tareas).

**Stack:** TypeScript · Fastify + Kysely/pg + Zod · React + Vite + TanStack · Biome · Vitest · PostgreSQL 16.

## Cómo ejecutarlo

- `docker compose up` → app en http://localhost:8000 (PostgreSQL no publica puertos).
- `pnpm dev` → servidor y Vite en local (necesita `DATABASE_URL`; migraciones con `pnpm db:migrate`).
- `pnpm test` → Vitest. Antes de abrir el PR: `pnpm check`, `pnpm typecheck`, `pnpm build`.

## Reglas de trabajo

- PR pequeño contra `main`; el título es un Conventional Commit (`feat: ...`, `fix: ...`).
- CI en verde y squash con auto-merge. Cada merge a `main` publica la imagen.
- Issue solo para trabajo planificado. Un retoque pequeño no planificado va como PR directo, y su título indica de dónde viene la petición.
- Nada de datos reales, nombres de máquina, detalles de infraestructura ni secretos en el repo.
- Las reglas de nombres de PostgreSQL llegarán con el primer esquema de datos.
