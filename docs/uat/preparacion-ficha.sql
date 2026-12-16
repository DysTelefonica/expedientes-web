-- Preparación de dos datos sintéticos para los casos U16 y U21 (docs/uat/casos-ficha.json).
-- Solo para la base local con datos de prueba (`ALLOW_DEV_SEED=1 pnpm db:seed`); no se ejecuta nunca
-- contra datos reales. Se lanza con:
--   docker compose exec -T db psql -U expedientes -d expedientes < docs/uat/preparacion-ficha.sql

-- P1 (U16): el expediente 51 tiene el contrato terminado y se deja sin fin de garantía.
UPDATE expedientes_legacy.tbexpedientes
SET fechafingarantia = NULL
WHERE idexpediente = 51;

-- P2 (U21): un hito del expediente 84 con hora (el valor exacto de FechaHito incluye las 10:30:00).
UPDATE expedientes_legacy.tbexpedienteshitos
SET fechahito = '2025-03-13 10:30:00'
WHERE idexpediente = 84 AND fechahito = '2025-03-13';
