# AGENTS.md

Expedientes web: versión web de la aplicación de expedientes (panel, bandeja, búsqueda, ficha y entidades).

**Stack:** TypeScript · Fastify + Kysely/pg + Zod · React + Vite + TanStack · Biome · Vitest · PostgreSQL 16.

## Antes de empezar

1. Lea las reglas siempre vigentes de este fichero.
2. Localice su tarea en la tabla de skills y lea esa skill ANTES de escribir código; pueden aplicar varias.
3. Para saber dónde está cada cosa, consulte [docs/guia-del-codigo.md](docs/guia-del-codigo.md) primero y use CodeGraph (`codegraph explore` / `codegraph node`) antes que `grep` para localizar símbolos y llamadores (incluya ambos en el handoff a cualquier subagente).
4. Antes del PR, ejecute las comprobaciones que indica la skill `entrega-pr`.

## Reglas siempre vigentes

- La aplicación Expedientes de Access y la web no conviven: al dar por buena la web se cierra Expedientes de Access. Pero la web escribe en las mismas tablas (`expedientes_legacy` en el PostgreSQL común) que siguen leyendo y escribiendo las demás aplicaciones Access (HPS, Solicitudes HPS, AGEDYS, Condor, Riesgos, No Conformidades y Automatización): lo que la web escribe queda exactamente como lo dejaría el Access, para que esas aplicaciones lean y escriban sin romperse, y las diferencias de modelo se resuelven con una traducción interna, nunca cambiando los datos.
- La estructura de PostgreSQL sigue el contrato pactado con SANEAMIENTO ([docs/contrato-postgresql.md](docs/contrato-postgresql.md)): solo aditiva; cambiar lo existente exige un plan previo con SANEAMIENTO.
- Las reglas de negocio son las del legacy: la web no las inventa ni las relaja; solo corrige defectos evidentes sin cambiar el formato de los datos y los anota en [docs/defectos-legacy.md](docs/defectos-legacy.md).
- Las operaciones de datos que el legacy ya hace sobre sus registros se hacen igual en la web; cualquier otra se consulta antes con SANEAMIENTO.
- El repositorio es público: nada de datos reales, nombres de máquina, detalles de infraestructura ni secretos; solo datos sintéticos.
- PR pequeños contra `main`; tras el merge se borran el worktree y la rama local, y se conserva la remota.
- Documentación y textos de la aplicación en castellano peninsular formal; código, identificadores y commits en inglés.
- Trabaje en modo auditoría: si detecta una fricción en el proceso (pasos repetidos, chequeos frágiles, documentación que no coincide con el código, esperas evitables), propóngale al propietario una mejora concreta en lugar de rodearla en silencio.

## Skills

<!-- skills:inicio -->
| Skill                      | Cuándo                                                                                                                                                          | Ruta                                                                                  |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `clonar-capacidad-legacy`  | Clonar capacidad del legacy, nueva funcionalidad del roadmap, nueva pestaña o pantalla, paridad con Access, inicializar CodeGraph                               | [clonar-capacidad-legacy/SKILL.md](.agents/skills/clonar-capacidad-legacy/SKILL.md)   |
| `contenedores-docker`      | Docker, contenedores, pnpm test, UAT, pnpm uat, docker compose, base de datos desechable, terminar las pruebas                                                  | [contenedores-docker/SKILL.md](.agents/skills/contenedores-docker/SKILL.md)           |
| `despliegue-pruebas`       | Desplegar en pruebas, comprobar versión desplegada, reiniciar datos en pruebas, actualizar entorno de pruebas, /api/healthz                                     | [despliegue-pruebas/SKILL.md](.agents/skills/despliegue-pruebas/SKILL.md)             |
| `documentacion-al-dia`     | Cambia código, capacidad, estructura, comando o regla de agentes; fricción en el proceso                                                                        | [documentacion-al-dia/SKILL.md](.agents/skills/documentacion-al-dia/SKILL.md)         |
| `entrega-pr`               | Abrir un PR, commit, merge, comprobaciones previas, limpieza tras merge, PRs encadenados                                                                        | [entrega-pr/SKILL.md](.agents/skills/entrega-pr/SKILL.md)                             |
| `identidad-suplantacion`   | Identidad, sesión, login, «Ver como», «Actuar como», suplantación, adaptador provisional o Lanzadera                                                            | [identidad-suplantacion/SKILL.md](.agents/skills/identidad-suplantacion/SKILL.md)     |
| `legacy-investigar`        | Comportamiento del front de Access, qué escribe o filtra el legacy, calcar un caso de uso o regla de negocio                                                    | [legacy-investigar/SKILL.md](.agents/skills/legacy-investigar/SKILL.md)               |
| `observabilidad-logging`   | Logging estructurado, trazabilidad, correlation id, auditoría en logs, benchmarks de latencia, redacción de secretos o PII, nueva ruta o capacidad del servidor | [observabilidad-logging/SKILL.md](.agents/skills/observabilidad-logging/SKILL.md)     |
| `postgresql-contrato`      | Migración, tabla, columna, consulta o semilla de PostgreSQL, esquema expedientes_legacy o expedientes                                                           | [postgresql-contrato/SKILL.md](.agents/skills/postgresql-contrato/SKILL.md)           |
| `saneamiento-coordinacion` | Consultar o informar a SANEAMIENTO, certificación, Lanzadera, otras aplicaciones, escribir en tablas legacy                                                     | [saneamiento-coordinacion/SKILL.md](.agents/skills/saneamiento-coordinacion/SKILL.md) |
| `uat-certificacion`        | Pruebas UAT, certificar una pantalla o pestaña, criterios de aceptación, pnpm uat, docs/uat                                                                     | [uat-certificacion/SKILL.md](.agents/skills/uat-certificacion/SKILL.md)               |
<!-- skills:fin -->

## Dónde está cada cosa

| Pregunta                                             | Fuente única                                               |
| ---------------------------------------------------- | ---------------------------------------------------------- |
| ¿Cómo se ejecuta, se configura y se accede en local? | [README.md](README.md)                                     |
| ¿Qué hay en cada carpeta del código?                 | [docs/guia-del-codigo.md](docs/guia-del-codigo.md)         |
| ¿Qué capacidades del legacy faltan y en qué fase?    | [docs/roadmap.md](docs/roadmap.md)                         |
| ¿En qué estado y con qué decisiones está el MVP?     | [docs/estado-mvp.md](docs/estado-mvp.md)                   |
| ¿Qué estructura de PostgreSQL se ha pactado?         | [docs/contrato-postgresql.md](docs/contrato-postgresql.md) |
| ¿Qué defectos del legacy se han corregido?           | [docs/defectos-legacy.md](docs/defectos-legacy.md)         |
| ¿Qué casos, ejecuciones y evidencias de UAT existen? | [docs/uat/](docs/uat/)                                     |
