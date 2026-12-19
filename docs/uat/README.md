# Pruebas de aceptación (UAT) de Expedientes web

Casos de aceptación de Expedientes web para su certificación frente al legacy de Access. Siguen la skill `feature-acceptance-uat` del repositorio `access2web-blueprint`. Los ejecuta el agente contra la aplicación local con datos sintéticos y los firman las personas.

## Partes certificables

| Parte                   | Casos                             | Fuente única                                     | Webs de aceptación                                                                                                                                             | Informe de ejecución                                                                                                                                       |
| ----------------------- | --------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ficha del expediente    | 44 (`U01`–`U34`, `D01`–`D10`)     | [`casos-ficha.json`](casos-ficha.json)           | [`uat-staging-2026-12-16.html`](uat-staging-2026-12-16.html), [`uat-dev-2026-12-16.html`](uat-dev-2026-12-16.html)                                             | [`ejecucion-2026-12-17.md`](ejecucion-2026-12-17.md), [`ejecucion-2026-12-17.html`](ejecucion-2026-12-17.html)                                             |
| Buscador de expedientes | 38 (`BU01`–`BU29`, `BD01`–`BD09`) | [`casos-busqueda.json`](casos-busqueda.json)     | [`uat-staging-busqueda-2026-12-16.html`](uat-staging-busqueda-2026-12-16.html), [`uat-dev-busqueda-2026-12-16.html`](uat-dev-busqueda-2026-12-16.html)         | [`ejecucion-busqueda-2026-12-17.md`](ejecucion-busqueda-2026-12-17.md), [`ejecucion-busqueda-2026-12-17.html`](ejecucion-busqueda-2026-12-17.html)         |
| Alta de expedientes     | 15 (`AU01`–`AU11`, `AD01`–`AD04`) | [`casos-alta.json`](casos-alta.json)             | [`uat-staging-alta-2026-12-16.html`](uat-staging-alta-2026-12-16.html), [`uat-dev-alta-2026-12-16.html`](uat-dev-alta-2026-12-16.html)                         | [`ejecucion-alta-2026-12-17.md`](ejecucion-alta-2026-12-17.md), [`ejecucion-alta-2026-12-17.html`](ejecucion-alta-2026-12-17.html)                         |
| Gestor E2E              | 21 (`EU01`–`EU15`, `ED01`–`ED06`) | [`casos-gestor-e2e.json`](casos-gestor-e2e.json) | [`uat-staging-gestor-e2e-2026-12-16.html`](uat-staging-gestor-e2e-2026-12-16.html), [`uat-dev-gestor-e2e-2026-12-16.html`](uat-dev-gestor-e2e-2026-12-16.html) | [`ejecucion-gestor-e2e-2026-12-19.md`](ejecucion-gestor-e2e-2026-12-19.md), [`ejecucion-gestor-e2e-2026-12-19.html`](ejecucion-gestor-e2e-2026-12-19.html) |

## Contenido

