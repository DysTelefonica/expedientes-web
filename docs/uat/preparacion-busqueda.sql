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
