---
name: legacy-investigar
description: "Trigger: comportamiento del front de Access, qué escribe o filtra el legacy, calcar un caso de uso o regla de negocio. Investiga el legacy con código y documentación y cita ruta:línea."
license: Apache-2.0
metadata:
  author: expedientes-web
  version: "1.0"
---

## Contrato de activación

Úsese ante cualquier pregunta sobre qué escribe, filtra o muestra el front de Access, y al calcar un caso de uso o una regla de negocio en la web.

## Reglas duras

- Se calcan todos los casos de uso y reglas de negocio del legacy; solo cambia cómo se resuelven en la web (interfaz, experiencia de uso y de desarrollo) y el backend (PostgreSQL).
- Nunca se modifica el repositorio del legacy ni sus binarios.
- Cada afirmación cita `ruta:línea`; lo que no consta se dice, no se supone.
- Un error evidente del legacy se corrige en la web sin cambiar el formato de los datos y se anota en `docs/defectos-legacy.md`, para corregirlo también en el Access.

## Decisiones

| Situación | Acción |
| --- | --- |
| Duda de comportamiento | Investigar por cuenta propia; no consultar a SANEAMIENTO |
| Regla o dato no documentado | Declarar que no consta; no suponer |
| Posible defecto del legacy | Corregir en la web y anotar en `docs/defectos-legacy.md` |

## Pasos

1. Partir de la ficha de certificación de Expedientes (`docs/07-migracion/certificacion/expedientes.md` del blueprint, rama `main`) y de `docs/roadmap.md`.
2. Consultar la memoria de Engram: proyectos `expedientes` (front de Access), `access2web-blueprint` (decisiones de la migración) y `expedientes-web`.
3. Consultar el blueprint (`DysTelefonica/access2web-blueprint`, rama `main`), en `docs/03-aplicaciones/expedientes/`: `capabilities.md` y `capabilities/`, `capability-ledger.md`, `forms.md`, `data-model.md`, `ERD/`, `migration-matrix.md`, `prd/`, `epic.md`, `integrations-automation.md`, `security-rules.md` y `walkthrough-G1..G5.json`; y el catálogo `docs/07-migracion/catalogo/expedientes.json`.
4. Leer el código del legacy (`DysTelefonica/Expedientes`, rama `main`, su `AGENTS.md` y `docs/`) con CodeGraph (llamadas, quién escribe una tabla, impacto) y dysflow en modo lectura sobre copias.

## Salida

Respuesta con cada afirmación acompañada de su `ruta:línea`, lo no encontrado señalado y los defectos detectados anotados.

## Referencias

- `docs/roadmap.md`
- `docs/defectos-legacy.md`
