---
name: identidad-suplantacion
description: "Trigger: identidad, sesión, login, «Ver como», «Actuar como», suplantación, adaptador provisional o Lanzadera. Mantiene la identidad detrás del puerto y las reglas de suplantación."
license: Apache-2.0
metadata:
  author: expedientes-web
  version: "1.0"
---

## Contrato de activación

Úsese al tocar autenticación, `request.identidad`, la suplantación de administradores o el adaptador de identidad.

## Reglas duras

- La aplicación solo depende del puerto `src/server/identidad/puerto.ts` (`request.identidad`, con sujeto y actor en una suplantación).
- `identidad/provisional` es un adaptador temporal; lo sustituirá uno `lanzadera`. Contrato aprobado (2026-12-17): la Lanzadera web autentica una vez con el correo corporativo y entrega correo, `id_lanzadera` y `usuario_red`; el mecanismo (OIDC, JWT o cabecera de confianza) sigue abierto, así que nada se acopla a uno concreto.
- «Ver como» / «Actuar como»: solo administradores y nunca sobre otro administrador.
- «Ver» es de solo lectura; se audita la identidad del sujeto y la del actor.
- En producción la suplantación se inicia solo desde Lanzadera.
- Las cuentas provisionales son solo para local y pruebas; no se repiten credenciales fuera del README.

## Decisiones

| Situación | Acción |
| --- | --- |
| Código que necesita la identidad | Leerla de `request.identidad`, nunca del adaptador |
| Nuevo adaptador | Implementar el puerto sin cambiar a sus consumidores |
| Identidad entre aplicaciones | Consultar con `saneamiento-coordinacion` |

## Pasos

1. Localizar el puerto y el adaptador afectados.
2. Cambiar sin importar el adaptador desde fuera de `identidad/`.
3. Cubrir con tests la suplantación y su auditoría.

## Salida

Cambio acotado al puerto o a un adaptador, con tests de suplantación y auditoría.

## Referencias

- [README.md](../../../README.md): acceso provisional y cuentas locales.
- [saneamiento-coordinacion](../saneamiento-coordinacion/SKILL.md)
