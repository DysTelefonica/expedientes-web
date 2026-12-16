---
name: documentacion-al-dia
description: "Trigger: cambia código, capacidad, estructura, comando o regla de agentes; fricción en el proceso. Mantiene la documentación alineada: qué documento actualizar según el cambio."
license: Apache-2.0
metadata:
  author: expedientes-web
  version: "1.0"
---

## Contrato de activación

Úsese en todo cambio que afecte a módulos, capacidades, estructura de base de datos, comandos o reglas de agentes, y al detectar una fricción del proceso.

## Reglas duras

- La documentación se actualiza en el mismo PR que el cambio.
- Una regla nueva para agentes va en una skill y en su fila de la tabla de `AGENTS.md`; nunca como prosa suelta en `AGENTS.md`.
- Un cambio de estructura de base de datos solo se documenta tras acordarlo con SANEAMIENTO.
- Si detecta fricción (pasos repetidos, chequeos frágiles, documentación que no coincide con el código, esperas evitables), proponga una mejora al propietario en lugar de rodearla.

## Decisiones

| Si cambia | Actualice |
| --- | --- |
| Módulo o carpeta nuevos | `docs/guia-del-codigo.md` |
| Capacidad terminada o nueva | `docs/roadmap.md` (mismo PR) y `docs/estado-mvp.md` |
| Defecto del legacy corregido | `docs/defectos-legacy.md` |
| Estructura de PostgreSQL | `docs/contrato-postgresql.md`, tras acordarlo con SANEAMIENTO |
| Regla nueva para agentes | Una skill y su fila en `AGENTS.md` |
| Comando u opción nuevos | `README.md` |
| Fricción de proceso detectada | Proponerla al propietario; acordada, corregir la skill o el chequeo afectados |

## Pasos

1. Identificar en la tabla qué documentos afecta el cambio.
2. Actualizarlos en el mismo PR.
3. Ejecutar `pnpm docs:fix` y después `pnpm docs:check`.

## Salida

Lista de documentos actualizados y resultado de `pnpm docs:check`; fricciones propuestas al propietario.

## Referencias

- [AGENTS.md](../../../AGENTS.md)
- [docs/guia-del-codigo.md](../../../docs/guia-del-codigo.md)
- [docs/roadmap.md](../../../docs/roadmap.md)
