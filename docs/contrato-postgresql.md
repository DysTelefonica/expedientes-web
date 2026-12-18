# Contrato de la base de datos PostgreSQL

Este documento fija cómo ha de quedar la base de datos al terminar el saneamiento del legacy y qué se puede y qué no se puede cambiar mientras queden aplicaciones Access que usen las tablas de Expedientes. Es un contrato: se cumple en cada PR y lo vigila un test (véase «Vigilancia en CI»).

## Destino

Cuando termine el saneamiento (la limpieza del legacy), cada backend de Access pasa a PostgreSQL, con **una base de datos por aplicación**. Dentro de ella hay esquemas `<propietario>_legacy` con los nombres de tablas y columnas de Access en minúsculas. Los fronts de Access (mediante vínculos psqlODBC) y las aplicaciones web leen y escriben **las mismas tablas**.

La migración es progresiva sobre ese backend PostgreSQL común (decisión del propietario, 2026-12-17, comunicada por SANEAMIENTO): primero todas las aplicaciones Access pasan a PostgreSQL; después se certifica Expedientes web y, al darla por buena, se cierra Expedientes de Access y se levanta una Lanzadera web con Expedientes como única aplicación; el resto migra una a una y, al final, se cierra la Lanzadera legacy. Expedientes de Access y la web no funcionan a la vez, pero las demás aplicaciones Access (HPS, Solicitudes HPS, AGEDYS, Condor, Riesgos, No Conformidades y Automatización) siguen leyendo y escribiendo las tablas de `expedientes_legacy`: lo que escribe la web no debe romperlas. Los datos de las tablas compartidas no se trasladan a un esquema propio de la web mientras quede una aplicación legacy que las use.

## `expedientes_legacy`

El esquema `expedientes_legacy` de este repositorio refleja el backend de Expedientes tras el saneamiento (migración `src/server/migrations/replica/0002_expedientes_legacy.ts`). Su forma está certificada por el ensayo de cada aplicación (D1). Es **territorio compartido**: el legacy sigue escribiendo en él.

La migración `0007_replica_ultimocambio_e2e.ts` completa la réplica con `TbUltimoCambio`, `TbE2EEnlaces` y `TbE2ECola`, que ya existen en el backend de Expedientes: SANEAMIENTO autorizó crearlas, con el DDL de a2w_expedientes (ensayo certificado), `pg_dump -s` del 2026-12-15, copiado literalmente.

La migración `0013_replica_ordinale2e_cola.ts` (solo réplica; nunca en la cadena web) reproduce lo que SANEAMIENTO hizo en el ensayo: `tbe2ecola.ordinale2e` con `DEFAULT nextval('expedientes_legacy.tbe2ecola_ordinale2e_seq')`, la secuencia dejada en el máximo actual del ordinal (la cola vacía empieza en 1). El adaptador real de la cola de E2E de la web pide el ordinal con `nextval` y reintenta ante un 23505 del índice único `tbe2ecola_ux_tbe2ecola_ordinale2e`; nunca calcula MAX+1.

La migración `0014_replica_ordinale2e_expediente.ts` (solo réplica; nunca en la cadena web) crea `expedientes_legacy.tbexpedientes_ordinale2e_seq` si no existe, por encima del máximo actual de `tbexpedientes.ordinale2e` (vacía empieza en 1). **Dependencia de la web:** los ordinales de miembro (`TbExpedientes.OrdinalE2E`, al enlazar y en `AssignMissingOrdinals` del aviso de cambio) salen de `nextval` sobre esa secuencia, nunca de MAX+1 (SANEAMIENTO, `odd/tasks/e2e-exportador.md` L28); la secuencia es de SANEAMIENTO (identidad de `tbreservaordinale2eexpediente`, compartida con el Access) y la web solo la consume: no crea las tablas `tbreserva*`. Se aceptan huecos.

La migración `0008_replica_confmostrarestado.ts` añade `TbConfMostrarEstado` (la preferencia «Mostrar estado» por persona, clave `UsuarioRed`): SANEAMIENTO la autorizó con las mismas condiciones que la 0007, con el DDL de a2w_expedientes (ensayo certificado), `pg_dump -s` del 2026-12-15, copiado literalmente; `mostrarestado` no tiene valor por defecto y el «Sí» lo pone el código.

