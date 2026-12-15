# Estado del MVP

Qué existe en Expedientes web, y por qué, para quien llegue nuevo. El MVP es de **solo lectura** sobre una réplica sintética del backend legacy; la web solo escribe en el esquema `expedientes` (véase [contrato-postgresql.md](contrato-postgresql.md)). Las rutas y las normas de trabajo están en [README.md](../README.md) y [AGENTS.md](../AGENTS.md); el trabajo pendiente, en los issues de GitHub.

## Pantallas

- **Panel** (`/`): las seis listas de «Mis tareas» del legacy y los hitos, fines de contrato y garantías de los próximos 30 días. Son globales, no por persona, porque el legacy no filtra por usuario.
- **Bandeja** (`/bandeja`): lista paginada con orden, búsqueda y filtros en el servidor; todo el estado va en la dirección, de modo que las tarjetas del panel enlazan a ella.
- **Ficha** (`/expedientes/:id`): el expediente en solo lectura con las pestañas General, Fechas, Entidades, Suministradores, Hitos y Modificados. La pestaña Suministradores muestra el árbol de empresas del expediente (órgano de contratación, contratistas principales con su UTE, participaciones de Telefónica y suministradores anidados). La API ya permite a las personas tramitadoras colocar, mover y quitar empresas con la semántica del legacy (`POST`, `PATCH` y `DELETE` en `/api/expedientes/:id/suministradores`); la pestaña ofrece esa edición a quien tramita (no en «Ver como»): «Añadir empresa» con buscador, «Mover» y «Quitar» con confirmación, por posiciones con su rol y también con el teclado. Cada una, una vez confirmada, registra el último cambio como `RegistrarUltimoCambio` del legacy: una fila por persona en `TbUltimoCambio` y, en `TbExpedientes`, la creación si aún no consta o, si no, el último cambio, con la hora local de Madrid y el id de la Lanzadera del sujeto (en «Actuar como», el sujeto); sin ese id no se registra y queda un aviso en el log. Fuera de esta versión: arrastrar y soltar y «Deshacer» del diseño, y «Nuevo suministrador» (alta en el catálogo).
- **Pendiente de la convivencia:** al cambiar las empresas de un expediente, el legacy además actualiza `TbNoConformidades.JuridicaExp` (de la aplicación No Conformidades) y avisa a E2E (`NotificarCambioE2E`, pendiente de la fase de E2E). El MVP no lo replica; son certificaciones aparte, de la convivencia, y no bloquean.
- **Búsqueda** (`/expedientes`): los criterios del legacy arriba (plegables a una línea) y debajo tres columnas, AM e individuales | Lotes | Basados, con separadores arrastrables o con flechas, más la franja «Elemento seleccionado» (ruta AM › Lote › Basado). La sincronía entre listas, los títulos, los contadores y las columnas son los de `FormExpedientesGestion` y viven como funciones puras en `src/web/busqueda-listas.ts` (estado de las tres listas que cada pulsación reemplaza en parte, como en el legacy); los hijos de un AM o de un lote se leen sin filtrar por los criterios (`GET /api/busqueda/hijos`). Al pulsar un lote cuyo AM no es el pulsado, la lista de AM se estrecha a su AM padre: el legacy lo intenta comparando con la columna Tipo en lugar de con el id (`Form_FormExpedientesGestion.cls:3024`), así que allí estrecha siempre; la web lo hace solo cuando corresponde. Bajo cada lista, la barra de acciones del legacy: Detalle y Excel operativos para cualquier perfil; Alta, Alta Deriv., Cambiar Tipo, Enlazar a E2E y Eliminar solo las ven las personas tramitadoras (no en «Ver como»), deshabilitadas con «Próximamente» hasta que cada una se implemente en su tarea (`src/web/busqueda-acciones.ts`). El criterio E2E del legacy queda fuera: la réplica ya tiene `TbE2EEnlaces` (migración 0007), pero la búsqueda aún no lo filtra. Se abre con los valores por defecto del legacy, Ámbito = DEFENSA y Post-AGEDO = Sólo, que pone el cliente y no el servidor (`src/web/busqueda-criterios.ts`).
- **Entidades** (`/entidades/:clave`): los diez catálogos del gestor de entidades del legacy (`Form0BDGestorEntidades`), en solo lectura, con el filtro «contiene» sobre el nombre (y el CIF en Empresas). Como en el legacy (`EsAdministrador`), solo para quien tiene el permiso de tramitador.
- **Catálogo de funciones** (`/catalogo`) y sus **resultados** (`/catalogo/resultados`): cada persona decide qué funciones del legacy se quedan, se deprecan o no sabe; guarda cada respuesta al momento y puede marcar «He terminado». Las personas administradoras ven recuentos, comentarios y progreso. El cuestionario sale de `src/server/catalogo/expedientes.json`.
- **Personas** (`/admin/personas`): solo para administradores; «Ver como» (solo lectura) y «Actuar como» (con motivo y confirmación), ambos auditados.
- **Exportaciones a Excel**: la bandeja (`GET /api/expedientes/exportar.xlsx`), la búsqueda (`GET /api/busqueda/exportar`, con `ids` opcional para exportar solo las filas de una lista) y los resultados del catálogo (`GET /api/catalogo/resultados.xlsx`).

