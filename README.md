# expedientes-web

Versión web de solo lectura de la aplicación de expedientes. Proyecto en construcción.

## Arranque rápido

```sh
docker compose up   # http://localhost:8000
```

Datos de prueba sintéticos (se niega a ejecutarse sin `ALLOW_DEV_SEED=1`):

```sh
docker compose exec -e ALLOW_DEV_SEED=1 app node dist/server/seed.js
```

El acceso es provisional (lista cerrada de usuarios sembrados, Argon2id, bloqueo tras 5 fallos) hasta integrar la Lanzadera. `db:seed` crea las personas responsables de los expedientes y 2 administradores; todos comparten la contraseña `Expedientes-dev-2026`, **solo para local y pruebas**. Con `SEED_PASSWORD` (≥12 caracteres) todos los usuarios sembrados usan esa contraseña; con `NODE_ENV=production` o `SEED_REQUIRE_PASSWORD=1` la siembra se niega a ejecutarse sin ella. El despliegue de la máquina de pruebas está en `deploy/pruebas/README.md`. El servidor necesita `SESSION_SECRET` (≥32 caracteres) y, detrás de un proxy, `TRUST_PROXY` (saltos o lista de IP/CIDR).

Las personas administradoras pueden «Ver como» / «Actuar como» otra persona desde `/admin/personas`; queda auditado con ambas identidades.

## Panel y listas de trabajo

`/` es el panel operativo: las seis listas de «Mis tareas» del legacy y los hitos, fines de contrato y garantías de los próximos 30 días (`GET /api/tareas`, `GET /api/proximos`). Las condiciones son las de `constructor.bas` (avisos de 15 días, ofertas sin decidir desde 45) y el «hoy» sale del reloj del servidor en Europe/Madrid.

Las listas son **globales**, no por persona: el legacy no filtra por usuario (`PintarTareas` cuenta las colecciones de `Entorno`, que salen de consultas sin condición de responsable). Con una suplantación activa la respuesta lleva la identidad efectiva (el sujeto).

## Bandeja

`/bandeja` lista los expedientes con paginación, orden, búsqueda y filtros en el servidor (`GET /api/expedientes`, `size` por defecto 50 y máximo 200). Todo el estado va en la dirección (`?q=&estado=&organo=&tipo=&adjudicado=&tarea=&sort=&dir=&page=&size=`, más los rangos `adjudicacionDesde/Hasta`, `finDesde/Hasta` y `ofertaDesde/Hasta`), así que las tarjetas del panel y la búsqueda rápida enlazan directamente. Solo se ordena por la lista blanca de columnas; cualquier otra o un parámetro desconocido responde 400. La búsqueda no distingue mayúsculas ni tildes (sin la extensión `unaccent`, con `translate(lower())`) y exige que cada palabra aparezca en el código, el título o el órgano de contratación. `tarea=<id>` reutiliza las condiciones de las listas de trabajo.

«Exportar a Excel» descarga el `.xlsx` de lo que se ve (`GET /api/expedientes/exportar.xlsx`): acepta exactamente los filtros, la búsqueda y el orden de la bandeja (comparte validación y consulta), sin `page` ni `size`, y responde 400 si hay más de 10.000 filas. Las columnas son las del informe completo del legacy (`Entorno.ColCamposInformeCompleto`), con fechas como fechas e importes como números con formato €.

## Ficha

`/expedientes/:id` muestra el expediente en solo lectura con las pestañas General, Fechas, Entidades, Suministradores (árbol por `idpadre` bajo el órgano de contratación: las raíces con `contratistaprincipal` = «Sí» son contratistas principales y, si son dos o más, se agrupan como UTE con la etiqueta «UTE con: …»; una raíz sin ese rol se muestra como «Participación Telefónica» y no cuenta para la UTE; el nombre es el nemotécnico si existe y las empresas propias, `consorciopropio` = «Sí», se distinguen), Hitos y Modificados (`GET /api/expedientes/:id`: 404 si no existe, 400 si el id no es numérico). La pestaña va en la dirección (`?pestana=hitos`) y «Volver a la bandeja» recupera la consulta con la que se llegó.

