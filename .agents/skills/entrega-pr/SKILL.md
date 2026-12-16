---
name: entrega-pr
description: "Trigger: abrir un PR, commit, merge, comprobaciones previas, limpieza tras merge. Entrega cambios pequeños a main con CI en verde y las comprobaciones locales obligatorias."
license: Apache-2.0
metadata:
  author: expedientes-web
  version: "1.0"
---

## Contrato de activación

Úsese al preparar, abrir, revisar o cerrar un PR, o al ejecutar las comprobaciones previas.

## Reglas duras

- PR pequeño contra `main`; el título es un Conventional Commit (`feat: ...`, `fix: ...`).
- CI en verde y squash con auto-merge; cada merge a `main` publica la imagen.
- Issue solo para trabajo planificado; un retoque pequeño no planificado va como PR directo y su título indica de dónde viene la petición.
- Nada de datos reales, nombres de máquina, detalles de infraestructura ni secretos en el repositorio.
- Idiomas: documentación y textos de la aplicación en castellano peninsular formal; código, identificadores y commits en inglés.
- Nombres en PostgreSQL: de Access en minúsculas en `expedientes_legacy`; `snake_case` en castellano en `expedientes`.
- Toda verificación delegada o larga (`pnpm uat`, la suite completa de Vitest) se ejecuta en primer plano con un tiempo límite explícito; nunca como tarea en segundo plano que pueda sobrevivir al turno del agente.
- Si un PR mezcla código de riesgo con ficheros generados o evidencias (HTML generado, capturas), el código de riesgo va en un commit propio, para que la review nativa quepa en su presupuesto de contexto y revise solo ese commit.
- `pnpm test` necesita Docker: levanta un `postgres:16` desechable en un puerto aleatorio y lo retira al acabar.

## Decisiones

| Situación | Acción |
| --- | --- |
| Cambia comportamiento, estructura o comandos | Aplicar `documentacion-al-dia` en el mismo PR |
| Merge hecho | Borrar el worktree y la rama local; conservar la remota |
| Petición no planificada | PR directo, sin issue |

## Pasos

1. Antes del PR, ejecutar `pnpm check`, `pnpm typecheck`, `pnpm test`, `pnpm build` y `pnpm docs:check`.
2. Abrir el PR con título Conventional Commit y activar el squash con auto-merge.
3. Tras el merge, retirar el worktree y la rama local.

## Salida

PR con resultado de cada comprobación, y confirmación de la limpieza tras el merge.

## Referencias

- [README.md](../../../README.md): cómo ejecutar la aplicación y los comandos.
- [documentacion-al-dia](../documentacion-al-dia/SKILL.md)
