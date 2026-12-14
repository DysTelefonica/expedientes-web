# expedientes-web

Versión web de solo lectura de la aplicación de expedientes. Proyecto en construcción.

## Arranque rápido

```sh
docker compose up   # http://localhost:8000
```

Datos de prueba sintéticos (se niega a ejecutarse sin `ALLOW_DEV_SEED=1`):

```sh
docker compose exec -e ALLOW_DEV_SEED=1 app node dist/server/seed.js
```

El acceso es provisional (lista cerrada de usuarios sembrados, Argon2id, bloqueo tras 5 fallos) hasta integrar la Lanzadera. `db:seed` crea las personas responsables de los expedientes y 2 administradores; todos comparten la contraseña `Expedientes-dev-2026`, **solo para local y pruebas**. El servidor necesita `SESSION_SECRET` (≥32 caracteres) y, detrás de un proxy, `TRUST_PROXY` (saltos o lista de IP/CIDR).

Las personas administradoras pueden «Ver como» / «Actuar como» otra persona desde `/admin/personas`; queda auditado con ambas identidades.

## Panel y listas de trabajo

`/` es el panel operativo: las seis listas de «Mis tareas» del legacy y los hitos, fines de contrato y garantías de los próximos 30 días (`GET /api/tareas`, `GET /api/proximos`). Las condiciones son las de `constructor.bas` (avisos de 15 días, ofertas sin decidir desde 45) y el «hoy» sale del reloj del servidor en Europe/Madrid.

Las listas son **globales**, no por persona: el legacy no filtra por usuario (`PintarTareas` cuenta las colecciones de `Entorno`, que salen de consultas sin condición de responsable). Con una suplantación activa la respuesta lleva la identidad efectiva (el sujeto).

Para desarrollar: Node 24 y pnpm (`corepack enable`), luego `pnpm install` y `pnpm dev` (necesita `DATABASE_URL` y `SESSION_SECRET`; migraciones con `pnpm db:migrate`, datos con `ALLOW_DEV_SEED=1 pnpm db:seed`).
Las normas de trabajo están en [AGENTS.md](AGENTS.md).