La migración `0011_alinear_replica_ensayo.ts` alinea la réplica con el DDL de a2w_expedientes (ensayo certificado), `pg_dump -s` del 2026-12-15, solo en lo evidente: `tbexpedientes.hashactual` y `hashultimaexportacion` pasan de `varchar(64)` a `varchar(255)`, los nombres de las claves primarias (`tb…_primarykey`) y de dos índices de `tbresponsablesporrol`, y los índices que faltaban y no cambian el comportamiento (los no únicos y los únicos sobre las mismas columnas que la clave primaria). Impacto en el legacy: ninguno.

### Migraciones: la web y la réplica (regla de SANEAMIENTO, 2026-12-17)

En el PostgreSQL común los esquemas `*_legacy` son de saneamiento: **la web nunca ejecuta DDL sobre ellos** (ni `CREATE`, ni claves foráneas, ni índices, ni tipos, ni `DROP IDENTITY`). Cualquier cambio que la web necesite en `*_legacy` se pide a SANEAMIENTO y viaja como script PS 5.1 del backend legacy (regla (c)). Por eso las migraciones están en dos carpetas:

- `src/server/migrations/web/` (0003–0006 y 0009): esquema propio `expedientes`, solo aditivas. Es lo que corre en todas partes con `pnpm db:migrate` (y con la entrada del contenedor, salvo que se pida la réplica).
- `src/server/migrations/replica/` (0001–0002, 0007–0008 y 0010–0014): reproducen `expedientes_legacy` según el ensayo y **solo construyen bases desechables** (Vitest, UAT, base local de `docker compose`), con `pnpm db:migrate:replica` o `MIGRAR_REPLICA=1`. La comparación automática con a2w_expedientes queda como comprobación de CI o de release.

Ambas cadenas comparten el registro `expedientes.kysely_migration` (y su tabla de cerrojo), dentro del esquema `expedientes`: la web no crea nada en `public`. Los nombres no cambian (`0001`…`0014`). Una base migrada con la cadena única, con el registro antiguo en `public.kysely_migration`, se reconoce sin repetir nada: si el registro nuevo está vacío se copian sus filas con sus marcas de tiempo y el antiguo se deja intacto (solo se lee); la cadena web ignora, como historial inerte, las migraciones de la réplica que consten en el registro y nunca las ejecuta ni las deshace. La cadena de la réplica aplica las catorce en el orden de siempre y falla cerrado: **antes de ejecutar nada** se niega, con un error y salida distinta de cero, si `expedientes_legacy` ya tiene tablas y el registro no consta que las creara la migración 0002, o si la base lleva la marca de base común. La marca es el ajuste de base de datos `expedientes.base_comun`, que fija SANEAMIENTO con `ALTER DATABASE <base> SET expedientes.base_comun = 'on'` (ya puesta en a2w_expedientes y en a2w_expedientes_webcert); se lee con `current_setting('expedientes.base_comun', true)` y solo vale exactamente `'on'`. Es una protección más, no la única: la comprobación de tablas que no creó la cadena se mantiene. Una base copiada con `TEMPLATE` no hereda los `SET` de base de datos, así que la copia no lleva la marca. Una base migrada solo con la cadena web tampoco admite después la réplica (se niega con un error explícito): las bases locales desechables se crean con `pnpm db:migrate:replica`. `tests/migrador-base-comun.test.ts` lo comprueba.

### Nunca en `expedientes_legacy`

- Eliminar, renombrar o cambiar el tipo de una tabla o de una columna.
- Cambiar una clave primaria o las columnas de identidad (autonumérico).
- Añadir una columna `NOT NULL` sin valor por defecto: las altas del legacy no la conocen.
- Cambiar cómo se guarda el Sí/No: `smallint` 0/-1 con `CHECK` cuando Access lo guarda como Sí/No, o `varchar(2)` con 'Sí'/'No' cuando Access lo guarda como texto (es el caso de todas las columnas Sí/No actuales de este esquema).
- Añadir disparadores o restricciones que rechacen datos que el legacy escribe hoy.
- Usar tipos que Access no maneja por ODBC: `jsonb` y `json`, matrices, `uuid`, enumerados, `interval` y `timestamptz`/`timetz`. Los tipos hoy en uso son `varchar(n)`, `text`, `integer`, `smallint`, `double precision` y `timestamp(0) without time zone`.

### Condiciones de ODBC que vienen del ensayo (se mantienen)

