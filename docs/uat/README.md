# Pruebas de aceptación (UAT) de la ficha del expediente

Casos de aceptación de la ficha del expediente de Expedientes web, para su certificación frente al legacy de Access. Siguen la skill `feature-acceptance-uat` del repositorio `access2web-blueprint`. Los ejecuta el agente contra la aplicación local con datos sintéticos y los firman las personas.

## Contenido

| Archivo                       | Qué es                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `casos-ficha.json`            | Fuente única de los casos: 34 de usuario (`U01`–`U34`) y 7 de desarrollo (`D01`–`D07`). Cada caso lleva `id`, `area`, `titulo`, `audiencia` (`usuario` o `desarrollo`), `origen` (`solicitado`: paridad con el legacy; `derivado`: defecto corregido o comportamiento propio de la web), `criterio` (DADO/CUANDO/ENTONCES), `pasos` (en orden; la web los numera), `esperado` (con los mensajes literales del código) y `ref` (ruta y línea del legacy, fila de `docs/defectos-legacy.md` o PR). |
| `uat-staging-2026-12-16.html` | Web de aceptación para personas usuarias (casos `U*`). Un solo archivo, sin servidor ni dependencias.                                                                                                                                                                                                                                                                                                                                                                                            |
| `uat-dev-2026-12-16.html`     | Web de validación para desarrollo (casos `D*`), con consultas SQL y órdenes de prueba.                                                                                                                                                                                                                                                                                                                                                                                                           |
| `preparacion-ficha.sql`       | Dos ajustes de datos sintéticos que necesitan `U16` y `U21` (fin de garantía vacío y hito con hora).                                                                                                                                                                                                                                                                                                                                                                                             |
| `generar.mjs`                 | Genera las dos webs a partir de `casos-ficha.json` y de la plantilla de la skill.                                                                                                                                                                                                                                                                                                                                                                                                                |

Las webs no llevan datos reales, nombres de máquina ni destinatarios de correo: el campo de destinatario queda vacío y quien envía el registro lo indica en su gestor de correo. El enlace a la aplicación es `http://localhost:8000`.

## Cómo regenerar las webs

1. Obtenga la plantilla de la skill (solo lectura, sin modificar el repositorio del blueprint):

   ```sh
   git -C <ruta-de-access2web-blueprint> show origin/main:skills/feature-acceptance-uat/assets/uat-acceptance-web.template.html > plantilla.html
   ```

2. Genere las dos webs desde la raíz de este repositorio:

   ```sh
   node docs/uat/generar.mjs plantilla.html
   ```

La versión de criterios de cada web incluye la huella SHA-256 de `casos-ficha.json`, y la propia web calcula además un checksum de los casos que se muestra y queda grabado en el registro descargado. Si cambia algún caso, hay que regenerar las webs y volver a pasar las pruebas.

## Cómo ejecutar los casos en local

1. Levante la aplicación y siembre los datos sintéticos (véase el [README principal](../../README.md)):

   ```sh
   docker compose up
   docker compose exec -e ALLOW_DEV_SEED=1 app node dist/server/seed.js
   ```

2. Aplique la preparación de datos de `U16` y `U21` (solo en la base local de pruebas):

   ```sh
   docker compose exec -T db psql -U expedientes -d expedientes < docs/uat/preparacion-ficha.sql
   ```

3. Cuentas de pruebas (contraseña `Expedientes-dev-2026`, solo para local y pruebas):

   | Perfil                                      | Correo                        |
   | ------------------------------------------- | ----------------------------- |
   | Tramitadora                                 | `carla.cervera@ejemplo.test`  |
   | Técnico (permiso de solo lectura)           | `nuno.ordonez@ejemplo.test`   |
   | Administradora («Ver como» / «Actuar como») | `marta.iglesias@ejemplo.test` |

4. Casos de usuario (`U*`): siga los pasos de `uat-staging-2026-12-16.html` en el navegador y marque cada prueba. Cada caso indica el expediente exacto de la semilla (por ejemplo, `http://localhost:8000/expedientes/46`). Los casos escriben en los datos de prueba: si hace falta repetirlos, vuelva a crear la base local y a sembrarla.
5. Casos de desarrollo (`D*`): siga `uat-dev-2026-12-16.html`. Las consultas usan `docker compose exec db psql -U expedientes -d expedientes -c "…"`; las pruebas automáticas se lanzan con `node_modules/.bin/vitest run tests/<archivo>.test.ts` y necesitan Docker.
6. Al terminar, descargue el registro de cada web y envíelo por correo adjuntándolo. El resultado de cada ejecución se documenta en `docs/uat/ejecucion-<fecha>.md`.

Algunos casos dependen de la fecha de hoy (por ejemplo, el estado calculado de `U16`): los valores indicados son los de la fecha de ejecución del 16/12/2026.