El menú lateral es el principal del legacy (véase «Hallazgos del legacy»); lo que escribe o abre otro formulario aparece como «Próximamente».

## Datos

- La semilla (`src/server/seed-datos.ts`, determinista y con fecha de referencia fija) es **sintética**: no hay datos reales en el repositorio. Crea 10 AM, de los cuales los seis primeros tienen lotes; los basados cuelgan de un AM o de uno de sus lotes. Genera además las personas responsables y 2 administradores, con correos `@ejemplo.test`.
- Las tablas de `expedientes_legacy` conservan la forma legacy (migración `0002_expedientes_legacy.ts`) y los ids legacy; tras cargarlos, `ajustarIdentidades` realinea las secuencias. La web añade lo suyo en `expedientes` con migraciones aditivas.
- Un test (`tests/contrato-legacy.test.ts`) impide los cambios no aditivos en `expedientes_legacy`.

## Identidad

- La aplicación solo depende del puerto `src/server/identidad/puerto.ts`. El acceso actual es **provisional** (`identidad/provisional`: lista cerrada de usuarios sembrados, Argon2id, bloqueo tras 5 fallos) y se sustituirá por la identidad de la Lanzadera; por eso nada fuera del adaptador lo conoce.
- Atributos del sujeto en el puerto, para mapear la persona al legacy: `idLanzadera` (`TbUsuariosAplicaciones.ID`) y `usuarioRed` (`TbUsuariosAplicaciones.UsuarioRed`, la clave con la que el legacy identifica a la persona en sus tablas de configuración como `TbConfMostrarEstado`); con una suplantación son los del sujeto. El adaptador provisional los lee de `expedientes.usuarios.id_lanzadera` y `usuario_red` (migración `0009_mapeo_lanzadera.ts`, aditiva y con índices únicos; `usuario_red` sin distinguir mayúsculas), que rellena la semilla con valores sintéticos y estables: `id_lanzadera` = 900001 + posición en la lista de usuarios (rango reservado, sin choque con ids reales) y `usuario_red` = parte local del correo de ejemplo (`carla.cervera`); nunca usuarios de red reales. La migración rellena las filas ya existentes: `id_lanzadera` = `900000 + orden por id` y `usuario_red` = parte local del correo solo si es de `@ejemplo.test`; con otro correo (las cuentas de demostración del entorno de pruebas pueden llevar uno real) pone uno sintético `usuario.web.<n>`, para no guardar nunca un usuario de red real. La semilla reasigna el mapeo de las filas que siembra (liberando antes el que tuvieran) y no falla aunque existan en otro orden. El adaptador de la Lanzadera los leerá de `TbUsuariosAplicaciones`. Sin `usuarioRed` no se puede guardar «Mostrar estado» (409).
- Permisos de producto: como en el legacy, hay dos, **Tramitador** (el `EsAdministrador` de la aplicación Expedientes: control total del producto) y **Técnico** (solo lectura). Los perfiles guardados no cambian; `src/shared/perfil.ts` los traduce (`permisoDe`, `esTramitador`): Tramitación y Responsable son Tramitador, y Consulta es Técnico. El administrador de plataforma (`es_admin`) es otra cosa: solo «Ver como» / «Actuar como», la gestión de personas y los resultados del catálogo de funciones.
- Suplantación: solo administradores, nunca sobre otro administrador ni sobre la propia cuenta; «ver» es solo lectura; «actuar» exige motivo y la cabecera `X-Confirmar-Actuar`; se audita con la identidad del sujeto y la del actor. En producción se iniciará solo desde la Lanzadera.

