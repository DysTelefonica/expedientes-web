# Ejecución de la UAT del alta de expedientes (17/12/2026)

UAT de la parte «Alta de expedientes» (`docs/uat/casos-alta.json`): alta sin padre (Acuerdo Marco, lote sin AM, expediente individual) y alta derivada («Alta Deriv.»), frente al resultado del legacy. Los 15 casos pasan.

## Entorno

| Dato               | Valor                                                                                                           |
| ------------------ | --------------------------------------------------------------------------------------------------------------- |
| Fecha de ejecución | 17/12/2026                                                                                                      |
| Commit base        | rama `feat/altas-expedientes` (sobre `434bf32`, con los cambios de la UAT y los estilos de la pantalla de alta) |
| Navegador          | Chromium de Playwright, 1366×768, `es-ES`, Europe/Madrid                                                        |
| Base de datos      | `postgres:16` desechable de `uat/global-setup.ts`                                                               |
| Aplicación         | `dist/` recién compilado, arrancado por `uat/global-setup.ts`                                                   |
| Ejecución          | `pnpm exec playwright test -c uat/playwright.config.ts uat/14-alta.spec.ts uat/15-alta-desarrollo.spec.ts`      |
| Datos              | Semilla sintética y `docs/uat/preparacion-alta.sql`, que aplican las suites 14 y 15                             |

Cómo repetirla: `pnpm uat` (toda la UAT) o la orden de la tabla (solo el alta). La preparación del alta no está en `global-setup.ts`: sus expedientes cambiarían los totales del buscador.

## Resumen

| Audiencia  | Casos  | PASA   | FALLA |
| ---------- | ------ | ------ | ----- |
| Usuario    | 11     | 11     | 0     |
| Desarrollo | 4      | 4      | 0     |
| **Total**  | **15** | **15** | **0** |

## Resultados por caso

### Casos de usuario (interfaz)

| ID   | Título                                                                | Resultado | Observaciones                                                                                                                                                                | Evidencias                                                                                                                                         |
| ---- | --------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| AU01 | Alta de un Acuerdo Marco desde el menú                                | PASA      | Elección de tipo con «Acuerdo Marco», «Lote» y «Expediente individual»; la ficha nueva muestra UAT-AU01 y tipo «Acuerdo Marco».                                              | [1](evidencias/AU01-1-elegir-tipo.png), [2](evidencias/AU01-2-formulario-relleno.png), [3](evidencias/AU01-3-ficha-nueva.png)                      |
| AU02 | Alta de un lote sin Acuerdo Marco desde la lista de Lotes, sin código | PASA      | «Alta» de la lista Lotes abre el alta de un lote sin AM; se crea sin código.                                                                                                 | [1](evidencias/AU02-1-ficha-lote-sin-am.png)                                                                                                       |
| AU03 | Alta de un expediente individual                                      | PASA      | Ficha nueva con tipo «Expediente individual».                                                                                                                                | [1](evidencias/AU03-1-ficha-individual.png)                                                                                                        |
| AU04 | Alta con un título que ya existe                                      | PASA      | «El Título ya existe en el Expediente ID: 9501»; la pantalla sigue en el alta.                                                                                               | [1](evidencias/AU04-1-titulo-repetido.png)                                                                                                         |
| AU05 | Alta de un Acuerdo Marco sin código                                   | PASA      | «El código de Expediente es obligatorio (salvo para Lotes)».                                                                                                                 | [1](evidencias/AU05-1-codigo-obligatorio.png)                                                                                                      |
| AU06 | «Alta Deriv.» de un Acuerdo Marco: un lote con los datos propuestos   | PASA      | Propuesta: N.º de lote 02, UATALTA_L02, «L2 del AM de pruebas de alta», código vacío; primero «El NPedido ya existe en el Expediente ID: 9501»; al vaciarlo, ficha del lote. | [1](evidencias/AU06-1-propuesta-del-lote.png), [2](evidencias/AU06-2-pedido-heredado-repetido.png), [3](evidencias/AU06-3-ficha-lote-derivado.png) |
| AU07 | «Alta Deriv.» de un lote: un contrato basado del lote                 | PASA      | N.º de basado 01, nemotécnico UATALTA_L01_CB01_<ejército>; ficha con tipo «Contrato Basado de Lote».                                                                         | [1](evidencias/AU07-1-propuesta-del-basado.png), [2](evidencias/AU07-2-ficha-basado.png)                                                           |
| AU08 | «Alta Deriv.» no se ofrece para un expediente individual              | PASA      | Con el individual pulsado, «Alta Deriv.» deshabilitada y «Alta» habilitada.                                                                                                  | [1](evidencias/AU08-1-individual-sin-alta-derivada.png)                                                                                            |
| AU09 | Un número de lote ya usado avisa pero no impide el alta               | PASA      | «Expediente dado de alta.» con el aviso «El número ya ha sido usado para el Expediente : UATALTA_L02» y «Abrir la ficha».                                                    | [1](evidencias/AU09-1-aviso-numero-usado.png)                                                                                                      |
| AU10 | Un derivado adjudicado que hereda PECAL exige Responsable de Calidad  | PASA      | «Expediente adjudicado con PECAL requiere un Responsable de Calidad» (defecto del legacy corregido).                                                                         | [1](evidencias/AU10-1-pecal-sin-responsable-calidad.png)                                                                                           |
| AU11 | Una persona técnica y «Ver como» no pueden dar de alta                | PASA      | Técnico: menú deshabilitado, sin «Alta» ni «Alta Deriv.» y «Solo para personas tramitadoras» en /expedientes/nuevo; «Ver como»: «No disponible en «Ver como»».               | [1](evidencias/AU11-1-tecnico-sin-alta.png), [2](evidencias/AU11-2-tecnico-pantalla-de-alta.png), [3](evidencias/AU11-3-ver-como-sin-alta.png)     |

