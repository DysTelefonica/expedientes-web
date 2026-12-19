# Despliegue de pruebas

Despliegue continuo en la máquina de pruebas (Windows 10 con Docker Desktop y Nginx Proxy Manager, NPM). Es **pull**: cada merge a `main` publica `ghcr.io/dystelefonica/expedientes-web:main` (pública, sin login) y una tarea programada la descarga cada 2 minutos. No hay puerto de entrada ni secretos en GitHub.

## Requisitos

- Docker Desktop en marcha (arranca con la sesión del usuario).
- Nginx Proxy Manager en un contenedor, con su red de Docker, que termina el TLS del subdominio.
- Un registro DNS del subdominio hacia la máquina (el dominio no se escribe en este repo).

## Instalación

1. Copia esta carpeta (`deploy/pruebas`) a la máquina, p. ej. `C:\expedientes-pruebas`.
2. Crea `.env` copiando `entorno.ejemplo` (en la misma carpeta; no se versiona) y rellénalo. La receta para generar cada secreto está en `entorno.ejemplo`.
   - `SESSION_SECRET`, `POSTGRES_PASSWORD`, `SEED_PASSWORD`, `SEED_ADMIN_PASSWORD`: uno distinto cada uno.
   - `SEED_PASSWORD` es la contraseña de las tramitadoras sintéticas y `SEED_ADMIN_PASSWORD` la de los 2 administradores (≥ 12 caracteres y distintas entre sí). Sin ellas la siembra se niega a ejecutarse. Solo las lee `actualizar.ps1` para la siembra; no se pasan al contenedor de la app.
   - `SEED_TRAMITADORA_EMAIL` y `SEED_ADMIN_EMAIL` (opcionales): el correo con el que entran la tramitadora y la administradora de demostración (por defecto `carla.cervera@ejemplo.test` y `marta.iglesias@ejemplo.test`). Distintos entre sí y de los demás usuarios sembrados. Se aplican al sembrar: en la primera instalación o al reiniciar los datos.
   - `TRUST_PROXY=1`: **obligatorio detrás de NPM**. Sin él la app ve la IP del proxy en lugar de la del cliente, así que el límite de intentos por IP se aplica a todos a la vez, y la cookie `Secure` de sesión no se emite correctamente porque la app cree que la conexión no es HTTPS. No lo quites.
   - `NPM_NETWORK`: el nombre de la red de NPM. Búscalo con `docker network ls` (el de la red a la que está unido el contenedor de NPM).
3. Primer arranque, desde esta carpeta:

   ```powershell
   .\actualizar.ps1
   ```

   Descarga las imágenes, levanta PostgreSQL y la app (la entrada ejecuta las migraciones) y, como la BD está vacía, ejecuta la siembra con `ALLOW_DEV_SEED=1` y tus `SEED_PASSWORD` y `SEED_ADMIN_PASSWORD`. Mira `logs\actualizar-AAAAMMDD.log`. Código de salida 0 = correcto, 1 = error. Cada vuelta solo descarga la imagen de la app; la de PostgreSQL, en la primera instalación o con `.\actualizar.ps1 -ActualizarDb`. Tras actualizar, retira la imagen anterior de la app y registra el espacio liberado.
4. Registra la tarea programada:

   ```powershell
   .\registrar-tarea.ps1          # crear o actualizar
   .\registrar-tarea.ps1 -Quitar  # eliminar
   ```

   Crea «Expedientes web - Actualizar pruebas», cada 2 minutos, como el usuario actual y **solo con la sesión iniciada**: Docker Desktop vive en la sesión del usuario, sin sesión no hay motor, y la otra opción obligaría a guardar la contraseña de Windows en el programador. Tras un reinicio hay que iniciar sesión. Los registros se rotan a 14 días y un cerrojo (`actualizar.lock`) impide que dos ejecuciones se solapen.
5. En NPM, crea el _Proxy Host_:
   - Domain Names: el subdominio de pruebas.
   - Scheme `http`, Forward Hostname `expedientes-app` (alias de la app en la red de NPM; `app` también resuelve, pero puede chocar con otro contenedor llamado así en esa red), Forward Port `8000`.
   - Websockets Support: **desactivado**. **Block Common Exploits**: activado.
   - Pestaña SSL: certificado nuevo de Let's Encrypt, y activa Force SSL.

## Comprobar el commit desplegado

Abre `https://<subdominio>/api/healthz` en el navegador: devuelve `{"status":"ok","commit":"<sha>"}`. Compáralo con el último commit de `main` (el mismo SHA aparece en la imagen publicada). Tras un merge, el cambio llega en unos minutos (publicación de la imagen + hasta 2 minutos de la tarea).

## Carpeta de entrada de E2E

El entorno de pruebas deja `E2E_CARPETA_ENTRADA` sin definir. Si se define (un volumen montado), la carpeta **debe existir**: la web nunca la crea, porque con un volumen sin montar escribiría dentro del contenedor. Cada fallo de entrega deja un ERROR ECS con `event.code` = `e2e.entrega.fallida`, la raíz, el ordinal, el nombre y la causa (`carpeta-inexistente`, `fichero-distinto`, `escritura-parcial`, `error-escritura`), sin el JSON.