| Archivo                      | Qué es                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `casos-<parte>.json`         | Fuente única de los casos de cada parte. Cada caso lleva `id`, `area`, `titulo`, `audiencia` (`usuario` o `desarrollo`), `origen` (`solicitado`: paridad con el legacy; `derivado`: defecto corregido o comportamiento propio de la web), `criterio` (DADO/CUANDO/ENTONCES), `pasos` (en orden; la web los numera), `esperado` (con los mensajes literales del código) y `ref` (ruta y línea del legacy, fila de `docs/defectos-legacy.md` o PR). |
| `uat-staging-*.html`         | Web de aceptación para personas usuarias (`U*` / `BU*`). Un solo archivo, sin servidor ni dependencias.                                                                                                                                                                                                                                                                                                                                           |
| `uat-dev-*.html`             | Web de validación para desarrollo (`D*` / `BD*`), con consultas SQL y órdenes de prueba.                                                                                                                                                                                                                                                                                                                                                          |
| `preparacion-ficha.sql`      | Dos ajustes de datos sintéticos que necesitan `U16` y `U21` (fin de garantía vacío y hito con hora).                                                                                                                                                                                                                                                                                                                                              |
| `preparacion-busqueda.sql`   | Ajustes de datos sintéticos: `BU08` (expediente 134 enlazado a E2E para probar el filtro «Enlazado a E2E») y `BD07`/`BD08` (`lanzadera_legacy.tbusuariosaplicaciones` vacía, que lee el JSON de E2E).                                                                                                                                                                                                                                             |
| `preparacion-gestor-e2e.sql` | Datos sintéticos del Gestor E2E: siete familias (ids 9601-9653) con sus enlaces (dos dados de baja) y tres filas de la cola con ordinales 8001-8003 cuyas fechas cuelgan de «ayer» en Madrid. La aplican las suites `16` y `17`, no `global-setup.ts`: sus enlaces cambiarían lo que ven el filtro «Enlazado a E2E» del buscador y los casos de enlazar.                                                                                          |
| `preparacion-alta.sql`       | Datos sintéticos del alta (AM 9501 con su lote 01, el individual 9503 y las colecciones que copia un derivado). La aplican las suites `14` y `15`, no `global-setup.ts`: sus expedientes cambiarían los totales del buscador.                                                                                                                                                                                                                     |
| `evidencias/`                | Capturas de pantalla (`<id>-<n>-<paso>.png`) de los casos de usuario y salida de los casos de desarrollo (`<id>.txt`), generadas por `pnpm uat`.                                                                                                                                                                                                                                                                                                  |
| `ejecucion-*.md` / `.html`   | Informes de ejecución automática (Markdown y HTML con capturas enlazadas desde `evidencias/`).                                                                                                                                                                                                                                                                                                                                                    |
| `generar.mjs`                | Genera las dos webs a partir de `casos-<parte>.json` y de la plantilla de la skill (`--parte ficha` por defecto, o cualquiera de `uat/partes.json`; `--fecha AAAA-MM-DD`, por defecto hoy).                                                                                                                                                                                                                                                       |
| `generar-informe.mjs`        | Genera el informe HTML de una ejecución a partir de los casos, del resultado de cada caso y de las evidencias (`--parte ficha` por defecto, o cualquiera de `uat/partes.json`).                                                                                                                                                                                                                                                                   |

Las webs no llevan datos reales, nombres de máquina ni destinatarios de correo: el campo de destinatario queda vacío y quien envía el registro lo indica en su gestor de correo.

## Registro de partes

`uat/partes.json` es el único registro de las partes certificables (nombre, fichero de casos, prefijo de id de sus casos, funcionalidad, enlace, sufijo de los ficheros, texto de la evidencia y preparación con su ámbito `global` o `suite`). Lo leen `generar.mjs`, `generar-informe.mjs` y la suite (`uat/ayudas.ts`, `uat/desarrollo.ts`, `uat/informe-html.ts`, `uat/global-setup.ts`; tipado en `uat/partes.ts`). Es JSON porque lo leen por igual los scripts `.mjs` (sin TypeScript) y la suite. Para una parte nueva se añade ahí, junto con su `casos-<parte>.json` y su `preparacion-<parte>.sql`. Las preparaciones `global` las aplica `global-setup.ts`; las `suite` las aplican sus propias suites con `aplicarPreparacion`.

## Cómo regenerar las webs

1. Obtenga la plantilla de la skill (solo lectura, sin modificar el repositorio del blueprint):

   ```sh
   git -C <ruta-de-access2web-blueprint> show origin/main:skills/feature-acceptance-uat/assets/uat-acceptance-web.template.html > plantilla.html
   ```

2. Genere las dos webs desde la raíz de este repositorio:

   ```sh
   node docs/uat/generar.mjs plantilla.html --fecha 2026-12-16
   node docs/uat/generar.mjs plantilla.html --parte busqueda --fecha 2026-12-16
   ```

   Sin `--fecha` se usa la fecha de hoy (Madrid), que va en el nombre de las webs y en su versión de criterios.

La versión de criterios de cada web incluye la huella SHA-256 de `casos-<parte>.json`, y la propia web calcula además un checksum de los casos que se muestra y queda grabado en el registro descargado. Si cambia algún caso, hay que regenerar las webs y volver a pasar las pruebas.

## Cómo ejecutar los casos automáticamente (`pnpm uat`)

La suite de `uat/` (Playwright, Chromium) ejecuta los casos en serie y en orden (ficha `01`–`08`, buscador `09`–`13`, alta `14`–`15` y Gestor E2E `16`–`17`), porque escriben datos. No forma parte de la CI.

```sh
pnpm install
pnpm uat
```

Qué hace, sin intervención:

1. Levanta un `postgres:16` desechable en un puerto aleatorio (hace falta Docker), aplica las migraciones, la semilla sintética (`ALLOW_DEV_SEED=1`, contraseñas de desarrollo documentadas), `docs/uat/preparacion-ficha.sql` y `docs/uat/preparacion-busqueda.sql` (las del alta y del Gestor E2E las aplican sus propias suites).
2. Compila la aplicación (`pnpm build`; con `UAT_OMITIR_BUILD=1` reutiliza `dist/`) y la arranca contra esa base en un puerto libre.
3. Ejecuta un test por caso de usuario (`uat/01-permisos.spec.ts` … `07-entidades.spec.ts` para ficha; `09-busqueda-permisos.spec.ts` … `12-busqueda-acciones.spec.ts` para buscador; `14-alta.spec.ts` para el alta; `16-gestor-e2e.spec.ts` para el Gestor E2E) y los casos de desarrollo (`08-desarrollo.spec.ts`, `13-busqueda-desarrollo.spec.ts`, `15-alta-desarrollo.spec.ts` y `17-gestor-e2e-desarrollo.spec.ts`: consultas con `psql` en el contenedor, peticiones a la API y órdenes de Vitest).
4. Guarda las evidencias en `docs/uat/evidencias/` (se sobrescriben en cada ejecución; las capturas de fallo y el informe HTML de Playwright quedan en `uat/.resultados/`, que no se versiona) y retira el contenedor y la aplicación al terminar.

Para ejecutar solo una parte o algunos casos:

```sh
pnpm uat -g "U05|D03"
pnpm exec playwright test -c uat/playwright.config.ts uat/09-busqueda-permisos.spec.ts uat/10-busqueda-criterios.spec.ts uat/11-busqueda-listas.spec.ts uat/12-busqueda-acciones.spec.ts uat/13-busqueda-desarrollo.spec.ts
```

Los casos de desarrollo (`D*` y `BD*`) lanzan Vitest, que levanta sus propios contenedores: tardan varios minutos. Los casos `U15` y `U16` de la ficha dependen de la fecha de hoy (16/12/2026).

## Informe HTML de la ejecución

Al terminar, `pnpm uat` guarda el resultado de cada caso en `uat/.resultados/casos-resultado.json` y genera el informe HTML de cada parte ejecutada con `generar-informe.mjs`. Las capturas se enlazan con rutas relativas, no se incrustan: abra el informe desde la carpeta `docs/uat/` (si se envía suelto, se pierden las imágenes). Las observaciones de cada caso se toman de `ejecucion-*.md`, si existe.

Para regenerarlos sin volver a ejecutar la suite, a partir de la tabla del informe Markdown:

```sh
node docs/uat/generar-informe.mjs --md docs/uat/ejecucion-2026-12-17.md
node docs/uat/generar-informe.mjs --parte busqueda --md docs/uat/ejecucion-busqueda-2026-12-17.md
```

## Cómo ejecutar los casos a mano (en local)

1. Levante la aplicación y siembre los datos sintéticos (véase el [README principal](../../README.md)):

   ```sh
   docker compose up
   docker compose exec -e ALLOW_DEV_SEED=1 app node dist/server/seed.js
   ```

2. Aplique la preparación de datos sintéticos (solo en la base local de pruebas):

   ```sh
   docker compose exec -T db psql -U expedientes -d expedientes < docs/uat/preparacion-ficha.sql
   docker compose exec -T db psql -U expedientes -d expedientes < docs/uat/preparacion-busqueda.sql
   ```

3. Cuentas de pruebas (contraseña `Expedientes-dev-2026`, solo para local y pruebas):

   | Perfil                                      | Correo                        |
   | ------------------------------------------- | ----------------------------- |
   | Tramitadora                                 | `carla.cervera@ejemplo.test`  |
   | Técnico (permiso de solo lectura)           | `nuno.ordonez@ejemplo.test`   |
   | Administradora («Ver como» / «Actuar como») | `marta.iglesias@ejemplo.test` |

4. Casos de usuario (`U*` / `BU*`): siga los pasos de `uat-staging-*.html` en el navegador y marque cada prueba. Los casos escriben en los datos de prueba: si hace falta repetirlos, vuelva a crear la base local y a sembrarla.
5. Casos de desarrollo (`D*` / `BD*`): siga `uat-dev-*.html`. Las consultas usan `docker compose exec db psql -U expedientes -d expedientes -c "…"`; las pruebas automáticas se lanzan con `node_modules/.bin/vitest run tests/<archivo>.test.ts` y necesitan Docker.
6. Al terminar, descargue el registro de cada web y envíelo por correo adjuntándolo. El resultado de cada ejecución se documenta en `docs/uat/ejecucion-*.md`.
