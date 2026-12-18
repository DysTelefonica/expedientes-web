---
name: saneamiento-coordinacion
description: "Trigger: consultar o informar a SANEAMIENTO, certificación, Lanzadera, otras aplicaciones, escribir en tablas legacy. Decide qué se consulta y cómo se comunica la sesión SANEAMIENTO."
license: Apache-2.0
metadata:
  author: expedientes-web
  version: "1.0"
---

## Contrato de activación

Úsese ante una decisión que pueda corresponder a SANEAMIENTO o al informar a quien asigna el trabajo.

## Reglas duras

- Este repositorio pertenece a la migración de Access a web, que lidera la sesión SANEAMIENTO; ella lleva las fichas de certificación de cada aplicación en el blueprint.
- A SANEAMIENTO se le consultan solo decisiones; el comportamiento del legacy se investiga por cuenta propia.
- Además, todo hallazgo sobre el legacy o la migración se le informa para que lo anote, porque coordina el paso de todas las aplicaciones: defectos del legacy, diferencias de resultado, decisiones del propietario, reglas nuevas de las skills y fallos de certificación.
- Canal: herramienta de mensajes entre sesiones del orquestador, hacia la sesión que indique quien asigna el trabajo; su id no se escribe en el repositorio.
- Informe a esa persona en español rioplatense (voseo).
- `docs/roadmap.md` se actualiza en el mismo PR que cambia el estado de una capacidad.

## Decisiones

| Situación | Acción |
| --- | --- |
| Cambio en `expedientes_legacy` | Consultar |
| Escribir en tablas legacy | Consultar |
| Certificación | Consultar |
| Otras aplicaciones o identidad entre aplicaciones (Lanzadera) | Consultar |
| Reglas del contrato | Consultar |
| Comportamiento del legacy | Investigar con `legacy-investigar` |
| Hallazgo (defecto, diferencia, decisión del propietario, regla nueva) | Informar, con ruta:línea y PR o issue |
| Defecto del legacy que pide una issue en un repositorio de Access | Pasársela antes a SANEAMIENTO o a la sesión de esa aplicación, que la abre o dice cuál existe; no abrirla directamente |

## Pasos

1. Clasificar la duda con la tabla anterior.
2. Si es una decisión, redactarla con opciones y enviarla por el canal indicado.
3. Registrar la respuesta en el PR o en el documento afectado.

## Salida

Mensaje a SANEAMIENTO con la decisión pedida y sus opciones, o constancia de que se investigó por cuenta propia.

## Referencias

- [docs/contrato-postgresql.md](../../../docs/contrato-postgresql.md)
- [docs/estado-mvp.md](../../../docs/estado-mvp.md)
- [docs/roadmap.md](../../../docs/roadmap.md)
- [legacy-investigar](../legacy-investigar/SKILL.md)