Las personas tramitadoras colocan, mueven y quitan empresas de un expediente con la semántica del legacy: `POST /api/expedientes/:id/suministradores` (`{idsuministrador, idpadre}`; `idpadre` nulo = contratista principal, si no = suministrador de esa relación), `PATCH /api/expedientes/:id/suministradores/:rel` (`{idpadre}`) y `DELETE /api/expedientes/:id/suministradores/:rel`; cada una devuelve el árbol actualizado y, una vez confirmada, registra el último cambio como el legacy (`TbUltimoCambio` y la creación o el último cambio de `TbExpedientes`, con la hora de Madrid y el id de la Lanzadera del sujeto; sin ese id no registra nada). Responden 403 a los técnicos, 404 si el expediente o la relación no existen o no casan, y 409 ante un duplicado bajo el mismo padre, un ciclo o una empresa con suministradores («Tiene dependencias.»). `GET /api/suministradores?q=&propias=1` busca empresas por nombre, CIF o nemotécnico («Nuestras Empresas» = `propias=1`), con un tope de 50. En la pestaña Suministradores, las personas tramitadoras (no en «Ver como») disponen de «Añadir empresa» (buscador emergente con el filtro «Nuestras Empresas» y aviso si el resultado está truncado), «Mover» y «Quitar» (con confirmación): tras elegir una empresa, el árbol ofrece posiciones con su rol («Colocar aquí como contratista principal», «… como suministrador de X») y avisa de la UTE; no se ofrecen las que crearían un ciclo ni la actual. Quien no tramita, y «Ver como», ven el árbol en solo lectura; en «Actuar como» cada escritura lleva `X-Confirmar-Actuar: 1`.

## Búsqueda de expedientes

`/expedientes` reproduce `FormExpedientesGestion`: los 14 criterios arriba, que se aplican al cambiar (Ámbito = DEFENSA y Post-AGEDO = «Sólo» al abrir) y se guardan en la dirección, y tres columnas, AM e individuales | Lotes | Basados (`GET /api/busqueda` devuelve las coincidencias y sus ancestros). Al pulsar, las listas cambian como en el legacy (`ListaAMEIndividual_Click`, `ListaLotes_Click`, `ListaBasados_Click`) y no se rellenan al pulsar otra fila: un AM carga en Lotes y Basados sus hijos directos, coincidan o no con los criterios (`GET /api/busqueda/hijos?id=`); un lote carga sus basados y, si su AM no es el pulsado, deja la lista de AM solo con su AM padre («Acuerdo Marco del Lote: …»); un basado deja Lotes con su lote padre y AM con su AM padre directo. Doble clic, Enter o «Detalle» abren la ficha; Esc quita la selección y cambiar los criterios la limpia. Los contadores AMS / LOTES / CBS / TOT son lo que cada lista muestra en ese momento, y «Mostrar estado» = No cambia Estado por FInicial y FFinal. «Mostrar estado» es una preferencia de cada persona, como en el legacy (`TbConfMostrarEstado`, `RegistrarMostrarEstado`): `GET /api/preferencias/mostrar-estado` devuelve `{mostrarEstado, guardado}` (Sí y `guardado: false` si no hay fila; el GET no escribe: al abrir la búsqueda, si no hay fila y no es «Ver como», la pantalla guarda «Sí» como hace el legacy) y `PUT` con `{mostrarEstado}` la guarda al pulsar, buscando la fila por el usuario de red de la persona sin distinguir mayúsculas; sin usuario de red responde 409 y no escribe. «Ver como» la lee del sujeto pero no la guarda (403 en el PUT, y la pantalla cambia la vista sin guardar); «Actuar como» la guarda como el sujeto, con `X-Confirmar-Actuar`.