- Toda tabla en la que escriba el legacy necesita clave primaria; sin ella, Jet la trata como de solo lectura.
- El nombre del esquema legacy debe seguir siendo corto y único: la cadena de conexión de un vínculo de Access admite unos 200 caracteres, y psqlODBC resuelve los vínculos sin cualificar solo en el primer esquema del `search_path`.
- Las columnas de identidad son `integer GENERATED BY DEFAULT AS IDENTITY`, se conservan los ids legacy y las secuencias se realinean tras cargar los datos (`ajustarIdentidades`, en `src/server/identidades.ts`).
- La base de datos debe usar una configuración regional UTF-8 (`LC_CTYPE`, por ejemplo `en_US.utf8`, la de `postgres:16`): la web emula la comparación de texto sin distinguir mayúsculas de Jet con `lower()`/`ILIKE` (por ejemplo, el estado «Ejecución» frente a «EJECUCIÓN»), y con una configuración regional `C` las letras con tilde no se pasarían a minúsculas.

### Permitido

- Una columna nueva **nula** y de un tipo seguro para ODBC, en una tabla legacy, cuando la funcionalidad nueva pertenezca a esa entidad: el legacy la ignora. Una columna `NOT NULL` con valor por defecto solo con el visto bueno de SANEAMIENTO, tras comprobar que las altas del front de Access por ODBC la dejan tomar ese valor.
- Datos solo de la web (sesiones, auditoría, preferencias, cuestionarios, entidades nuevas) en el esquema `expedientes`, solo con migraciones aditivas.
- Índices que no cambien el comportamiento.

## Tablas de otras aplicaciones

Las tablas que Expedientes vincula desde otros backends (usuarios y permisos de la Lanzadera, AGEDYS, Gestión de Riesgos, No Conformidades, HPS, Correos) pertenecen a la aplicación propietaria. La web **nunca las crea ni las modifica**. Leerlas forma parte del trabajo entre aplicaciones que coordina SANEAMIENTO.

## Procedimiento para cualquier cambio en `expedientes_legacy`

1. Consultar antes a SANEAMIENTO, con el DDL propuesto y el motivo.
2. SANEAMIENTO comprueba el front de Access y la certificación, y registra la decisión en el blueprint.
3. Migración aditiva y actualización de la referencia del esquema, en un único PR.
4. Indicar en el cuerpo del PR el impacto sobre el legacy.

## Escrituras de la web en tablas legacy

El MVP puede escribir en tablas legacy de su base sintética, con estas condiciones:

- **Funciones compartidas con el legacy:** la semántica es idéntica a la del front de Access. La web escribe exactamente lo que escribe el Access, incluidos los efectos que el legacy aplica en la misma transacción dentro de Expedientes, y con las mismas restricciones. Las reglas de negocio son siempre las del legacy; solo se corrigen defectos evidentes (por ejemplo, los ciclos al mover) sin cambiar el formato de los datos.
- **Funciones nuevas que solo existen en la web:** guardan lo suyo en el esquema `expedientes`.
- **Efectos que cruzan a otras aplicaciones:** no se replican en el MVP y quedan pendientes de la convivencia (véase [estado-mvp.md](estado-mvp.md)).
- **Estructura:** escribir en tablas existentes no cambia `expedientes_legacy`; ninguna de estas escrituras lleva migraciones.
- **Contra datos reales** hará falta certificarlo: comprobar que el front de Access lee bien lo que escribió la web.
- **Recorrido de certificación:** el recorrido versionado `scripts/cert/recorrido-escrituras.ts` (véase el README) ejecuta por la API las escrituras de la web contra la base del ensayo y comprueba el estado de las tablas legacy tras cada operación; solo escribe lo que crea, sin ids explícitos en `*_legacy`, y no ejecuta DDL sobre ella.

Primera función compartida: colocar, mover y quitar empresas de un expediente (`tbexpedientessuministradores`, con `tbexpedientes.contratistaprincipal` y las cadenas `cadenacontratistas` y `cadenasubcontratistas` de `tbexpedientesconentidades` en la misma transacción).

Las columnas `Cadena*` de `tbexpedientesconentidades` son `varchar(255)` y el legacy no recorta (da error y deja la caché desactualizada). La web escribe la caché recortada al último elemento completo que quepa en 255, nunca a mitad de un elemento ni de un separador, para que el formato «a;b\|c;d» siga siendo válido para los lectores del Access, y deja un aviso en el log. Limitación: un filtro «contiene» (JP, comercial…) puede no encontrar el elemento recortado; se resuelve en el esquema definitivo, después de la convivencia (decisión de SANEAMIENTO).

