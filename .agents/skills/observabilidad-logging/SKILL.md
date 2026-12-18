---
name: observabilidad-logging
description: "Trigger: logging estructurado, trazabilidad, correlation id, auditoría en logs, benchmarks de latencia, redacción de secretos o PII, nueva ruta o capacidad del servidor. Aplica el estándar ECS JSON para Elasticsearch y Kibana en cualquier parte nueva del desarrollo."
license: Apache-2.0
metadata:
  author: expedientes-web
  version: "1.0"
---

## Contrato de activación

Úsese al crear o modificar rutas Fastify, integraciones externas, trabajos en segundo plano, consultas pesadas o acciones de negocio/seguridad auditables en `src/server/`.

## Reglas duras

- Emitir siempre JSON válido de una sola línea mediante `app.observability` (`src/server/logging/`); nunca `console.log`, texto libre ni JSON multilínea.
- Mantener claves en `snake_case` y objetos anidados compatibles con ECS (`correlation.id`, `trace.id`, `span.id`, `event.category`, `event.action`, `event.outcome`, `event.duration_ms`, `user.*`, `http.*`, `dependency.*`, `resource.*`, `error.*`).
- Conservar tipos de dato estrictos en cada campo para evitar conflictos de mapping en Elasticsearch: `event.duration_ms` es siempre número finito no negativo (nunca `null` ni texto).
- Nunca registrar contraseñas, tokens, JWT, cabeceras `Authorization`/`Cookie`, claves API, correos ni payloads crudos sin filtrar; cualquier detalle adicional pasa por la capa centralizada de redacción (`redactRecord`).
- Nivel por defecto `INFO` en producción (`LOG_LEVEL`); `DEBUG` solo por activación explícita. Errores (`ERROR`/`FATAL`) salen por `stderr`; el resto por `stdout`.
- Propagar `X-Correlation-ID`, `X-Trace-ID` y `X-Span-ID` en toda llamada saliente con `app.observability.tracedFetch` o `getOutgoingTraceHeaders()`.
- En suplantaciones, registrar siempre sujeto y actor (`user.id`, `user.actor_id`, `user.impersonation_mode`), alimentados automáticamente desde `request.identidad`.

## Decisiones

| Situación | Acción |
| --- | --- |
| Nueva ruta HTTP en Fastify | El ciclo `request.start`, `request.end` y `error` es automático vía `registerObservability` |
| Acción de negocio o seguridad (login, logout, suplantación, alta, edición, borrado, exportación) | Llamar a `app.observability.audit({ action, outcome, resource: { type, id }, details })` |
| Llamada a dependencia externa, cola, caché o servicio interno | Envolver con `app.observability.measureDependency({ type, target, operation }, fn)` o `app.observability.tracedFetch(...)` |
| Bloque de cálculo, consulta o serialización pesado (benchmarks p50/p95/p99) | Envolver con `app.observability.measureBlock("dominio.operacion", fn)` |
| Consulta SQL con Kysely | El manejador `createKyselyLogHandler` registra errores (`ERROR`), consultas lentas ≥ `LOG_SLOW_QUERY_MS` (`WARN`) y trazas normales (`DEBUG`) |
| Suceso con alerta de operación (p. ej. `e2e.entrega.fallida`: una entrega a E2E que falla y se deshace) | Poner `event.code` estable (minúsculas, dígitos y `_`, segmentos con `.`, ≤ 64, sin datos de usuario): `logger.error(action, msg, err, { code })` o, con `request.log.error({ event_code: "…", … }, msg)`, que el adaptador de Fastify lo pasa a `event.code` sin copiarlo a `details` |
| Job o tarea fuera de una petición HTTP | Envolver con `runWithTraceContext(extractOrCreateTraceContext(), fn)` para generar `correlation.id` |

## Pasos

1. Confirmar que el módulo recibe la instancia Fastify (`app.observability`) o un `StructuredLogger` inyectado.
2. Registrar eventos de auditoría con `app.observability.audit(...)` en cada operación de negocio o seguridad relevante, indicando recurso (`type`, `id`) y resultado (`success` o `failure`).
3. Envolver llamadas salientes y dependencias críticas con `measureDependency` o `tracedFetch`, y bloques costosos con `measureBlock`.
4. Verificar que ningún dato sensible o PII entra en `message` ni en `details`; apoyarse en `redact.ts` y no volcar cuerpos completos de petición.
5. Añadir pruebas en `tests/` verificando JSON en una línea, propagación de `correlation.id`, redacción y tipos de campo.

## Salida

Código instrumentado con `src/server/logging/`, pruebas pasando (`pnpm test`, `pnpm check`, `pnpm typecheck`) y documentación sincronizada (`pnpm docs:check`).

## Referencias

- [src/server/logging/index.ts](../../../src/server/logging/index.ts): API pública de logging, trazabilidad y redacción.
- [docs/guia-del-codigo.md](../../../docs/guia-del-codigo.md): ubicación del módulo en el repositorio.
- [identidad-suplantacion](../identidad-suplantacion/SKILL.md): reglas de sujeto y actor en auditoría.
