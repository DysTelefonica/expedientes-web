---
name: despliegue-pruebas
description: "Trigger: desplegar en pruebas, comprobar versión desplegada, reiniciar datos en pruebas, actualizar entorno de pruebas, /api/healthz. Verifica el despliegue pull del entorno de pruebas y sus límites."
license: Apache-2.0
metadata:
  author: expedientes-web
  version: "1.0"
---

## Contrato de activación

Úsese cuando se pida desplegar en el entorno de pruebas, comprobar qué versión está publicada para revisión funcional o reiniciar los datos de pruebas.

## Reglas duras

- El despliegue al entorno de pruebas es **pull**: cada merge a `main` dispara `.github/workflows/image.yml`, que publica la imagen, y una tarea programada en la máquina de pruebas ejecuta `actualizar.ps1` cada 2 minutos para descargarla y recrear el contenedor si cambió.
- Nunca se escriben en el repositorio nombres de máquina, direcciones IP, URLs privadas, correos reales ni credenciales; esos datos se consultan solo en la memoria de Engram (`expedientes-web`, tema de despliegue de pruebas).
- Para comprobar si un cambio ya está vivo en pruebas, se consulta `/api/healthz` y se compara su campo `commit` con el SHA de `origin/main`; nunca se da por desplegado sin comprobarlo.
- La siembra solo corre si `expedientes.usuarios` está vacía; si cambian los datos sembrados o sus variables de entorno, hace falta reiniciar datos con `reiniciar-datos.ps1` (que respalda y restaura `catalogo_respuestas` y `catalogo_cierres`).
- Solo la persona propietaria opera directamente sobre la máquina de pruebas (descarga de scripts de `deploy/pruebas/`, reinicio de datos o revisión de Docker Desktop).

## Decisiones

| Situación | Acción |
| --- | --- |
| El PR ya está mergeado en `main` | Comprobar `image.yml` en verde y verificar `/api/healthz` tras 2–4 minutos |
| El cambio aún está en rama o PR abierto | Esperar a CI en verde y merge a `main`; no desplegar ramas sin mergear |
| Cambian la semilla o sus variables | Avisar al propietario de que ejecute `reiniciar-datos.ps1` en la máquina de pruebas |
| Cambian los scripts de `deploy/pruebas/` | Avisar al propietario de que actualice la copia local en la máquina de pruebas |
| `/api/healthz` devuelve un commit antiguo tras >4 min | Comprobar `image.yml` y avisar al propietario (la tarea solo corre con la sesión iniciada) |

## Pasos

1. Comprobar que el cambio está mergeado en `main` y que el workflow `.github/workflows/image.yml` terminó en verde para ese commit.
2. Consultar en Engram (`expedientes-web`, tema de despliegue de pruebas) la URL del entorno de pruebas.
3. Verificar `/api/healthz` y confirmar que `commit` coincide con `origin/main`.
4. Si hace falta reiniciar datos o actualizar scripts en la máquina de pruebas, indicárselo al propietario con los pasos de `deploy/pruebas/README.md`.

## Salida

Commit verificado en `/api/healthz` frente a `origin/main`, estado del workflow `image.yml` y cualquier acción manual requerida en la máquina de pruebas.

## Referencias

- [deploy/pruebas/README.md](../../../deploy/pruebas/README.md)
- [docs/estado-mvp.md](../../../docs/estado-mvp.md)
- [.github/workflows/image.yml](../../../.github/workflows/image.yml)
