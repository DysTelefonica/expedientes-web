---
name: contenedores-docker
description: "Trigger: Docker, contenedores, pnpm test, UAT, pnpm uat, docker compose, base de datos desechable, terminar las pruebas. No deja contenedores corriendo en el equipo del propietario al terminar."
license: Apache-2.0
metadata:
  author: expedientes-web
  version: "1.0"
---

## Contrato de activación

Úsese siempre que se lancen pruebas o servicios con Docker (`pnpm test`, `pnpm uat`, una suite de Playwright, `docker compose up`, un `postgres:16` desechable) y antes de dar por terminada una tarea que los haya usado.

## Reglas duras

- Al terminar las pruebas, o lo que se haya necesitado, no queda ningún contenedor suyo corriendo: ocupan la memoria del equipo del propietario.
- Una ejecución cortada (tiempo agotado, proceso parado, worker detenido) no retira su base desechable: la limpieza se comprueba siempre, aunque la batería haya terminado mal.
- Solo se retiran los contenedores que ha creado el propio trabajo; nunca los ejecutores de CI (`*-ci-admcasa-*`, `*-dind*`) ni el entorno local del propietario (`expedientes-local-*`).
- Una pila de compose que levante un worktree se baja antes de borrar ese worktree; sin el worktree ya no hay `compose.yml` para bajarla.

## Decisiones

| Situación | Acción |
| --- | --- |
| Quedan `expedientes-web-test-*` (Vitest) o `expedientes-web-uat-*` (UAT) | `docker rm -f` de esos contenedores |
| Levantó una pila con `docker compose up` en un worktree | `docker compose down` en ese worktree antes de retirarlo |
| Una pila huérfana de un worktree ya borrado | `docker rm -f` de sus contenedores y `docker network rm` de su red; su volumen solo si sus datos son sintéticos |
| Contenedor que no reconoce como suyo | No tocarlo; preguntar al propietario |

## Pasos

1. Antes de cerrar la tarea, ejecutar `docker ps --format '{{.Names}}'`.
2. Retirar lo que haya dejado el propio trabajo según la tabla de decisiones.
3. Volver a ejecutar `docker ps` y comprobar que no queda nada suyo.

## Salida

Lista de contenedores retirados, o «ninguno», en el informe de cierre de la tarea.

## Referencias

- [entrega-pr](../entrega-pr/SKILL.md): `pnpm test` y sus bases desechables.
- [uat-certificacion](../uat-certificacion/SKILL.md): `pnpm uat` y su contenedor desechable.