### Casos de desarrollo

| ID   | Título                                                    | Resultado | Observaciones                                                                                                                                                                                                      | Evidencias               |
| ---- | --------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------ |
| AD01 | Lo que un derivado copia del padre                        | PASA      | Comerciales y PECAL iguales a los del AM; responsable Sí/No/No; árbol Adjudicatario, Participación Telefónica y Subcontratista bajo Adjudicatario; cero hitos, modificados y anualidades; tests/alta.test.ts pasa. | [1](evidencias/AD01.txt) |
| AD02 | La creación queda registrada a nombre de quien da el alta | PASA      | FechaCreacion escrita, IDUsuarioCreacion 900003 y su fila en TbUltimoCambio.                                                                                                                                       | [1](evidencias/AD02.txt) |
| AD03 | La cadena PECAL de la cabecera                            | PASA      | Lote derivado: CadenaPecal del AM y Pecal «Sí»; AM sin padre: CadenaPecal nula y Pecal «No».                                                                                                                       | [1](evidencias/AD03.txt) |
| AD04 | Las altas simultáneas no duplican un título               | PASA      | La prueba de concurrencia pasa (1 passed).                                                                                                                                                                         | [1](evidencias/AD04.txt) |

## Observaciones

- El caso BU01 del buscador se ha actualizado: «Alta» ya está disponible y «Alta Deriv.» espera a que se pulse un Acuerdo Marco o un lote. Pasa en la UAT completa de la rama.
- En la UAT completa de la rama fallan 11 casos de la ficha y del buscador que no son de esta parte: U02, U34, D01, D02, D03, D05, D06, BU16, BD03 y BD04 fallan igual en `origin/main` (los casos describen la caché retirada en el PR #65, la pestaña Entidades de solo lectura anterior al PR #66 y el log anterior al PR #68), y BU09 falla de forma intermitente (lee el total antes de que la lista se refresque: en tres repeticiones con el mismo código, falló dos veces y pasó una).

## Correcciones de casos

- AU07, AU09 y AU10: los pasos indican escribir el código (un contrato basado lo necesita) o un título propio, para que la prueba no choque con los expedientes que crean los casos anteriores.