## Despliegue

Detalle completo en `deploy/pruebas/README.md`.

- Es **pull**: cada merge a `main` publica la imagen, y una tarea programada de Windows («Expedientes web - Actualizar pruebas») ejecuta `actualizar.ps1` cada 2 minutos en la máquina de pruebas. No hay puerto de entrada ni secretos en GitHub.
- La tarea solo corre con la sesión del usuario iniciada, porque Docker Desktop vive en ella.
- La siembra solo se ejecuta cuando `expedientes.usuarios` está vacía (primera instalación o tras reiniciar los datos), con `SEED_PASSWORD` y `SEED_ADMIN_PASSWORD` del fichero de entorno; la tarea no resiembra una base con usuarios.
- «Reiniciar los datos»: `.\reiniciar-datos.ps1`. Los datos son sintéticos salvo las respuestas del catálogo de funciones (`catalogo_respuestas` y `catalogo_cierres`), que son reales: el script para la app, las exporta a un JSON local (`respaldos\`), reinicia (`docker compose down -v` y `.\actualizar.ps1`) y las vuelve a importar sin pisar nunca datos más recientes. Aparte de eso no hay copias de seguridad.
- Para comprobar qué commit está desplegado: `/api/healthz` devuelve `{"status":"ok","commit":"<sha>"}`.

## Hallazgos del legacy que dieron forma a la interfaz

- El menú principal tras la pantalla de inicio (`Form0BDOpciones`) es el modelo de la barra lateral: Tareas, Búsqueda de expedientes, Alta AM/Lote/Exp, Entidades, Gestión batch E2E y Abrir como técnico.
- El gestor de entidades (`Form0BDGestorEntidades`) abre un formulario `*Gestion` por catálogo, todos con el mismo patrón: un filtro de texto (`InStr`, «contiene») y una lista; Empresas muestra además el CIF. Alta, edición y baja quedan fuera del MVP.
- Hitos, modificados, anualidades, garantías y el órgano de un expediente son datos de cada expediente (pestañas de la ficha), no secciones del menú.
- `FormExpedientesGestion` tiene 14 criterios en 3 bandas, que se aplican al cambiar, sin botón Buscar. Sus valores por defecto son Ámbito = DEFENSA y Post-AGEDO = Sólo.
- El legacy muestra AM más expedientes individuales, Lotes y Basados en tres listas que se acotan por selección; la web los muestra como un árbol sobre `idexpedientepadre`.
- El menú de técnicos ofrece Búsqueda Simplificada (`FormExpedientesGestionTecnica`: 5 criterios, una lista) y Búsqueda Completa.
- El catálogo de funciones 2026-011 conserva 143 funciones reales; las 42 que son solo de interfaz o de Access se excluyen, con su motivo en `src/server/catalogo/expedientes.json`.

## Trabajo abierto

El plan completo (todas las capacidades del legacy, su estado en la web y las fases que quedan) está en [roadmap.md](roadmap.md). Los issues de GitHub abiertos, en este orden de prioridad:

- #17 «Recoger el feedback de las tramitadoras sobre el MVP»
- #18 «Analizar los resultados del catálogo de funciones» (una tramitadora lo está respondiendo)
- #20 «Búsqueda técnica (Abrir como técnico / Búsqueda Simplificada)»
- #21 «Sustituir el acceso provisional por la identidad de la Lanzadera»
