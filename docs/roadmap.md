# Mapa de capacidades y hoja de ruta de Expedientes web

Este documento es el **plan de referencia** de la web: qué capacidades tiene la aplicación de Expedientes de Access, cuáles ha calcado ya la web, cuáles faltan y en qué orden se harán. La regla que lo gobierna es una sola: la web calca **todos** los casos de uso y todas las reglas de negocio del legacy; solo cambian la interfaz, la experiencia de uso y de desarrollo, y el backend (PostgreSQL). Corte de la información: 15 de diciembre de 2026, con los PR #1 a #28 integrados en `main`.

## Cómo se lee

### Estados

| Estado | Significado |
|---|---|
| Hecho | La web hace lo mismo que el legacy; las rutas llevan pruebas en `tests/`. |
| Parcial | Existe una parte (normalmente la lectura); la tabla dice qué falta. |
| Pendiente | No existe y nada ajeno al repositorio lo impide. |
| Bloqueado | No se puede hacer hasta que se resuelva algo concreto, que la propia fila nombra: la migración 0007 (en curso), la identidad de la Lanzadera (#21), tablas de otra aplicación o una decisión de SANEAMIENTO. |
| Fuera | El blueprint lo declara mecanismo legacy a retirar (capacidades 057 a 063), o el catálogo lo excluye por ser propio de Access, de navegación, de manejo de pantalla o repetido (anexo B). |

### Fuentes

- **Blueprint**: repositorio `DysTelefonica/access2web-blueprint`, rama `main`. Las rutas sin más indicación son relativas a `docs/03-aplicaciones/expedientes/`. Cada capacidad `EXP-CAP-NNN` tiene su ficha en `capabilities/CAP-NNN-*.md` (índice en `capabilities/index.md`); la tabla solo cita las fuentes adicionales. Los formularios están en `prd/formularios/`.
- **Legacy**: repositorio `DysTelefonica/Expedientes`, rama `main` (versión 2026-012 al leerlo). Las rutas son relativas a su raíz (`src/…`, `docs/…`).
- **Catálogo de funciones**: `src/server/catalogo/expedientes.json` de este repositorio (versión 2026-011): 143 funciones conservadas (`EXP-nnn`) y 42 excluidas. En el blueprint está en `docs/07-migracion/catalogo/expedientes.json`.
- **La web**: rutas en `src/server`, páginas en `src/web`, estado en [estado-mvp.md](estado-mvp.md), contrato de datos en [contrato-postgresql.md](contrato-postgresql.md).
- **†**: el blueprint no enlaza las funciones del catálogo con sus capacidades; ese cruce lo hace este documento a partir de las fichas de formulario de `prd/capacidades.md`. Las funciones marcadas con † se asignaron por inferencia y pueden discutirse.
- Los defectos que se encuentren al calcar el legacy se corrigen en la web y se anotan en `docs/defectos-legacy.md` (PR #29, aún sin integrar).

## Resumen

| Estado | Capacidades (63) | Funciones del catálogo (143) |
|---|---|---|
| Hecho | 5 | 37 |
| Parcial | 27 | 26 |
| Pendiente | 14 | 67 |
| Bloqueado | 10 | 13 |
| Fuera | 7 | 0 (las 42 excluidas van aparte) |

- Las 63 capacidades son las del ledger normativo del blueprint (`capability-ledger.md`). Las siete últimas (057 a 063) son mecanismos de Access que se sustituyen, no capacidades de negocio.
- De las 143 funciones, **37 están hechas, 26 parciales, 67 pendientes y 13 bloqueadas**. Las 143 cuelgan de alguna capacidad; ninguna quedó sin asignar, pero EXP-183 (ayuda de cada pantalla) no tiene capacidad propia en el blueprint y se asignó a EXP-CAP-063 por inferencia.

## Mapa de capacidades

Una fila por capacidad. «Funciones del catálogo» son los `EXP-nnn` que la web debe cubrir; el detalle función por función, con su estado, está en el anexo A.

| Capacidad | Funciones del catálogo | Estado | Evidencia en la web | Falta | Depende de | Fuente (además de la ficha) |
|---|---|---|---|---|---|---|
| **EXP-CAP-001** Alta transaccional | EXP-065 a 068, EXP-177 | Pendiente | Ninguna: la web no crea expedientes. | Alta de AM, Lote, individual, HPS y derivados (Alta Deriv.); una transacción para cabecera e hijos; recálculos previos (`ESTADO`, `FechaFinGarantia`, `Tipo`, `Ordinal`); último cambio y aviso E2E. | Formulario completo; migración 0007; identificadores (el legacy ya usa autonumérico, `docs/saneamiento/289-autonumerico.md` del legacy). | `prd/formularios/Form_FormExpedienteAltaTipo.md`, `Form_FormExpediente.md`; legacy `src/classes/ExpedienteOperaciones.cls` (`Registrar`). |
| **EXP-CAP-002** Edición concurrente | EXP-078, EXP-079, EXP-081, EXP-082, EXP-084 a 087, EXP-089, EXP-172 a 174 | Parcial | Lectura: `/expedientes/:id`, `GET /api/expedientes/:id` (#9). | Escritura de General, Fechas y Entidades; validación `MotivoNoOK`; transacción; política de conflictos. | Formulario completo; 0007; decisión de concurrencia (P-EXP-6). | `Form_FormExpediente.md`, `Form_FormExpedienteGeneral.md`, `Form_FormExpedienteFechas.md`; `prd/coexistencia.md` §5-7. |
| **EXP-CAP-003** Baja condicionada | EXP-130 | Pendiente | Ninguna. | Eliminar con los motivos de rechazo del legacy (derivados, DPD, gestiones de riesgo, usuarios HPS, NC) y borrado de las tablas del expediente en una transacción. | Puerto de dependencias externas (tablas de AGEDYS, Riesgos, HPS y NC, que la web no replica); decisión de SANEAMIENTO sobre su lectura; 0007. | `Form_FormExpedientesGestion.md` (`MotivoEliminarNoOK`); `prd/coexistencia.md` §5. |
| **EXP-CAP-004** Cambio de tipo | EXP-124 a 128 | Pendiente | Ninguna. | Convertir a AM, Lote, Basado o Independiente; elegibilidad; búsqueda del padre; último cambio y aviso E2E. | 0007; jerarquía. | `Form_FormExpedienteCambioTipo.md`, `Form_FormExpedientesParaCambioTipo.md`. |
| **EXP-CAP-005** Estado y garantía | EXP-091, EXP-092, EXP-176 | Parcial | La ficha y la bandeja muestran el estado guardado (`src/server/ficha.ts`, `fechas.ts`). | Recalcular `ESTADO` y `FechaFinGarantia` al guardar, como `Expediente.ESTADOCalculado`. | Formulario completo. | `Form_FormExpedienteFechas.md`. |
| **EXP-CAP-006** Jerarquía acuerdos-lotes-basados | — | Parcial | Árbol por `idexpedientepadre` en la búsqueda (#13, #14); la web impide ciclos al mover empresas. | Integridad padre-hijo al dar de alta y al cambiar de tipo. | Alta; Cambiar tipo. | `Form_FormExpedienteAltaTipo.md`. |
| **EXP-CAP-007** Ordinal funcional | EXP-080 | Parcial | La ficha muestra «N.º de lote». | Calcular el ordinal al guardar y al cambiar el padre. | Alta; Cambiar tipo. | `Form_FormExpedienteGeneral.md`. |
| **EXP-CAP-008** Hitos temporales | EXP-118, EXP-119 | Parcial | Pestaña Hitos en lectura. | Alta y baja de hitos. | Formulario completo. | `Form_FormExpedienteHitos.md`. |
| **EXP-CAP-009** Modificados e historial | EXP-120, EXP-121, EXP-123 | Parcial | Pestaña Modificados en lectura. | Alta, edición y baja; historial de cambios de campo (`TbCambios`). | Formulario completo; tabla `TbCambios` ausente. | `Form_FormExpedienteModificados.md`, `Form_FormModificado.md`. |
| **EXP-CAP-010** Anexos y referencias | EXP-115 a 117 | Pendiente | Ninguna. | Pestaña de documentación: añadir, abrir y eliminar anexos. | Tabla `TbExpedientesAnexos` ausente (712 filas en el ERD); formulario completo. | `Form_FormExpedienteDocumentacion.md`. |
| **EXP-CAP-011** Anualidades | EXP-105 | Parcial | Lectura en la pestaña Entidades. | Edición. | Formulario completo. | `Form_FormExpedienteEntidades.md`. |
| **EXP-CAP-012** Responsables | EXP-083, EXP-101 a 104, EXP-106 | Parcial | Lectura de responsables (JP y avisos). | Alta, edición y baja; invariante de responsables; usuario técnico nuevo; jefaturas. | Formulario completo; identidad (#21); tablas `TbJefaturas` y `TbExpedientesJefaturas` ausentes; `TbProyectos_Riesgos` (efecto al quitar). | `Form_FormExpedientesResponsables.md`, `Form_FormExpedienteEntidades.md`. |
| **EXP-CAP-013** Entidades y jurídicas | EXP-093, EXP-094, EXP-096, EXP-098 a 100 | Parcial | Lectura de comerciales, CPV, lugares, PECAL y RAC; las jurídicas están en la base y no se muestran. | Edición de las relaciones; jurídicas y su efecto sobre No Conformidades; alta rápida. | Formulario completo; catálogos editables; No Conformidades. | `Form_FormExpedienteEntidades.md`. |
| **EXP-CAP-014** Suministradores y UTE | EXP-107, EXP-108, EXP-111, EXP-112 | Parcial | `POST/PATCH/DELETE /api/expedientes/:id/suministradores`, pestaña Suministradores (#27, #28). | Efectos que el legacy aplica y la web no: último cambio y aviso E2E tras cada operación, `TbNoConformidades.JuridicaExp`; «Ver detalle» y «Nuevo suministrador». | 0007; No Conformidades; catálogo de empresas editable. | `Form_FormExpedienteSuministradores.md`; legacy `src/classes/ExpedienteSuministradorServicio.cls`, `docs/saneamiento/284-escrituras-otros-backends.md`. |
| **EXP-CAP-015** Comerciales | EXP-132 a 134 | Parcial | `GET /api/entidades/comerciales` (#24). | Alta, edición y baja con unicidad, «en uso» y protección del registro «N/A». | Permiso Tramitador (hecho). | `Form_FormComercial.md`, `Form_FormComercialesGestion.md`. |
| **EXP-CAP-016** CPV | EXP-135 a 137 | Parcial | `GET /api/entidades/cpv`. | Alta, edición y baja. | Ídem. | `Form_FormCPV.md`, `Form_FormCPVsGestion.md`. |
| **EXP-CAP-017** Ejércitos | EXP-138 a 140 | Parcial | `GET /api/entidades/ejercitos`. | Alta, edición y baja. | Ídem. | `Form_FormEjercito.md`, `Form_FormEjercitosGestion.md`. |
| **EXP-CAP-018** Suministradores | EXP-113, EXP-141 a 143 | Parcial | `GET /api/entidades/empresas`, `GET /api/suministradores`. | Alta, edición y baja de empresas; «Nuevo suministrador» desde la ficha. | Ídem; reglas de dependencias. | `Form_FormSuministrador.md`, `Form_FormSuministradoresGestion.md`. |
| **EXP-CAP-019** Lugares de ejecución | EXP-144 a 146 | Parcial | `GET /api/entidades/lugares`. | Alta, edición y baja. | Ídem. | `Form_FormLugarEjecucion.md`, `Form_FormLugarEjecucionGestion.md`. |
| **EXP-CAP-020** PECAL | EXP-153 a 155 | Parcial | `GET /api/entidades/pecal`. | Alta, edición y baja. | Ídem. | `Form_FormPECAL.md`, `Form_FormPECALESGestion.md`. |
| **EXP-CAP-021** RAC | EXP-156 a 158 | Parcial | `GET /api/entidades/racs`. | Alta, edición y baja. | Ídem. | `Form_FormRAC.md`, `Form_FormRACSGestion.md`. |
| **EXP-CAP-022** Grados de clasificación | EXP-159 a 161 | Parcial | `GET /api/entidades/grados`. | Alta, edición y baja. | Ídem. | `Form_FormGradoClasificacion.md`, `Form_FormGradosClasificacionGestion.md`. |
| **EXP-CAP-023** Órganos de contratación | EXP-150 a 152 | Parcial | `GET /api/entidades/organos`. | Alta, edición y baja. | Ídem. | `Form_FormOrganoContratacion.md`, `Form_FormOrganoContratacionGestion.md`. |
| **EXP-CAP-024** Oficinas de programa | EXP-147 a 149 | Parcial | `GET /api/entidades/oficinas`. | Alta, edición y baja. | Ídem. | `Form_FormOficinaPrograma.md`, `Form_FormOficinasProgramaGestion.md`. |
| **EXP-CAP-025** Bandeja paginada | EXP-077 | Hecho | `/bandeja`, `GET /api/expedientes`, `/expedientes/:id` (#8, #9). | — | — | `Form_FormExpedientesGestion.md`. |
| **EXP-CAP-026** Búsqueda avanzada | EXP-014, EXP-016 a 029, EXP-033 a 036 | Parcial | `/expedientes`, `GET /api/busqueda` (#13, #14, #26): 14 de los 15 criterios y el árbol. | Filtro E2E; tres columnas con selección (en curso); exportación por lista; columna «Cambio» (cambio pendiente de exportar a E2E). | 0007 (filtro y columna E2E). | `Form_FormExpedientesGestion.md`; legacy `docs/buscador-de-expedientes.md`, `docs/architecture/indicador-cambio-e2e.md`. |
| **EXP-CAP-027** Búsqueda técnica | EXP-042, EXP-044, EXP-045, EXP-047 | Pendiente | El permiso Técnico ya es de solo lectura. | Búsqueda Simplificada (5 criterios, una lista) y entrada «Abrir como técnico» (#20). | Ninguna técnica; puede adelantarse. | `Form_FormExpedientesGestionTecnica.md`, `Form_Form0BDOpcionesTecnicos.md`. |
| **EXP-CAP-028** Exportación Excel | EXP-049 a 053 | Parcial | `GET /api/expedientes/exportar.xlsx`, `GET /api/busqueda/exportar` (informe completo). | Consulta Simple, Informe Unificado, Excel por lista y Excel de la búsqueda simplificada. | Tres columnas; #20. | `Form_FormEleccionTipoConsulta.md`. |
| **EXP-CAP-029** Tareas calculadas | EXP-008, EXP-054 a 061, EXP-179 | Hecho | `/`, `GET /api/tareas`, `GET /api/proximos` (#7). | Informe HTML de la tarea (EXP-061). | — | `Form_FormTareas.md`. |
| **EXP-CAP-030** Autosave de generales y fechas | — | Pendiente | Ninguna. | Decidir si el guardado es explícito (como «Registrar») o automático; el blueprint lo moderniza, la regla del proyecto copia el caso de uso. | Formulario completo; decisión (véase «Huecos»). | `prd/capacidades.md` (retirada en RC1). |
| **EXP-CAP-031** Autosave de relacionados | — | Pendiente | Ninguna. | Ídem para hitos, modificados y demás secciones. | Ídem. | Ídem. |
| **EXP-CAP-032** Idempotencia y feedback | — | Parcial | Parcial en las escrituras de empresas: confirmación y mensajes en la pestaña. | Política común (doble envío, progreso, error accesible) para las demás escrituras. | Formulario completo. | `capabilities/CAP-032-*.md`. |
| **EXP-CAP-033** DTO estable | — | Pendiente | Ninguna. | Contrato de intercambio con E2E. | Acuerdo con E2E y con quien consume la cola. | `capabilities/CAP-033-*.md`; legacy `docs/architecture/e2e-batch-plus-manual-architecture.md`. |
| **EXP-CAP-034** JSON determinista | EXP-169 | Pendiente | Ninguna. | Exportador del JSON completo (EXP-169). | `TbDatosEconomicosExpedientes` ausente; DTO. | `capabilities/CAP-034-*.md`; legacy `src/modules/ExpedienteJsonExporter.bas`. |
| **EXP-CAP-035** Batch E2E | EXP-168 | Bloqueado | Ninguna. | Ejecución manual («Exportar a E2E ahora»); el batch nocturno es de otro repositorio del legacy. | 0007; consumidor de la cola. | `Form_FormE2ECola.md`; legacy `docs/architecture/e2e-queue-pipeline.md`. |
| **EXP-CAP-036** Hash versionado | — | Pendiente | Ninguna. | Calcular `HashActual` con el mismo algoritmo y canonicalización que el legacy. | DTO y JSON; 0007. | `capabilities/CAP-036-*.md`; legacy `src/modules/E2EHashService.bas`. |
| **EXP-CAP-037** Paquete E2E | — | Pendiente | Ninguna. | Generación del paquete de exportación. | JSON; destino. | `capabilities/CAP-037-*.md`. |
| **EXP-CAP-038** Trazabilidad E2E | EXP-170, EXP-178 | Bloqueado | Ninguna. | Alta en `TbE2ECola` tras cada escritura que afecta al JSON (`NotificarCambioE2E`), panel de cola. | 0007; hash. | `Form_FormE2ECola.md`; legacy `src/modules/modNotifyChangeE2E.bas`. |
| **EXP-CAP-039** Selección manual | EXP-166, EXP-167, EXP-171 | Bloqueado | Ninguna. | Gestor de enlaces: enlazar y desvincular, búsqueda, historial por episodio. | 0007 (`TbE2EEnlaces`). | `Form_FormE2EGestionEnlaces.md`; legacy `src/modules/E2EEnlacesService.bas`. |
| **EXP-CAP-040** Destino por usuario | — | Pendiente | Ninguna. | Destino de exportación por persona; sin equivalente comprobado en Access. | Decisión; `TbE2EJsonDestinationUserConfig` sin uso en RC1. | `capabilities/CAP-040-*.md`. |
| **EXP-CAP-041** Sesión E2E | — | Pendiente | Ninguna. | Sesión de exportación, reanudación y cierre; sin equivalente comprobado en Access. | Decisión; `TbE2EExportSeleccionTemp` sin uso en RC1. | `capabilities/CAP-041-*.md`. |
| **EXP-CAP-042** Ordinal E2E | — | Bloqueado | Ninguna: se lee `ordinale2e` y no se escribe. | Mantener el ordinal único y consistente al enlazar. | 0007. | `capabilities/CAP-042-*.md`; legacy `src/modules/M_E2EMigration.bas`. |
| **EXP-CAP-043** Deny-by-default | EXP-181 | Parcial | Permisos Tramitador y Técnico: 403 en las rutas de escritura y de entidades (`src/shared/perfil.ts`). | Catálogo completo de capacidades por perfil; perfil Calidad. | Lanzadera (#21). | `security-rules.md`; `capabilities/CAP-043-*.md`. |
| **EXP-CAP-044** Principal de la Lanzadera | EXP-162, EXP-164, EXP-165 | Bloqueado | Puerto `src/server/identidad/puerto.ts`; adaptador provisional. | Adaptador Lanzadera; usuarios registrados. | #21; Lanzadera. | `capabilities/CAP-044-*.md`; `docs/contrato-postgresql.md`. |
| **EXP-CAP-045** Estado de sesión | — | Hecho | Sesión en servidor y `request.identidad`, sin variables globales. | — | — | `capabilities/CAP-045-*.md`. |
| **EXP-CAP-046** Auditoría | EXP-037 | Parcial | `expedientes.auditoria` y suplantaciones con ambas identidades. | Último cambio y cambios de campo (`TbUltimoCambio`, `TbCambios`), exportaciones, integraciones, y origen (web o Access) en el mismo registro. | 0007. | `capabilities/CAP-046-*.md`; `prd/coexistencia.md` §8. |
| **EXP-CAP-047** Readiness | — | Parcial | `GET /api/healthz` con el commit desplegado. | Comprobación de base de datos y de migraciones. | — | `capabilities/CAP-047-*.md`. |
| **EXP-CAP-048** Configuración tipada | — | Hecho | `src/server/config.ts` (Zod). | — | — | `capabilities/CAP-048-*.md`. |
| **EXP-CAP-049** Caché reconstruible | EXP-074 | Parcial | Al escribir empresas se recalculan `contratistaprincipal` y las cadenas de `tbexpedientesconentidades`. | Recalcular la tabla desnormalizada en las demás escrituras y «Actualizar para informe». | Formulario completo. | `capabilities/CAP-049-*.md`; `prd/capacidades.md` (candidatas). |
| **EXP-CAP-050** Binding de backend | — | Hecho | `DATABASE_URL` por despliegue. | — | — | `capabilities/CAP-050-*.md`. |
| **EXP-CAP-051** HPS | EXP-069 a 072 | Bloqueado | Lectura del indicador «Aplica HPS». | Alta solo para HPS (EXP-069 a 072) y contrato con HPS. | Alta; HPS (`TbUsuarios_HPS`); SANEAMIENTO. | `Form_FormExpedienteAltaParaHPS.md`. |
| **EXP-CAP-052** AGEDYS | EXP-175 | Bloqueado | Lectura del indicador AGEDYS. | Reglas de responsables con AGEDYS; DPD en Eliminar; datos de AGEDYS. | Tablas de AGEDYS (otra aplicación); SANEAMIENTO. | `capabilities/CAP-052-*.md`; `integrations-automation.md`. |
| **EXP-CAP-053** Gestión de Riesgos | — | Bloqueado | Ninguna. | Actualizar `TbProyectos_Riesgos.CadenaNombreAutorizados` al quitar un responsable; comprobar gestiones de riesgo al eliminar. | Tablas de Gestión de Riesgos; SANEAMIENTO. | `capabilities/CAP-053-*.md`; legacy `docs/saneamiento/284-escrituras-otros-backends.md`. |
| **EXP-CAP-054** No Conformidades | — | Bloqueado | Ninguna (pendiente de la convivencia, `docs/estado-mvp.md`). | Escribir `TbNoConformidades.JuridicaExp` al cambiar empresas o jurídicas, y `RESPONSABLECALIDADExp`, `Nemotecnico` y `CodExp` al guardar. | Tabla de No Conformidades; SANEAMIENTO. | `capabilities/CAP-054-*.md`; legacy `docs/saneamiento/284-escrituras-otros-backends.md`. |
| **EXP-CAP-055** Correo | EXP-182 | Bloqueado | Ninguna. | Aviso a responsables y correos al administrador mediante un puerto con trazabilidad. | `TbCorreosEnviados` (Correos); SANEAMIENTO. | `capabilities/CAP-055-*.md`. |
| **EXP-CAP-056** Documentos | EXP-088 | Pendiente | Ninguna. | Enlace de SharePoint de la ficha y referencias de anexos. | Anexos; formulario completo. | `capabilities/CAP-056-*.md`. |
| **EXP-CAP-057** Retirada de Win32 de red | — | Fuera | — | — | — | Mecanismo legacy a retirar. |
| **EXP-CAP-058** Retirada de procesos Win32 | — | Fuera | — | — | — | Mecanismo legacy a retirar. |
| **EXP-CAP-059** Retirada de OLE y ActiveX | — | Fuera | Sustituido: «Añadir», «Mover» y «Quitar» con teclado en la ficha. | — | — | Mecanismo legacy a retirar. |
| **EXP-CAP-060** Retirada de globals | — | Fuera | Sustituido: estado por petición y sesión. | — | — | Mecanismo legacy a retirar. |
| **EXP-CAP-061** Retirada del selector de backend | — | Fuera | Sustituido: `DATABASE_URL`. | — | — | Mecanismo legacy a retirar. |
| **EXP-CAP-062** Retirada de popups | — | Fuera | Sustituido: diálogos y avisos de la propia página. | — | — | Mecanismo legacy a retirar. |
| **EXP-CAP-063** Retirada del menú JSON-hub | EXP-183 | Fuera | Sustituido: rutas y barra lateral (`src/web/Sidebar.tsx`). | — | — | Mecanismo legacy a retirar. |

## Roadmap

### Criterio de orden

1. Primero lo ya decidido y en curso (fase 0).
2. Después, lo que las escrituras ya hechas necesitan para no divergir del legacy (fase 1): hoy la web escribe empresas sin dejar el último cambio ni avisar a E2E, y eso rompe la convivencia con el Access.
3. Después, el formulario completo del expediente, que es la base de casi todo lo que falta (fase 2).
4. El resto se ordena por dependencia. Para el uso real no hay datos: el catálogo solo marca cuatro funciones con uso «escaso» o «sin uso» (EXP-072, EXP-160, EXP-182 y EXP-183) y los *walkthroughs* del blueprint analizan formularios, no uso. Hasta que lleguen el feedback de las tramitadoras (#17) y los resultados del catálogo (#18), las funciones de todos los usuarios van antes que las exclusivas de administración, y las que no tienen dependencias (fase 4) pueden adelantarse si esas respuestas lo piden.
5. Toda tabla nueva en `expedientes_legacy` sigue el procedimiento del contrato: consulta previa a SANEAMIENTO con el DDL, migración aditiva y actualización de `tests/fixtures/esquema-legacy.json` en el mismo PR.

### Fases

| Fase | Qué | Funciones del catálogo que cierra | Depende de | Issue |
|---|---|---|---|---|
| 0. En curso | Búsqueda en tres columnas (artboard 03); reinicio de los datos de pruebas conservando el catálogo de funciones; migración 0007 (`TbUltimoCambio`, `TbE2EEnlaces`, `TbE2ECola`) | EXP-033 a 036, EXP-051 | — | — |
| 1. Escrituras con sus efectos y E2E base | `RegistrarUltimoCambio` y `NotificarCambioE2E` en las escrituras de Empresas; Cambiar Tipo; Enlazar y Desvincular E2E con el filtro E2E; Eliminar con puerto de dependencias externas | EXP-029, EXP-037, EXP-111, EXP-124 a 128, EXP-130, EXP-167, EXP-171, EXP-178 | Fase 0 (0007) | — |
| 2. Formulario completo y altas | Alta y edición de todas las pestañas (General, Fechas, Entidades, Anexos, Hitos, Modificados); `Registrar` transaccional con validaciones; Alta AM, Lote, individual y HPS; Alta Deriv. | EXP-065 a 072, EXP-074, EXP-078 a 081, EXP-083 a 089, EXP-091 a 094, EXP-096, EXP-098, EXP-099, EXP-101 a 103, EXP-105, EXP-106, EXP-115 a 121, EXP-123, EXP-172 a 177 | Fases 0 y 1 | — |
| 3. Catálogos y empresas editables | Alta, edición y baja de los diez catálogos; alta rápida desde la ficha; «Ver detalle» y «Nuevo suministrador» | EXP-082, EXP-100, EXP-112, EXP-113, EXP-133, EXP-134, EXP-136, EXP-137, EXP-139, EXP-140, EXP-142, EXP-143, EXP-145, EXP-146, EXP-148, EXP-149, EXP-151, EXP-152, EXP-154, EXP-155, EXP-157, EXP-158, EXP-160, EXP-161 | Fase 2 (altas rápidas) | — |
| 4. Lecturas y salidas pendientes | Búsqueda técnica (Búsqueda Simplificada y «Abrir como técnico»); Consulta Simple; Informe Unificado; informe HTML de la tarea; ayuda de pantalla | EXP-042, EXP-044, EXP-045, EXP-047, EXP-049, EXP-052, EXP-053, EXP-061, EXP-183 | Ninguna (la búsqueda técnica puede adelantarse) | #20 |
| 5. Gestor E2E completo | Lista de enlaces, «Exportar a E2E ahora», «Generar JSON» y panel de cola; hash y exportador JSON | EXP-166, EXP-168 a 170 | Fases 0 y 1; acuerdo con quien consume la cola | — |
| 6. Identidad de la Lanzadera y usuarios | Adaptador `lanzadera` en el puerto de identidad; usuarios registrados; perfil Calidad | EXP-104, EXP-162, EXP-164, EXP-165, EXP-181 | Lanzadera; decisión de SANEAMIENTO | #21 |
| 7. Convivencia con otras aplicaciones | No Conformidades (`JuridicaExp` y demás campos), Gestión de Riesgos, Correos, AGEDYS y HPS | EXP-182 | SANEAMIENTO y las aplicaciones propietarias | — |
| 8. Certificación y corte | Comprobar contra datos reales que el Access lee lo que escribió la web; pruebas bidireccionales; ficha de certificación | — | Todas las anteriores | — |
| Transversal | Feedback de las tramitadoras y análisis del catálogo: decide qué funciones se deprecan y qué se adelanta | — | — | #17, #18 |

La fase 6 puede ir en paralelo a las demás, pero es condición para salir a producción. Las fases 1 a 3 y 5 no tienen issue abierta: se crean al planificar cada una, como manda AGENTS.md («Issue solo para trabajo planificado»). El issue #19 no figura entre los abiertos.

### Detalle de las fases

**Fase 0 — En curso**

- Búsqueda en tres columnas: AM, Lotes y Basados con selección encadenada, como las tres listas de `FormExpedientesGestion`; el padre de un lote se localiza por `idexpedientepadre` (defecto anotado en PR #29). Cierra EXP-033 a 035 y 036, y abre el Excel por lista (EXP-051).
- Reinicio de datos conservando el catálogo: operación de despliegue, no capacidad; no cambia el contrato.
- Migración 0007: `TbUltimoCambio` (está en el ERD) y `TbE2EEnlaces` y `TbE2ECola` (las crea `M_E2EMigration.bas`; no están en el ERD del snapshot, véase «Tablas»). Desbloquea EXP-029, EXP-037, EXP-166 a 171, EXP-178.

**Fase 1 — Escrituras con sus efectos y E2E base**

- `RegistrarUltimoCambio` y `NotificarCambioE2E` tras cada operación del árbol de empresas, como el legacy (`src/classes/ExpedienteSuministradorServicio.cls:75-77, 135-136, 217-218, 269-270`). Hoy la web escribe sin ellos.
- Cambiar Tipo (EXP-124 a 128): reglas de conversión del PRD del legacy (`docs/PRD/PRD.md` §5.1.3) y los mismos efectos.
- Enlazar y Desvincular (EXP-167, EXP-171) sobre `TbE2EEnlaces` y filtro E2E de la búsqueda (EXP-029): con `FechaBaja` nula como enlace activo; un episodio por alta y baja.
- Eliminar (EXP-130) con un **puerto de dependencias externas**: el legacy rechaza si hay derivados, DPD de AGEDYS, gestiones de riesgo, usuarios HPS o NC (`prd/formularios/Form_FormExpedientesGestion.md`). Hasta que las otras aplicaciones se lean, el puerto necesita una decisión de SANEAMIENTO: ni bloquear sin saberlo ni borrar sin comprobarlo. Según la ficha del blueprint, el legacy no borra filas de `TbE2EEnlaces` al eliminar; la web debe hacer lo mismo y no inventar la limpieza.
- Hash y cola: `NotificarCambioE2E` encola en `TbE2ECola` según el hash frente a `HashUltimaExportacion` (`src/modules/modNotifyChangeE2E.bas`); la web debe calcular el mismo hash (EXP-CAP-036). El consumidor de la cola no es de esta web (véase «Huecos»).

**Fase 2 — Formulario completo y altas**

Orden interno, por dependencia:

1. Núcleo de escritura equivalente a `ExpedienteOperaciones.Registrar`: validación `MotivoNoOK`, recálculos (`ESTADO`, `FechaFinGarantia`, `Tipo`, `Ordinal`), cabecera e hijos en una transacción, recálculo de `TbExpedientesConEntidades`, último cambio y aviso E2E (EXP-172 a 174, 176, 091, 092).
2. Pestañas General y Fechas (EXP-078 a 089).
3. Pestaña Entidades: comerciales, CPV, lugares, PECAL, RAC, responsables y anualidades (EXP-093 a 106, salvo EXP-104).
4. Pestañas Hitos, Modificados y Anexos, y el enlace de SharePoint (EXP-088, EXP-115 a 121, EXP-123); requiere crear `TbExpedientesAnexos` y `TbCambios`.
5. Altas: AM, Lote, individual y Alta Deriv. con su propuesta automática (EXP-065 a 068, EXP-177), reglas de AGEDYS (EXP-175) y «Actualizar para informe» (EXP-074).
6. Alta solo para HPS (EXP-069 a 072; EXP-072 depende de lo que decida #18).

La decisión entre guardado explícito («Registrar») y guardado automático (EXP-CAP-030 y 031) debe tomarse antes del paso 1.

**Fase 3 — Catálogos y empresas editables**

Alta, edición y baja de los diez catálogos con las reglas del legacy: unicidad por nombre, código o CIF; comprobación «en uso» antes de borrar; protección del registro «N/A» en Comerciales (`prd/coexistencia.md` §6). Después, el alta rápida desde la ficha (EXP-082, EXP-100), «Ver detalle» y «Nuevo suministrador» (EXP-112, EXP-113).

**Fase 4 — Lecturas y salidas pendientes**

Búsqueda técnica (#20), Consulta Simple, Informe Unificado, informe HTML de la tarea y ayuda de pantalla. Ninguna escribe datos.

**Fase 5 — Gestor E2E completo**

Lista de enlaces (EXP-166), exportación manual (EXP-168), JSON (EXP-169) y panel de cola (EXP-170). Requiere el DTO estable y el JSON determinista (EXP-CAP-033 y 034) y `TbDatosEconomicosExpedientes`. La arquitectura vigente del legacy es «Manual + Batch nocturno» (`docs/architecture/e2e-batch-plus-manual-architecture.md`).

**Fase 6 — Identidad de la Lanzadera (#21)**

Adaptador `lanzadera` detrás de `src/server/identidad/puerto.ts`; usuarios registrados (EXP-162, 164, 165) y alta de técnico desde responsables (EXP-104). Hay que aclarar el perfil Calidad antes de cerrar EXP-181.

**Fase 7 — Convivencia con otras aplicaciones**

| Elemento | Qué hace el legacy | Fuente |
|---|---|---|
| No Conformidades | Al cambiar las jurídicas de un expediente escribe `TbNoConformidades.JuridicaExp`; al guardar, `RESPONSABLECALIDADExp`, `Nemotecnico` y `CodExp` | `docs/saneamiento/284-escrituras-otros-backends.md` |
| Gestión de Riesgos | Al quitar un responsable actualiza `TbProyectos_Riesgos.CadenaNombreAutorizados` | Ídem |
| Correos | Encola un correo en `TbCorreosEnviados` (avisos a responsables, EXP-182) | Ídem |
| AGEDYS y HPS | Expedientes solo los lee (`TbExpedientes` y `TbExpedientesAnualidades` los lee AGEDYS; `TbExpedientes` los lee HPS Solicitudes) | `AGENTS.md`, `integrations-automation.md` |
| Consumidor de la cola E2E | Un script del servidor consulta `TbE2ECola`; no pertenece a esta web | `prd/matriz-campos/definidas-en-src.md` |

En cada caso, la escritura en tablas de otra aplicación necesita la conformidad de SANEAMIENTO y de su propietaria; la web nunca crea ni modifica esas tablas.

**Fase 8 — Certificación y corte**

Las nueve pruebas de aceptación bidireccionales de `prd/coexistencia.md` §9 (alta en la web visible en Access y viceversa, mismo rechazo de `MotivoNoOK`, conflicto explícito, borrado de catálogo en uso, efectos de `Registrar`, auditoría con actor y origen), ejecutadas contra datos reales en entorno aislado, y la ficha de certificación que lleva SANEAMIENTO.

### Issues abiertos y su fase

| Issue | Título | Fase |
|---|---|---|
| #17 | Recoger el feedback de las tramitadoras sobre el MVP | Transversal |
| #18 | Analizar los resultados del catálogo de funciones | Transversal (decide EXP-072, EXP-160, EXP-182, EXP-183 y cualquier función que se depreque) |
| #20 | Búsqueda técnica (Abrir como técnico / Búsqueda Simplificada) | Fase 4 |
| #21 | Sustituir el acceso provisional por la identidad de la Lanzadera | Fase 6 |

## Tablas

El ERD del blueprint (`ERD/schema.sql`, extraído del snapshot del 5 de agosto de 2026) tiene **49 tablas locales** y **24 vinculadas** a otros backends. `expedientes_legacy` tiene hoy **26** (migración `0002_expedientes_legacy.ts`).

**Presentes (26):** `tbcomerciales`, `tbcpv`, `tbejercitos`, `tbestados`, `tbexpedientes`, `tbexpedientesanualidades`, `tbexpedientescomerciales`, `tbexpedientesconentidades`, `tbexpedientescpvs`, `tbexpedienteshitos`, `tbexpedientesjuridicas`, `tbexpedienteslugaresejecucion`, `tbexpedientesmodificados`, `tbexpedientespecal`, `tbexpedientesracs`, `tbexpedientesresponsables`, `tbexpedientessuministradores`, `tbgradosclasificacion`, `tbjuridicas`, `tblugaresejecucion`, `tboficinasprograma`, `tborganoscontratacion`, `tbpecal`, `tbracs`, `tbresponsablesporrol`, `tbsuministradores`.

**Ausentes (23 del ERD):** «Referencias» es el número de ficheros de producción de `src` en el legacy que citan la tabla (búsqueda de texto, sin los módulos `Test_`).

| Tabla | Estado | Capacidad que la necesita | Referencias | Observación |
|---|---|---|---|---|
| `TbUltimoCambio` | 0007 (en curso) | EXP-CAP-046 (EXP-037) | 3 | Escrita por `RegistrarUltimoCambio` en cada operación |
| `TbCambios` | Ausente | EXP-CAP-009 y 046 | 1 (`constructor.bas`) | Historial de cambios de campo |
| `TbExpedientesAnexos` | Ausente | EXP-CAP-010 y 056 | 5 | 712 filas en el ERD; fase 2 |
| `TbJefaturas`, `TbExpedientesJefaturas` | Ausentes | EXP-CAP-012 | 0 y 2 | Consulta por jefatura en `constructor.bas`; su relación con el indicador JP no consta |
| `TbDatosEconomicosExpedientes` | Ausente | EXP-CAP-034 | 1 (exportador JSON) | Necesaria para el JSON de E2E |
| `TbConfMostrarEstado` | Ausente | Ninguna del catálogo | 3 | Preferencia «Mostrar estado» (EXP-030, excluida) |
| `TbExpedientesCadenaContratacion` | Ausente | EXP-CAP-014 (hipótesis) | 0 | Posible antecesora de `TbExpedientesSuministradores`; decisión de negocio |
| `TbExpedientesCodigoCompras` | Ausente | EXP-CAP-013 (hipótesis) | 0 | Decisión de negocio |
| `TbExpedientesE2E` | Ausente | EXP-CAP-036 | 0 | Sistema de hash anterior; el blueprint propone consolidarlo con `TbExpedientes.HashActual` y `HashUltimaExportacion` |
| `TbE2EExportBatch`, `TbE2EExportBatchDetalle`, `TbE2EExportSeleccionTemp`, `TbE2EJsonDestinationUserConfig` | Ausentes | EXP-CAP-035, 039, 040 y 041 | 0 | Sin referencias en RC1 (H-EXP-81 del PRD del blueprint); decisión P-EXP-12 |
| `TbExpAgedys`, `TbExpAGEDYS1` | Ausentes | EXP-CAP-052 | 1 y 0 | El único uso de `TbExpAgedys` es el módulo de saneamiento |
| `TbAuxNemotecnico`, `TbAusExpPostAGEDO`, `TbAuxEstadosMartina`, `ListaPrevia`, `TbExpedientes_antes`, `Copia de TbExpedientes`, `Copia de TbExpedientesConEntidades` | Ausentes | Ninguna | 0 | Auxiliares e históricas; disposición pendiente (P-EXP-12) |

**Tablas que usa el legacy y no están en el ERD:**

| Tabla | Estado | Capacidad | Fuente |
|---|---|---|---|
| `TbE2EEnlaces` | 0007 (en curso) | EXP-CAP-039 y 042 | `prd/matriz-campos/definidas-en-src.md`; legacy `src/modules/M_E2EMigration.bas` |
| `TbE2ECola` | 0007 (en curso) | EXP-CAP-035 y 038 | Ídem |
| `TbExpedientesDatosAGEDYS` | Sin determinar | EXP-CAP-052 | Citada en `ExpedienteAGEDYS.cls`; sin referencias de producción hoy; puede ser código muerto |
| `TbConfiguracionBackends` | No se migra | EXP-CAP-050 | Tabla local del front de Access; la web usa `DATABASE_URL` |

**Tablas de otras aplicaciones** (vinculadas; la web nunca las crea ni las modifica, véase el contrato): `TbUsuariosAplicaciones` y `TbUsuariosAplicacionesPermisos` (Lanzadera; EXP-CAP-044); `TbNoConformidades` (No Conformidades; EXP-CAP-054); `TbProyectos_Riesgos`, `TbProyectosEdiciones_Riesgos` y `TbGestionRiesgos` (Gestión de Riesgos; EXP-CAP-053); `TbUsuarios_HPS` y `TbUsuariosHistoricos_HPS` (HPS; EXP-CAP-051 y 003); `TbProyectos_AGEDYS` y otras 13 de AGEDYS (EXP-CAP-052 y 003); `TbCorreosEnviados` (Correos; EXP-CAP-055). Hoy la web lee solo `expedientes_legacy` y `expedientes`; ninguna de estas tablas existe en su base.

## Huecos y preguntas

Lo que las fuentes no resuelven. No se ha supuesto nada.

1. **Cruce función-capacidad.** El blueprint no enlaza `EXP-nnn` con `EXP-CAP-nnn`; el cruce es de este documento (marcas †). Conviene que SANEAMIENTO o la persona responsable del legacy lo confirme.
2. **Versión del legacy.** El blueprint se fijó en el commit `ec6a8c3` (RC1) y su ERD es del snapshot de agosto; el legacy está ya en la versión 2026-012 y el catálogo es de la 2026-011. No se ha contrastado todo el código entre versiones; sí se comprobaron los puntos citados con `ruta:línea`. El ERD de RC1 no se ha extraído (D-EXP-4, P-EXP-1): se desconocen claves, nulabilidad y valores por defecto de las tablas ausentes.
3. **Aviso E2E al guardar (EXP-178).** La documentación del legacy de septiembre de 2026 dice que el productor automático se retiró de `Registrar`; el código actual llama a `NotificarCambioE2E` en `ExpedienteOperaciones.cls:22, 802, 2073`, `ExpedienteSuministradorServicio.cls:77, 136, 218, 270` y `modResponsablesEdit.bas:406` (issue #267 del legacy). Se sigue el código actual; falta confirmarlo con el propietario.
4. **Consumidor de la cola E2E.** El batch nocturno pertenece a otro repositorio del legacy; no consta si el consumidor leerá la cola desde PostgreSQL ni cuándo, ni si la web debe encolar también cuando no hay enlace.
5. **Eliminar sin las otras aplicaciones.** No consta qué hacer mientras la web no pueda leer las tablas de AGEDYS, Gestión de Riesgos, HPS y No Conformidades: bloquear la baja, avisar o permitirla.
6. **Perfil Calidad.** `security-rules.md` ordena Administrador, Calidad y Técnico; la web solo tiene Tramitador y Técnico. Qué puede hacer Calidad en la web no consta (EXP-181).
7. **Usuarios registrados.** El blueprint da `Form_FormUsuariosGestion` por retirado sin relevo (`prd/capacidades.md`), pero el catálogo conserva EXP-162, 164 y 165. No consta dónde se dan de alta los usuarios nuevos ni quién es propietario de esa escritura (EXP-104).
8. **Guardado explícito o automático.** El blueprint moderniza el guardado con autoguardado (EXP-CAP-030 y 031); el legacy guarda con «Registrar» (EXP-073, excluida como «manejo de pantalla»). La regla del proyecto es copiar el caso de uso; hay que decidir si el autoguardado cuenta como cambio de experiencia de uso. Además, solo `Registrar` y el árbol de empresas son transaccionales en el legacy (`prd/coexistencia.md` §5).
9. **Informe Unificado y Consulta Simple.** El catálogo los lista (EXP-052, EXP-049) pero no consta su contenido ni sus columnas en lo leído.
10. **Columna «Cambio» de la búsqueda.** El legacy muestra en las tres listas un indicador de cambio pendiente de exportar a E2E (`docs/architecture/indicador-cambio-e2e.md`) que no figura entre las 143 funciones ni entre las 42 excluidas.
11. **Uso real.** No hay datos de uso por función. El orden de las fases 2 a 5 es provisional hasta #17 y #18.
12. **Tablas auxiliares e históricas.** Su disposición (migrar, conservar fuera o descartar) es una decisión de negocio abierta (P-EXP-12); las del ERD sin referencias en RC1 no se crean mientras no se decida.
13. **Contrato de las tablas nuevas.** `TbE2EEnlaces`, `TbE2ECola` y las demás tablas ausentes son tablas legacy nuevas en `expedientes_legacy`: el contrato exige consulta previa a SANEAMIENTO con el DDL, y no consta si la certificación D1 las incluye.
14. **Concurrencia.** El legacy no comprueba versión de fila (último que guarda gana); la política de conflictos de la web (P-EXP-6) está sin decidir y afecta a la fase 2.
15. **Errores al administrador.** El correo automático de errores (EXP-180, excluida como propia de Access) no tiene sustituto definido en la web; podría cubrirlo la auditoría o el registro del servidor (EXP-CAP-046 y 047).
16. **Ficha de certificación.** La ficha de certificación de Expedientes (`docs/07-migracion/certificacion/expedientes.md` en el blueprint) no existe en la rama leída; no se ha podido contrastar con ella el estado de la fase 8.
17. **Extender entidades a la descendencia.** Si sigue vigente y cómo se corrige su defecto (P-EXP-13 del blueprint) no consta; afecta a la fase 2.

## Anexo A. Las 143 funciones del catálogo

Estado de cada función conservada del catálogo 2026-011. «Capacidad» omite el prefijo `EXP-`.

| Función | Nombre | Área | Capacidad | Estado | Situación en la web |
|---|---|---|---|---|---|
| EXP-008 | Menú principal: aviso de tareas pendientes | Avisos del menú principal | CAP-029 | Hecho | Campana con el recuento en la barra lateral (`src/web/Sidebar.tsx`, `GET /api/tareas`). |
| EXP-014 | Búsqueda por palabra clave | Búsqueda de expedientes | CAP-026 | Hecho | Criterio `q` (`src/shared/busqueda.ts`, `GET /api/busqueda`). |
| EXP-016 | Filtro por Estado | Búsqueda de expedientes | CAP-026 | Hecho | Criterio `estado`. |
| EXP-017 | Filtro por Nº de expediente | Búsqueda de expedientes | CAP-026 | Hecho | Criterio `codigo` (Nº Exp). |
| EXP-018 | Filtro por IDExp | Búsqueda de expedientes | CAP-026 | Hecho | Criterio `idexp`. |
| EXP-019 | Filtro por Comercial | Búsqueda de expedientes | CAP-026 | Hecho | Criterio `comercial`. |
| EXP-020 | Filtro por Jefe de proyecto | Búsqueda de expedientes | CAP-026 | Hecho | Criterio `jp`. |
| EXP-021 | Filtro por RAC | Búsqueda de expedientes | CAP-026 | Hecho | Criterio `rac`. |
| EXP-022 | Filtro por Contratista | Búsqueda de expedientes | CAP-026 | Hecho | Criterio `contratista`. |
| EXP-023 | Filtro Con PECAL / Sin PECAL | Búsqueda de expedientes | CAP-026 | Hecho | Criterio `pecal` (con/sin). |
| EXP-024 | Filtro por Seguridad | Búsqueda de expedientes | CAP-026 | Hecho | Criterio `seguridad` (grado de clasificación). |
| EXP-025 | Filtro Post AGEDO | Búsqueda de expedientes | CAP-026 | Hecho | Criterio `postagedo`, con «Sólo» por defecto (#26). |
| EXP-026 | Filtro por Ámbito | Búsqueda de expedientes | CAP-026 | Hecho | Criterio `ambito`, con DEFENSA por defecto. |
| EXP-027 | Filtro por responsable de Calidad | Búsqueda de expedientes | CAP-026 | Hecho | Criterio `calidad`. |
| EXP-028 | Filtro por responsable de Seguridad | Búsqueda de expedientes | CAP-026 | Hecho | Criterio `tecnico` (T. SEG.). |
| EXP-029 | Filtro Enlazado a E2E | Búsqueda de expedientes | CAP-026 | Bloqueado | Falta `TbE2EEnlaces` (migración 0007, en curso); el legacy filtra por enlace activo, `FechaBaja` nula (`docs/buscador-de-expedientes.md` del legacy). |
| EXP-033 | Lista de Acuerdos Marco y Expedientes individuales | Búsqueda de expedientes | CAP-026 | Parcial | Árbol AM ▸ Lote ▸ Basado sobre `idexpedientepadre` (`src/web/BusquedaArbol.tsx`); las tres columnas con selección están en curso (artboard 03). |
| EXP-034 | Lista de Lotes | Búsqueda de expedientes | CAP-026 | Parcial | Ídem: lista de Lotes en el árbol; tres columnas en curso. |
| EXP-035 | Lista de Basados | Búsqueda de expedientes | CAP-026 | Parcial | Ídem: lista de Basados en el árbol; tres columnas en curso. |
| EXP-036 | Contadores de resultados (LOTES, CBS, TOT, AMS) | Búsqueda de expedientes | CAP-026 | Parcial | Se muestran recuentos (Lotes, Total) en `Busqueda.tsx`; falta comprobar que coinciden con LOTES, CBS, TOT y AMS del legacy. † |
| EXP-037 | Última modificación | Búsqueda de expedientes | CAP-046 | Bloqueado | Falta `TbUltimoCambio` (migración 0007) y que las escrituras de la web la actualicen. † |
| EXP-042 | Consulta en modo sólo lectura | Búsqueda de expedientes | CAP-027 | Parcial | El permiso Técnico ya usa la búsqueda en solo lectura; falta la entrada «Abrir como técnico» (#20). |
| EXP-044 | Búsqueda simplificada: palabra clave | Búsqueda simplificada | CAP-027 | Pendiente | Issue #20. |
| EXP-045 | Búsqueda simplificada: filtros (Estado, Nº EXP, Miembro del proyecto, Empresa) | Búsqueda simplificada | CAP-027 | Pendiente | Issue #20 (cuatro filtros: Estado, Nº EXP, Miembro del proyecto, Empresa). |
| EXP-047 | Búsqueda simplificada: lista de expedientes | Búsqueda simplificada | CAP-027 | Pendiente | Issue #20. |
| EXP-049 | Informe Excel: Consulta Simple | Informes y exportaciones a Excel | CAP-028 | Pendiente | La web solo exporta el informe completo; falta «Consulta Simple». |
| EXP-050 | Informe Excel: Consulta Completa | Informes y exportaciones a Excel | CAP-028 | Hecho | `GET /api/expedientes/exportar.xlsx` y `GET /api/busqueda/exportar`, con las columnas de `Entorno.ColCamposInformeCompleto`. |
| EXP-051 | Exportar a Excel desde cada lista | Informes y exportaciones a Excel | CAP-028 | Parcial | Excel de la bandeja y de la búsqueda; falta el de cada una de las tres listas (llega con las tres columnas). |
| EXP-052 | Informe Unificado (Excel) | Informes y exportaciones a Excel | CAP-028 | Pendiente | «Informe Unificado»: la web no lo tiene y su contenido no consta en lo leído (véase «Huecos»). |
| EXP-053 | Exportar a Excel (búsqueda simplificada) | Informes y exportaciones a Excel | CAP-028 | Pendiente | Issue #20. † |
| EXP-054 | Tareas pendientes: lista de tipos de tarea | Tareas pendientes y avisos | CAP-029 | Hecho | Seis listas de «Mis tareas» en `/` (`src/server/tareas.ts`). |
| EXP-055 | Tarea: expedientes con estado desconocido | Tareas pendientes y avisos | CAP-029 | Hecho | Lista «Estado DESCONOCIDO» (`tareas.ts`). |
| EXP-056 | Tarea: a punto de recepcionar (completo) | Tareas pendientes y avisos | CAP-029 | Hecho | Lista «a punto de recepcionar» (completo), aviso de 15 días. |
| EXP-057 | Tarea: a punto de recepcionar (hito) | Tareas pendientes y avisos | CAP-029 | Hecho | Lista «a punto de recepcionar» (hito). |
| EXP-058 | Tarea: adjudicados sin datos de contrato | Tareas pendientes y avisos | CAP-029 | Hecho | Lista «adjudicado sin datos de contrato». |
| EXP-059 | Tarea: adjudicados TSOL sin código S4H | Tareas pendientes y avisos | CAP-029 | Hecho | Lista «adjudicado TSOL sin código S4H». |
| EXP-060 | Tarea: ofertas sin decidir durante mucho tiempo | Tareas pendientes y avisos | CAP-029 | Hecho | Lista «oferta sin decidir» desde 45 días. |
| EXP-061 | Informe de la tarea (HTML) | Tareas pendientes y avisos | CAP-029 | Pendiente | Informe HTML de la tarea: no existe; hoy solo se exporta la bandeja filtrada por `tarea=<id>`. |
| EXP-065 | Alta de Acuerdo Marco | Alta de expedientes | CAP-001 | Pendiente | La web no crea expedientes; entra con el formulario completo. |
| EXP-066 | Alta de Lote (sin Acuerdo Marco) | Alta de expedientes | CAP-001 | Pendiente | Ídem. |
| EXP-067 | Alta de Expediente individual | Alta de expedientes | CAP-001 | Pendiente | Ídem. |
| EXP-068 | Alta de Lote o Contrato basado derivados | Alta de expedientes | CAP-001 | Pendiente | Alta Deriv.; entra con el alta. |
| EXP-069 | Alta de Expediente sólo para HPS | Alta de expedientes | CAP-051 | Pendiente | Alta solo para HPS; entra tras el alta general. |
| EXP-070 | Alta HPS: lugares de ejecución | Alta de expedientes | CAP-051 | Pendiente | Ídem. |
| EXP-071 | Alta HPS: contratistas y subcontratistas | Alta de expedientes | CAP-051 | Pendiente | Ídem. |
| EXP-072 | Alta HPS: botones «+» para crear nuevas empresas, lugares o clasificaciones | Alta de expedientes | CAP-051 | Pendiente | Ídem; el catálogo la marca «sin uso» (decide #18). |
| EXP-074 | Ficha: Actualizar para informe | Ficha del expediente: guardar y datos generales | CAP-049 | Pendiente | «Actualizar para informe»: recálculo de `TbExpedientesConEntidades` por expediente. † |
| EXP-077 | Ficha: abierta en sólo lectura | Ficha del expediente: guardar y datos generales | CAP-025 | Hecho | `/expedientes/:id`, `GET /api/expedientes/:id`. |
| EXP-078 | General: identificación (título, nemotécnico, códigos) | Ficha del expediente: guardar y datos generales | CAP-002 | Parcial | Lectura hecha en la pestaña General; la escritura entra con el formulario completo. |
| EXP-079 | General: Autorrellenar nemotécnico | Ficha del expediente: guardar y datos generales | CAP-002 | Pendiente | Escritura de la ficha. |
| EXP-080 | General: Nº de lote / Nº de basado | Ficha del expediente: guardar y datos generales | CAP-007 | Parcial | Se muestra «N.º de lote»; falta calcular el ordinal al guardar. |
| EXP-081 | General: clasificación y organismos | Ficha del expediente: guardar y datos generales | CAP-002 | Parcial | Lectura hecha; escritura pendiente. |
| EXP-082 | General: alta rápida de clasificación, organismo, oficina o ejército | Ficha del expediente: guardar y datos generales | CAP-002 | Pendiente | Alta rápida desde la ficha; depende de los catálogos editables (fase 3). † |
| EXP-083 | General: responsables de calidad y seguridad | Ficha del expediente: guardar y datos generales | CAP-012 | Parcial | Lectura hecha; escritura pendiente. |
| EXP-084 | General: ámbito | Ficha del expediente: guardar y datos generales | CAP-002 | Parcial | Lectura hecha; escritura pendiente. |
| EXP-085 | General: indicadores (AGEDYS, HPS, estado, listas, tarea S4H) | Ficha del expediente: guardar y datos generales | CAP-002 | Parcial | Lectura hecha de los indicadores; escritura pendiente. |
| EXP-086 | General: importes | Ficha del expediente: guardar y datos generales | CAP-002 | Parcial | Lectura hecha; escritura pendiente. |
| EXP-087 | General: objeto del contrato y observaciones | Ficha del expediente: guardar y datos generales | CAP-002 | Parcial | Lectura hecha; escritura pendiente. |
| EXP-088 | General: acceso a SharePoint | Ficha del expediente: guardar y datos generales | CAP-056 | Pendiente | La ficha no muestra `accesosharepoint` ni el botón que lo abre. |
| EXP-089 | Fechas del expediente | Ficha del expediente: fechas | CAP-002 | Parcial | Pestaña Fechas en lectura; escritura pendiente. |
| EXP-091 | Fechas: cálculo automático de fin de garantía | Ficha del expediente: fechas | CAP-005 | Pendiente | Cálculo de `FechaFinGarantia` al guardar. |
| EXP-092 | Fechas: estado calculado | Ficha del expediente: fechas | CAP-005 | Parcial | La web muestra el estado guardado; el recálculo al guardar está pendiente. |
| EXP-093 | Entidades: comerciales del expediente | Ficha del expediente: entidades y responsables | CAP-013 | Parcial | Lectura en la pestaña Entidades; escritura pendiente. |
| EXP-094 | Entidades: códigos CPV del expediente | Ficha del expediente: entidades y responsables | CAP-013 | Parcial | Ídem. |
| EXP-096 | Entidades: lugares de ejecución | Ficha del expediente: entidades y responsables | CAP-013 | Parcial | Ídem. |
| EXP-098 | Entidades: PECAL del expediente | Ficha del expediente: entidades y responsables | CAP-013 | Parcial | Ídem. |
| EXP-099 | Entidades: RAC del expediente | Ficha del expediente: entidades y responsables | CAP-013 | Parcial | Ídem. |
| EXP-100 | Entidades: alta rápida de comercial, CPV, lugar, PECAL o RAC | Ficha del expediente: entidades y responsables | CAP-013 | Pendiente | Alta rápida desde la ficha; depende de los catálogos editables (fase 3). † |
| EXP-101 | Entidades: añadir responsable al expediente | Ficha del expediente: entidades y responsables | CAP-012 | Pendiente | Lectura de responsables hecha; altas pendientes. |
| EXP-102 | Entidades: editar responsable (Prev, JP, Aviso) | Ficha del expediente: entidades y responsables | CAP-012 | Pendiente | Edición pendiente. |
| EXP-103 | Entidades: quitar responsable | Ficha del expediente: entidades y responsables | CAP-012 | Pendiente | Baja pendiente (el legacy además actualiza `TbProyectos_Riesgos` si está en Gestión de Riesgos). |
| EXP-104 | Entidades: dar de alta un usuario técnico nuevo | Ficha del expediente: entidades y responsables | CAP-012 | Pendiente | Alta de técnico nuevo; depende de la identidad (#21). † |
| EXP-105 | Entidades: anualidades y presupuesto | Ficha del expediente: entidades y responsables | CAP-011 | Parcial | Lectura de anualidades hecha; edición pendiente. |
| EXP-106 | Editor de responsable: Es Preventa, Es JP, Notificaciones | Ficha del expediente: entidades y responsables | CAP-012 | Pendiente | Edición pendiente. |
| EXP-107 | Empresas: árbol de la cadena de contratación | Ficha del expediente: empresas | CAP-014 | Hecho | Árbol de empresas en la ficha (`src/web/FichaSuministradores.tsx`). |
| EXP-108 | Empresas: lista «Nuestras Empresas» con filtro | Ficha del expediente: empresas | CAP-014 | Hecho | `GET /api/suministradores?q=&propias=1`. |
| EXP-111 | Empresas: Quitar de Expediente | Ficha del expediente: empresas | CAP-014 | Parcial | Hecho (`DELETE /api/expedientes/:id/suministradores/:rel`, #27 y #28); faltan los efectos que el legacy aplica. |
| EXP-112 | Empresas: Ver Detalle | Ficha del expediente: empresas | CAP-014 | Pendiente | «Ver detalle» de la empresa: la web no lo ofrece. |
| EXP-113 | Empresas: Nuevo Suministrador | Ficha del expediente: empresas | CAP-018 | Pendiente | «Nuevo suministrador»; fuera de la versión actual; depende de los catálogos editables. |
| EXP-115 | Anexos: añadir un documento | Ficha del expediente: anexos, hitos y modificados | CAP-010 | Pendiente | No hay pestaña de anexos; falta `TbExpedientesAnexos`. |
| EXP-116 | Anexos: abrir un documento | Ficha del expediente: anexos, hitos y modificados | CAP-010 | Pendiente | Ídem. |
| EXP-117 | Anexos: eliminar un documento | Ficha del expediente: anexos, hitos y modificados | CAP-010 | Pendiente | Ídem. |
| EXP-118 | Hitos: lista y alta | Ficha del expediente: anexos, hitos y modificados | CAP-008 | Parcial | Lista de hitos hecha; alta pendiente. |
| EXP-119 | Hitos: eliminar | Ficha del expediente: anexos, hitos y modificados | CAP-008 | Pendiente | Baja pendiente. |
| EXP-120 | Modificados: alta | Ficha del expediente: anexos, hitos y modificados | CAP-009 | Pendiente | Lista hecha; alta pendiente. |
| EXP-121 | Modificados: editar | Ficha del expediente: anexos, hitos y modificados | CAP-009 | Pendiente | Edición pendiente. |
| EXP-123 | Modificados: eliminar | Ficha del expediente: anexos, hitos y modificados | CAP-009 | Pendiente | Baja pendiente. |
| EXP-124 | Cambiar tipo: Convertir a Acuerdo Marco | Cambio de tipo y eliminación de expedientes | CAP-004 | Pendiente | Fase 1; con último cambio y aviso E2E. |
| EXP-125 | Cambiar tipo: Convertir a Lote / a Lote de Acuerdo Marco | Cambio de tipo y eliminación de expedientes | CAP-004 | Pendiente | Fase 1. |
| EXP-126 | Cambiar tipo: Convertir a Basado | Cambio de tipo y eliminación de expedientes | CAP-004 | Pendiente | Fase 1. |
| EXP-127 | Cambiar tipo: Convertir a Expediente Independiente | Cambio de tipo y eliminación de expedientes | CAP-004 | Pendiente | Fase 1. |
| EXP-128 | Cambiar tipo: buscar el expediente padre | Cambio de tipo y eliminación de expedientes | CAP-004 | Pendiente | Fase 1. |
| EXP-130 | Eliminar expediente | Cambio de tipo y eliminación de expedientes | CAP-003 | Pendiente | Fase 1; con puerto de dependencias externas. |
| EXP-132 | Comerciales: buscar y consultar | Entidades | CAP-015 | Hecho | `GET /api/entidades/comerciales`. |
| EXP-133 | Comerciales: alta y edición | Entidades | CAP-015 | Pendiente | Alta y edición de comerciales. |
| EXP-134 | Comerciales: eliminar | Entidades | CAP-015 | Pendiente | Baja con comprobación «en uso» y protección del registro «N/A». |
| EXP-135 | CPVs: buscar y consultar | Entidades | CAP-016 | Hecho | `GET /api/entidades/cpv`. |
| EXP-136 | CPVs: alta y edición | Entidades | CAP-016 | Pendiente | Alta y edición. |
| EXP-137 | CPVs: eliminar | Entidades | CAP-016 | Pendiente | Baja con comprobación «en uso». |
| EXP-138 | Ejércitos: buscar y consultar | Entidades | CAP-017 | Hecho | `GET /api/entidades/ejercitos`. |
| EXP-139 | Ejércitos: alta y edición | Entidades | CAP-017 | Pendiente | Alta y edición. |
| EXP-140 | Ejércitos: eliminar | Entidades | CAP-017 | Pendiente | Baja con comprobación «en uso». |
| EXP-141 | Empresas: buscar y consultar | Entidades | CAP-018 | Hecho | `GET /api/entidades/empresas` (nombre y CIF). |
| EXP-142 | Empresas: alta y edición | Entidades | CAP-018 | Pendiente | Alta y edición de empresas. |
| EXP-143 | Empresas: eliminar | Entidades | CAP-018 | Pendiente | Baja con comprobación de dependencias. |
| EXP-144 | Lugares de ejecución: buscar y consultar | Entidades | CAP-019 | Hecho | `GET /api/entidades/lugares`. |
| EXP-145 | Lugares de ejecución: alta y edición | Entidades | CAP-019 | Pendiente | Alta y edición. |
| EXP-146 | Lugares de ejecución: eliminar | Entidades | CAP-019 | Pendiente | Baja con comprobación «en uso». |
| EXP-147 | Oficinas de programa: buscar y consultar | Entidades | CAP-024 | Hecho | `GET /api/entidades/oficinas`. |
| EXP-148 | Oficinas de programa: alta y edición | Entidades | CAP-024 | Pendiente | Alta y edición. |
| EXP-149 | Oficinas de programa: eliminar | Entidades | CAP-024 | Pendiente | Baja con comprobación «en uso». |
| EXP-150 | Órganos de contratación: buscar y consultar | Entidades | CAP-023 | Hecho | `GET /api/entidades/organos`. |
| EXP-151 | Órganos de contratación: alta y edición | Entidades | CAP-023 | Pendiente | Alta y edición. |
| EXP-152 | Órganos de contratación: eliminar | Entidades | CAP-023 | Pendiente | Baja con comprobación «en uso». |
| EXP-153 | PECAL: buscar y consultar | Entidades | CAP-020 | Hecho | `GET /api/entidades/pecal`. |
| EXP-154 | PECAL: alta y edición | Entidades | CAP-020 | Pendiente | Alta y edición. |
| EXP-155 | PECAL: eliminar | Entidades | CAP-020 | Pendiente | Baja con comprobación «en uso». |
| EXP-156 | RAC: buscar y consultar | Entidades | CAP-021 | Hecho | `GET /api/entidades/racs`. |
| EXP-157 | RAC: alta y edición | Entidades | CAP-021 | Pendiente | Alta y edición. |
| EXP-158 | RAC: eliminar | Entidades | CAP-021 | Pendiente | Baja con comprobación «en uso». |
| EXP-159 | Grados de clasificación: buscar y consultar | Entidades | CAP-022 | Hecho | `GET /api/entidades/grados`. |
| EXP-160 | Grados de clasificación: alta y edición | Entidades | CAP-022 | Pendiente | Alta y edición; uso «escaso» según el catálogo. |
| EXP-161 | Grados de clasificación: eliminar | Entidades | CAP-022 | Pendiente | Baja con comprobación «en uso». |
| EXP-162 | Usuarios registrados: buscar y consultar | Usuarios registrados | CAP-044 | Bloqueado | Los usuarios registrados son de la Lanzadera (`TbUsuariosAplicaciones`); depende de #21. † |
| EXP-164 | Alta de usuario registrado | Usuarios registrados | CAP-044 | Bloqueado | Ídem; el blueprint no identifica relevo para `Form_FormUsuariosGestion`. † |
| EXP-165 | Alta de usuario: aviso de correo ya existente | Usuarios registrados | CAP-044 | Bloqueado | Ídem. † |
| EXP-166 | E2E: lista de enlaces y búsqueda | Integración con E2E | CAP-039 | Bloqueado | Falta `TbE2EEnlaces` (0007) y la decisión sobre el Gestor E2E. |
| EXP-167 | E2E: Desvincular | Integración con E2E | CAP-039 | Bloqueado | Ídem; con último cambio y aviso E2E. |
| EXP-168 | E2E: Exportar a E2E ahora | Integración con E2E | CAP-035 | Bloqueado | Falta `TbE2ECola` (0007), el exportador JSON y el acuerdo con quien consume la cola. |
| EXP-169 | E2E: Generar JSON | Integración con E2E | CAP-034 | Bloqueado | Falta el exportador JSON determinista y `TbDatosEconomicosExpedientes`. |
| EXP-170 | E2E: Panel de cola E2E (página HTML) | Integración con E2E | CAP-038 | Bloqueado | Falta `TbE2ECola` (0007); el legacy lo muestra como panel HTML. |
| EXP-171 | E2E: Enlazar / Desvincular un expediente desde la búsqueda | Integración con E2E | CAP-039 | Bloqueado | Falta `TbE2EEnlaces` (0007); fase 1. |
| EXP-172 | Comprobaciones al guardar: datos obligatorios y tipo | Comprobaciones y procesos automáticos | CAP-002 | Pendiente | Validación `MotivoNoOK` al guardar. |
| EXP-173 | Comprobaciones al guardar: duplicados | Comprobaciones y procesos automáticos | CAP-002 | Pendiente | Validación de duplicados al guardar. |
| EXP-174 | Comprobaciones al guardar: fechas irregulares | Comprobaciones y procesos automáticos | CAP-002 | Pendiente | Validación de fechas irregulares al guardar. |
| EXP-175 | Comprobaciones AGEDYS: responsables obligatorios y no quitar AGEDYS | Comprobaciones y procesos automáticos | CAP-052 | Pendiente | Reglas de responsables con AGEDYS; entra con el formulario completo. † |
| EXP-176 | Estado del expediente calculado automáticamente | Comprobaciones y procesos automáticos | CAP-005 | Parcial | La web muestra el estado guardado; falta el cálculo al escribir. |
| EXP-177 | Propuesta automática de nemotécnico, título y número en los derivados | Comprobaciones y procesos automáticos | CAP-001 | Pendiente | Propuesta automática en Alta Deriv.; entra con el alta. |
| EXP-178 | Sincronización automática con E2E al guardar | Comprobaciones y procesos automáticos | CAP-038 | Bloqueado | Aviso al guardar: falta `TbE2ECola` (0007) y calcular el hash como el legacy. † |
| EXP-179 | Aviso automático de tareas pendientes (contador) | Comprobaciones y procesos automáticos | CAP-029 | Hecho | Recuento de tareas en la campana (`Sidebar.tsx`). |
| EXP-181 | Perfiles de acceso: Administrador, Calidad y Técnico | Comprobaciones y procesos automáticos | CAP-043 | Parcial | Dos permisos (Tramitador y Técnico) por traducción de perfiles (`src/shared/perfil.ts`); el perfil Calidad no consta (véase «Huecos»). |
| EXP-182 | Aviso de correo a responsables (indicador «Aviso» / Notificaciones) | Comprobaciones y procesos automáticos | CAP-055 | Bloqueado | Correo a responsables: escritura en `TbCorreosEnviados`, de otra aplicación; el legacy sigue siendo escritor autorizado (decisión del propietario del legacy, `docs/saneamiento/284-escrituras-otros-backends.md`). |
| EXP-183 | Botón de ayuda de cada pantalla | Ayuda y elementos sin uso aparente | CAP-063 | Pendiente | Ayuda de cada pantalla; el blueprint no la recoge en ninguna capacidad (asignada por inferencia). † |

## Anexo B. Las 42 funciones excluidas

Se excluyen del cuestionario por ser propias de la interfaz o de Access; sus casos de uso, cuando los hay, están cubiertos por las funciones conservadas (por ejemplo, EXP-073 «Registrar» por las comprobaciones EXP-172 a 174). Las capacidades 057 a 063 las sustituyen.

| Motivo de exclusión | Funciones | Número |
|---|---|---|
| Propio de Access | EXP-001, EXP-002, EXP-009, EXP-010, EXP-013, EXP-043, EXP-180, EXP-184, EXP-185 | 9 |
| Navegación | EXP-003 a 007, EXP-011, EXP-012, EXP-038, EXP-048, EXP-062, EXP-131 | 11 |
| Manejo de pantalla | EXP-015, EXP-030 a 032, EXP-046, EXP-063, EXP-064, EXP-073, EXP-075, EXP-076, EXP-090, EXP-095, EXP-097, EXP-109, EXP-110, EXP-114, EXP-122, EXP-129 | 18 |
| Repetida | EXP-039 a 041, EXP-163 | 4 |
