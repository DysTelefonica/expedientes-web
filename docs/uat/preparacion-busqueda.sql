-- Preparación de datos sintéticos para el buscador de expedientes (docs/uat/casos-busqueda.json).
-- Solo para la base local con datos de prueba (`ALLOW_DEV_SEED=1 pnpm db:seed`); no se ejecuta nunca
-- contra datos reales. Se lanza con:
--   docker compose exec -T db psql -U expedientes -d expedientes < docs/uat/preparacion-busqueda.sql

-- P1 (BU08): un expediente individual (134, EXP-2024-0134, DEFENSA, Post-AGEDO «Sí») enlazado a E2E
-- para que el filtro «Enlazado a E2E» tenga resultados tanto en «Sí» como en «No» al abrir la búsqueda.
INSERT INTO expedientes_legacy.tbe2eenlaces
  (idexpediente, ordinale2e, fechaalta, idusuarioalta)
SELECT 134, 1134, TIMESTAMP '2026-12-16 09:00:00', 900003
WHERE NOT EXISTS (
  SELECT 1 FROM expedientes_legacy.tbe2eenlaces
  WHERE idexpediente = 134 AND fechabaja IS NULL
);

-- P2 (BD07, BD08): con la carpeta de entrada de E2E configurada, Enlazar construye el JSON de la familia,
-- que lee los responsables de la Lanzadera (`lanzadera_legacy.tbusuariosaplicaciones`, que la réplica no
-- trae). Se crea vacía: los responsables salen a `null`, igual que sin persona asignada.
CREATE SCHEMA IF NOT EXISTS lanzadera_legacy;
CREATE TABLE IF NOT EXISTS lanzadera_legacy.tbusuariosaplicaciones (
  id integer PRIMARY KEY,
  correousuario varchar(255),
  nombre varchar(255)
);