## Claves foráneas

Las claves foráneas de la réplica están alineadas con las de a2w_expedientes (ensayo certificado): nombres `fk_tb…`, `ON UPDATE CASCADE` y `ON DELETE CASCADE`; por tanto, borrar una empresa del catálogo (`tbsuministradores`) borra sus relaciones en los expedientes (`tbexpedientessuministradores`), como en el legacy. `tbexpedienteshitos` y `tbexpedientesmodificados` no tienen clave foránea.

## Alineación con el ensayo (migración 0012)

Con la decisión de SANEAMIENTO de que la fuente es el ensayo certificado (DDL de a2w_expedientes, pg_dump -s del 2026-12-15), la migración `0012_alinear_replica_ensayo_2` iguala las diferencias que no eran evidentes. La réplica ha de comportarse como la base real en la que la web escribirá si llega la convivencia:

- **Índices únicos** (30), con los nombres literales del ensayo (también `tbestados_juridica` y `tbracs_pecal`): sobre el nombre o el CIF de cada catálogo, con su gemelo `_ci` sobre `lower()` (Jet compara sin distinguir mayúsculas), y los pares `(expediente, entidad)` de anualidades, comerciales, CPV, jurídicas, PECAL y RAC. Reflejan índices únicos de Access, que rechaza esos duplicados.
- **NOT NULL** más estrictos, que son los campos requeridos del backend: `idcomercial` (comerciales), `idcpv` e `idexpediente` (CPV), `idexpediente` e `idlugarejecucion` (lugares de ejecución) y `idexpediente` con `idpecal` o `idrac` (PECAL y RAC) en las tablas de relación. `tblugaresejecucion.lugarejecucion` pasa a admitir nulos.
- **Sin identidad ni secuencia**: `tbestados.idestado`, `tbjuridicas.idjuridica`, `tbresponsablesporrol.idresponsableporrol` y `tbexpedientesjuridicas.idexpedientejuridica` (esta, `NOT NULL DEFAULT 0`). Quien da el alta asigna el id, como el legacy; la web hoy no escribe en ninguna de las cuatro (`ajustarIdentidades` las ignora porque ya no son de identidad) y la semilla pone ids explícitos. `TbJuridicas` y `TbExpedientesJuridicas` son el modelo antiguo y nadie las escribe.
- **`DEFAULT 0`** en `tbexpedientesjuridicas.idexpediente` e `idjuridica`.
- **Columnas nuevas, nulas**, en `tbexpedientesconentidades`: `enlazadoe2e` `varchar(2)` y `ordinale2e` `varchar(255)`, la caché del enlace E2E que escribe el legacy (`ExpedienteEntidadOperaciones.Registrar`, bloque E2E). La web las escribe al enlazar y desvincular (`registrarExpEntidades`, ámbito E2E).

No cambia el orden ordinal de las columnas ni crea las tablas del ensayo que la réplica no tiene. Impacto: ninguna escritura de la web puede ya chocar con un índice único nuevo (no escribe en los catálogos ni en estas relaciones), y la semilla los respeta.

## Vigilancia en CI

`tests/contrato-legacy.test.ts` migra una base vacía, lee la forma de `expedientes_legacy` y la compara con la referencia `tests/fixtures/esquema-legacy.json` (tablas, columnas con tipo, nulabilidad, valor por defecto e identidad, claves primarias y claves foráneas con su definición). Falla ante:

- una tabla o columna eliminada o renombrada, o con tipo, nulabilidad, valor por defecto, identidad, clave primaria o claves foráneas distintos;
- una columna nueva `NOT NULL` sin valor por defecto;
- una columna nueva con un tipo que Access no lee por ODBC.

Un cambio aditivo permitido (columna o tabla nueva, nula o con valor por defecto) también falla hasta que la referencia se actualiza, para que el cambio sea visible en el PR. El mensaje de error lo indica y remite a este documento. Para regenerar la referencia a partir de la base migrada (nunca a mano):

```sh
ACTUALIZAR_ESQUEMA_LEGACY=1 pnpm test tests/contrato-legacy.test.ts
pnpm exec biome check --write tests/fixtures
```