**Alerta pendiente (observabilidad de producción):** más de 5 `e2e.entrega.fallida` en 24 h. Una entrega fallida de la web deshace la fila de `TbE2ECola`, así que no aparece en el aviso del verificador de Automatización (DysTelefonica/Expedientes#176, que cuenta lo que E2E rechaza después de la entrega).

## Prerrequisito de producción: el drainer de PostgreSQL de Automatización

«Exportar a E2E ahora» del Gestor E2E (`POST /api/expedientes/:id/e2e/exportar`) deja en `TbE2ECola` una fila `Manual`/`Pendiente` **sin entregar ningún fichero**: la entrega y el `HashUltimaExportacion` de la raíz son del drainer de Automatización. En este entorno de pruebas nadie consume la cola, así que esas filas se quedan en «Pendiente» y el panel de cola las muestra así. **La web no entra en producción hasta que el drainer de PostgreSQL de Automatización (DysTelefonica/Automatizacion#108) esté desplegado**: si no, las filas Manual se quedarían en «Pendiente» sin que nadie las procese (SANEAMIENTO, `odd/tasks/gestor-e2e.md` L4). El drainer selecciona `Estado = 'Pendiente'` y `TipoOrigen IN ('Manual', 'Auto')`, escribe el fichero con los bytes de `JSONGenerado` y anota `HashUltimaExportacion` en la raíz (`TbE2ECola.IDExpediente`); SANEAMIENTO lo anotará como criterio de aceptación de Automatizacion#108 y confirmará cuando lo haga. Junto a este prerrequisito siguen los de la carpeta de entrada de E2E (arriba) y la secuencia del ordinal de la cola en el PostgreSQL común.

## Reiniciar los datos

Antes del primer reinicio tras el cambio que separa las migraciones de la web y de la réplica legacy, descargue de nuevo `compose.yml` de `deploy/pruebas/`: su servicio `app` debe llevar `MIGRAR_REPLICA: "1"`. Sin esa variable, la base nueva solo recibe las migraciones de la web, se queda sin tablas legacy y la siembra falla.

```powershell
.\reiniciar-datos.ps1
```

Borra la base de datos y la vuelve a sembrar, **conservando las respuestas del catálogo de funciones** (`expedientes.catalogo_respuestas` y `expedientes.catalogo_cierres`), que son lo único real que hay en pruebas. El script:

1. Toma el cerrojo `actualizar.lock` (el mismo de `actualizar.ps1`; si la tarea programada lo tiene, espera hasta 3 minutos) y **lo mantiene hasta acabar la importación**, así que la tarea programada no hace nada mientras dure el reinicio (no arranca la app ni siembra). Si el script muere, Windows libera el cerrojo solo. Después **para la app** (`docker compose stop app`); PostgreSQL sigue en marcha. Así nadie puede guardar una respuesta entre la exportación y el borrado.
2. Exporta el catálogo a `respaldos\catalogo-AAAAMMDD-HHMMSS.json`, junto al script, con un contenedor de un solo uso (misma imagen y entorno que la app) y lo vuelve a leer con el esquema real del respaldo; si los recuentos no coinciden o algo falla, **vuelve a arrancar la app y se detiene sin borrar nada**.
3. Ejecuta `docker compose down -v` y `.\actualizar.ps1 -CerrojoTomado` (levanta, migra y siembra; ese parámetro solo lo usa este script, para no tomar el cerrojo dos veces).
4. Importa el respaldo, identificando a cada persona por su correo (los ids pueden cambiar al resembrar), en una sola transacción. **Nunca pisa datos más recientes**: una respuesta o cierre ya guardado solo se sustituye si es más antiguo que el del respaldo, y las filas que faltan se insertan; repetir la importación no duplica. Si algún correo del respaldo no existe en la base nueva (por ejemplo, tras cambiar `SEED_TRAMITADORA_EMAIL` o `SEED_ADMIN_EMAIL`), la importación se niega y no escribe nada.
5. Muestra los recuentos: `importadas X respuestas y Y cierres; conservadas (más recientes o iguales): A respuestas y B cierres`.

La app queda parada solo durante el reinicio (unos minutos); `.\actualizar.ps1` la vuelve a levantar. No se guarda ningún fichero temporal con datos dentro de los contenedores.

Los respaldos no se borran nunca; contienen datos de personas reales, así que `respaldos\` no se versiona ni se comparte. El cerrojo se suelta siempre al terminar, también si hay un error. Si la importación falla, el script indica la ruta del respaldo; tras corregir la causa se reintenta solo ese paso:

```powershell
.\reiniciar-datos.ps1 -SoloImportar .\respaldos\catalogo-AAAAMMDD-HHMMSS.json
```

Es también la forma de aplicar un cambio en `.env` de las contraseñas o los correos de la siembra, o datos sintéticos nuevos de una versión: la tarea programada no resiembra una BD que ya tiene usuarios. (La tarea programada también resembraría sola una BD vacía en su siguiente vuelta, pero sin restaurar el catálogo: no uses `docker compose down -v` a mano.)

## Notas de seguridad

- PostgreSQL y la app no publican puertos; solo se llega por NPM.
- `.env`, `logs\` y `respaldos\` no se versionan; los registros no incluyen secretos (se enmascaran los valores de `.env`).
- Los usuarios sembrados son una lista cerrada con las contraseñas de `SEED_PASSWORD` (tramitadoras) y `SEED_ADMIN_PASSWORD` (administradores); la contraseña pública de desarrollo no se usa aquí.