«Excel» bajo cada lista exporta exactamente sus filas: `GET /api/busqueda/exportar` acepta, además de los criterios, `ids` (identificadores separados por comas, de 1 a 2.000; 400 si no son válidos) y devuelve solo esos expedientes que cumplan los criterios indicados. Alta, Alta Deriv., Cambiar Tipo, Enlazar a E2E y Eliminar aparecen deshabilitadas («Próximamente») solo para tramitadoras.

`DELETE /api/expedientes/:id` elimina un expediente con la semántica de `ExpedienteOperaciones.Eliminar` (botón «Eliminar» bajo cada lista de la búsqueda, con la confirmación del legacy «¿Desea realmente borrar el expediente seleccionado?» y «No» por defecto). Solo para personas tramitadoras (403 a los técnicos y en «Ver como»; «Actuar como» exige `X-Confirmar-Actuar: 1`). En una transacción y con la fila del expediente bloqueada, borra sus filas de `TbExpedientesConEntidades`, `Suministradores`, `Hitos`, `Anualidades`, `Modificados`, `Responsables`, `Comerciales`, `CPVs`, `LugaresEjecucion`, `PECAL` y `RACS` y, por último, `TbExpedientes`; no escribe `TbUltimoCambio` ni avisa a E2E, como el legacy. Responde `{id, idpadre}` (el padre, para volver a pulsarlo en su lista), 404 si no existe y 409 con el mensaje del legacy si de él derivan Lotes o Basados o si otra aplicación lo usa (DPDs de AGEDYS, Gestiones de Riesgo, usuarios de HPS o No Conformidades). Esto último lo decide el puerto `src/server/dependencias-externas/`; el adaptador del MVP responde «sin dependencias» y **no vale contra datos reales** (véase `docs/estado-mvp.md`).

## Entidades

`/entidades/:clave` consulta en solo lectura los catálogos del gestor de entidades del legacy (`Form0BDGestorEntidades`): Comerciales, CPV, Ejércitos, Empresas, Lugares de ejecución, Oficinas de programa, Órganos de contratación, PECAL, RAC y Grados de clasificación (`GET /api/entidades/:clave?q=`: 403 si quien pide no tiene el permiso de tramitador, 404 si el catálogo no existe, 400 ante un parámetro no previsto). Como en el legacy (`EsAdministrador`), la entrada del menú solo está habilitada para las personas tramitadoras; los técnicos la ven desactivada. Como en el legacy, el filtro busca el texto dentro del nombre (y del CIF en Empresas), sin distinguir mayúsculas ni tildes, y la lista se ordena por nombre.

## Catálogo de funciones

`/catalogo` es el cuestionario con el que cada persona decide qué funciones del legacy se quedan, se deprecan o no sabe (143 funciones de las 185 del catálogo 2026-011: solo funcionalidad real, las 42 excluidas constan con su motivo en `excluidas`, en `src/server/catalogo/expedientes.json`): guarda cada respuesta al momento (`PUT /api/catalogo/respuestas/:id`) y permite «He terminado»; las personas administradoras ven los recuentos, comentarios y progreso en `/catalogo/resultados` y los exportan a Excel (`GET /api/catalogo/resultados.xlsx`). En «Ver como» no se puede responder.

Para desarrollar: Node 24 y pnpm (`corepack enable`), luego `pnpm install` y `pnpm dev` (necesita `DATABASE_URL` y `SESSION_SECRET`; migraciones con `pnpm db:migrate`, datos con `ALLOW_DEV_SEED=1 pnpm db:seed`).
Las normas de trabajo están en [AGENTS.md](AGENTS.md); el contrato de la base de datos, en [docs/contrato-postgresql.md](docs/contrato-postgresql.md), y lo que existe y por qué, en [docs/estado-mvp.md](docs/estado-mvp.md).

Diseños: design/<slug>/, abiertos con el canvas de gentle-design.
