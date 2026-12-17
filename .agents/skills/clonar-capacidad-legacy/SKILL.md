---
name: clonar-capacidad-legacy
description: "Trigger: clonar capacidad del legacy, nueva funcionalidad del roadmap, nueva pestaña o pantalla, paridad con Access, inicializar CodeGraph. Sistematiza el arranque de cualquier capacidad del legacy usando blueprint, SANEAMIENTO y CodeGraph en ambos repositorios."
license: Apache-2.0
metadata:
  author: expedientes-web
  version: "1.0"
---

## Contrato de activación

Úsese al iniciar cualquier nueva capacidad, pantalla o pestaña del `docs/roadmap.md` que deba replicar comportamiento del front de Access.

## Reglas duras

- Antes de lanzar exploradores sobre el código, leer [docs/guia-del-codigo.md](../../../docs/guia-del-codigo.md) para ubicar los módulos de `expedientes-web` y consultar a SANEAMIENTO (`saneamiento-coordinacion`) qué fichas `CAP-*` o specs del blueprint (`access2web-blueprint`) cubren la capacidad y qué tablas tienen lectores en otras aplicaciones.
- Comprobar que CodeGraph está inicializado en `expedientes-web` (si falta `.codegraph/`, ejecutar `gentle-ai codegraph init --cwd <ruta>`) y verificar el estado del índice del repositorio legacy (`codegraph status`; si está desactualizado, pedir permiso antes de ejecutar `codegraph sync` sobre su `.codegraph/` y nunca modificar código ni binarios del legacy).
- Priorizar `codegraph explore` / `codegraph node` sobre `grep` para localizar símbolos, llamadores y dependencias en ambos repositorios, e incluir tanto `docs/guia-del-codigo.md` como el uso de CodeGraph en el handoff a cualquier subagente.
- Paridad de resultado, no de mecánica: toda regla de negocio y funcionalidad del legacy se calca de modo que el resultado esperado (datos guardados, validaciones, mensajes y efectos) sea el mismo; la web puede resolver la interfaz y el flujo a su manera. Solo lo que se implementa únicamente en la web queda fuera de esta paridad.
- Eficiencia con el mismo resultado: si algo del legacy se puede hacer de forma más eficiente obteniendo exactamente el mismo resultado (por ejemplo, una consulta en vez de un bucle, una sola transacción), hágase así sin preguntar. Si el legacy hace algo de forma que no parece óptima y mejorarlo cambiaría el resultado, no se cambia: se le propone al propietario con el antes y el después.
- Al calcar una copia o un alta, el resultado lo deciden los cargadores del legacy (`constructor.bas`: INNER JOIN al catálogo y diccionario sin repetidos) y las guardas de cada `Registra*` (por ejemplo, no repetir una persona), no el contenido de la tabla de origen: léalos y pruébelo con filas huérfanas y repetidas.
- Usar las fichas `CAP-*` del blueprint como mapa de entrada, pero contrastar siempre las reglas finas, los mensajes literales y los efectos de caché/E2E contra el VBA vivo con CodeGraph (`codegraph explore` / `codegraph node`), ya que el legacy puede llevar ajustes posteriores al blueprint.
- Respetar las escrituras obligatorias de convivencia confirmadas por SANEAMIENTO (por ejemplo, `tbexpedientesconentidades`), y aplicar técnicas modernas de PostgreSQL y de la web donde la convivencia no imponga restricciones.
- Elegir un prefijo CSS único por módulo en `src/web/styles.css` para evitar colisiones entre pantallas.

## Decisiones

| Situación | Acción |
| --- | --- |
| Falta `.codegraph/` en `expedientes-web` | Ejecutar `gentle-ai codegraph init --cwd <ruta>` antes de explorar |
| El blueprint contradice el VBA vivo | Manda el VBA vivo; anotar la deriva en el plan ODD |
| Duda sobre si una tabla de caché sigue siendo obligatoria | Consultar a SANEAMIENTO antes de diseñar (no suponer) |
| El legacy hace algo de forma no óptima y mejorarlo cambia el resultado | Proponérselo al propietario con el antes y el después; no cambiarlo sin su respuesta |
| El legacy tiene una asimetría o defecto evidente | Acordar con el propietario si se corrige y anotarlo en `docs/defectos-legacy.md` |

## Pasos

1. Consultar a SANEAMIENTO el mapa de fichas `CAP-*` y posibles dependencias de otras aplicaciones.
2. Asegurar CodeGraph listo en `expedientes-web` y comprobar el índice del legacy.
3. Lanzar un explorador acotado con las fichas del blueprint + CodeGraph en ambos repos para obtener la especificación verificada (`ruta:línea`, tablas, mensajes literales, efectos y huecos).
4. Resolver con el propietario solo las decisiones abiertas antes de implementar; crear plan ODD y ejecutar en worktree aislado con tests y actualización de docs (`documentacion-al-dia`).

## Salida

Especificación contrastada con `ruta:línea`, decisiones cerradas con SANEAMIENTO y el propietario, plan ODD listo e implementación con pruebas y documentación al día.

## Referencias

- [legacy-investigar](../legacy-investigar/SKILL.md)
- [saneamiento-coordinacion](../saneamiento-coordinacion/SKILL.md)
- [postgresql-contrato](../postgresql-contrato/SKILL.md)
- [docs/guia-del-codigo.md](../../../docs/guia-del-codigo.md)
- [docs/roadmap.md](../../../docs/roadmap.md)
