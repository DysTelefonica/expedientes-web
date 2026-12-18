---
name: uat-certificacion
description: "Trigger: pruebas UAT, certificar una pantalla o pestaña, criterios de aceptación, pnpm uat, docs/uat. Prepara, automatiza y ejecuta la UAT de cada parte certificable de Expedientes web frente al legacy."
license: Apache-2.0
metadata:
  author: expedientes-web
  version: "1.0"
---

## Contrato de activación

Úsese cuando una parte de la aplicación (pantalla, pestaña, acción o capacidad del `docs/roadmap.md`) está implementada y hay que certificarla, o cuando se pide preparar o repetir sus pruebas UAT. No sustituye a los tests de Vitest ni a la verificación de cada PR.

## Reglas duras

- La UAT verifica que la web se comporta exactamente igual que el legacy en sus funcionalidades y capacidades: mismo resultado esperado (datos que quedan en la base, validaciones, mensajes y efectos), aunque la interfaz o el flujo de la web sean distintos. Solo se exceptúa lo que es propio de la web y no existe en el legacy (requisitos transversales como el log canónico o el modo oscuro), que se certifica contra su propio requisito.
- Formato obligatorio: skill `feature-acceptance-uat` del blueprint (`git -C <blueprint> show origin/main:skills/feature-acceptance-uat/SKILL.md` y su `assets/uat-acceptance-web.template.html`). Nunca se modifica el blueprint.
- Fuente única de casos: `docs/uat/casos-<parte>.json` (id, area, titulo, audiencia `usuario|desarrollo`, origen `solicitado|derivado`, criterio DADO/CUANDO/ENTONCES, pasos, esperado, ref). Las webs y la suite salen de ahí.
- Cada caso deriva de una regla real: mensaje literal tomado del código (`src/shared`, `src/server`), referencia `ruta:línea` del legacy, fila de `docs/defectos-legacy.md` o PR. Si el caso no coincide con la app, se adapta a la app real y se anota la discrepancia; nunca se inventa comportamiento.
- Un defecto del legacy corregido en la web lleva su propio caso que muestre el comportamiento de la web.
- Casos `usuario`: se comprueban por la interfaz, en castellano llano, sin nombres de tablas ni de formularios. Casos `desarrollo`: SQL o tests, con la salida esperada.
- Ejecución automática con Playwright: suite en `uat/`, comando `pnpm uat`, fuera de la CI, en serie, con base de datos desechable sembrada y `docs/uat/preparacion-<parte>.sql`.
- Evidencias en `docs/uat/evidencias/<id>-<n>-<paso>.png` (y `<id>.txt` para los casos de desarrollo). Solo datos sintéticos: nada real, ni nombres de máquina ni correos.
- Un caso que falla frente a la regla del legacy queda en FALLA y se informa. Nunca se debilita una aserción para que pase.
- Una parte nueva se registra en un único sitio: `uat/partes.json` (nombre, fichero de casos, prefijo de id, funcionalidad, enlace, sufijo, texto de la evidencia y preparación con su ámbito). Lo leen `docs/uat/generar.mjs`, `docs/uat/generar-informe.mjs`, `uat/ayudas.ts`, `uat/desarrollo.ts`, `uat/informe-html.ts` y `uat/global-setup.ts`. Si la preparación no puede cambiar lo que ven las demás partes (totales, listas), su ámbito es `suite`: se aplica en el `beforeAll` de sus suites (`aplicarPreparacion`), que van después de las demás, y `uat/global-setup.ts` no la aplica; si no, es `global`.
- Un caso que falla no se atribuye a la rama sin pasar la misma UAT sobre `origin/main` (copia temporal con `git worktree add`). Caso frágil conocido: BU09 (lee el total antes de que la lista se refresque).
- Añadir o cambiar la suite toca dependencias: verificador independiente y review nativa antes del merge.

## Decisiones

| Situación | Acción |
| --- | --- |
| Parte nueva | Crear `casos-<parte>.json`, sus webs, sus tests en `uat/` y su informe |
| Parte ya certificada que cambia | Actualizar sus casos, regenerar las webs (cambia el checksum) y volver a ejecutar |
| Regla no alcanzable desde la interfaz | Caso `desarrollo` con el test que la fija |
| Datos de la semilla no cubren el caso | Ajuste en `preparacion-<parte>.sql`, nunca en la semilla compartida |
| Caso depende de la fecha | Indicar la fecha de validez en el caso y en el informe |

## Pasos

1. Delimitar la parte: capacidades del `docs/roadmap.md`, reglas y mensajes del código, defectos de `docs/defectos-legacy.md`.
2. Proponer la lista de casos al propietario (tabla editable) y anotar su respuesta.
3. Escribir `casos-<parte>.json` y generar las webs con `node docs/uat/generar.mjs` (véase `docs/uat/README.md`; la fecha por defecto es la de hoy, `--fecha AAAA-MM-DD` la fija): `uat-staging-<fecha>.html` y `uat-dev-<fecha>.html`.
4. Escribir un test de Playwright por caso `usuario` en `uat/NN-<area>.spec.ts`, con el id en el título, y los casos `desarrollo` en `uat/NN-desarrollo.spec.ts` (apoyo en `uat/desarrollo.ts`). `uat/global-setup.ts` levanta el PostgreSQL desechable, siembra, aplica la preparación y arranca la app; `uat/ayudas.ts` reúne login y capturas. Ejecutar `pnpm uat` (`UAT_OMITIR_BUILD=1` reutiliza el build anterior); los fallos dejan su informe en `uat/.resultados/`, que no se versiona.
5. Corregir tests o casos mal descritos; dejar en FALLA lo que la app incumple.
6. Escribir `docs/uat/ejecucion-<fecha>.md`: entorno (commit, fecha, navegador), tabla por caso con resultado, observaciones y enlaces a evidencias, totales y correcciones de casos.
   `pnpm uat` genera además `docs/uat/ejecucion-<fecha>.html` con las capturas enlazadas (reporter `uat/informe-html.ts` y `docs/uat/generar-informe.mjs`); tras escribir o corregir el `.md`, regenérelo con `node docs/uat/generar-informe.mjs --md docs/uat/ejecucion-<fecha>.md` para que recoja las observaciones.
7. PR pequeño con `docs/uat/` y `uat/`; tras el merge, enviar a SANEAMIENTO el resultado para la ficha de certificación (`docs/07-migracion/certificacion/expedientes.md` del blueprint).

## Salida

Devolver: parte certificada y casos por audiencia; discrepancias entre los casos y la app; totales PASA/FALLA con la causa de cada fallo; rutas de las webs, del informe (`.md` y `.html`) y de las evidencias (número y tamaño); PR y aviso a SANEAMIENTO.

## Referencias

- `docs/uat/README.md`: generación de las webs y ejecución de `pnpm uat`.
- `docs/uat/casos-ficha.json` y `docs/uat/ejecucion-2026-12-16.md`: primer ejemplo completo (ficha del expediente).
- `AGENTS.md` del repositorio: reglas de convivencia con el legacy y coordinación con SANEAMIENTO.
