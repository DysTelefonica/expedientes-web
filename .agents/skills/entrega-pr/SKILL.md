---
name: entrega-pr
description: "Trigger: abrir un PR, commit, merge, comprobaciones previas, limpieza tras merge, PRs encadenados. Entrega cambios pequeños a main con CI en verde y las comprobaciones locales obligatorias."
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
| Cambio de más de ~400 líneas | PRs encadenados (véase «PRs encadenados») |
| Petición no planificada | PR directo, sin issue |

## Pasos

1. Antes del PR, ejecutar `pnpm check`, `pnpm typecheck`, `pnpm test`, `pnpm build` y `pnpm docs:check`.
2. Abrir el PR con título Conventional Commit y activar el squash con auto-merge.
3. Tras el merge, retirar el worktree y la rama local. La rama remota se conserva: el repositorio tiene desactivado el borrado automático de ramas al fusionar (`delete_branch_on_merge = false`); no la borre a mano.

## PRs encadenados

1. Una rama por PR, cada una sobre la anterior, siguiendo los commits; el código de riesgo, en un commit separado de las evidencias generadas.
2. El primero apunta a `main` y lleva auto-merge con squash; cada uno de los siguientes apunta a la rama del anterior, sin auto-merge.
3. Cuando se fusiona uno, el siguiente se apunta a `main` (`gh pr edit <n> --base main`), se fusiona `main` en su rama (`git merge origin/main`, sin rebase ni `push --force`, que la política de seguridad bloquea), se sube y se le activa el auto-merge. El squash ya contiene esos cambios, así que la fusión es limpia y el diff queda solo con lo suyo.
4. Antes de subir, comprobar `git diff --stat origin/main HEAD`: solo debe aparecer lo del PR.

## Salida

PR con resultado de cada comprobación, y confirmación de la limpieza tras el merge.

## Referencias

- [README.md](../../../README.md): cómo ejecutar la aplicación y los comandos.
- [documentacion-al-dia](../documentacion-al-dia/SKILL.md)
