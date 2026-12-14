import { loadDatabaseUrl } from "./config.js";
import { createDb } from "./db.js";
import { sembrarUsuarios } from "./identidad/provisional/seed-usuarios.js";
import { sembrar } from "./seed-datos.js";

// La imagen de producción incluye este script: solo corre si se pide de forma explícita.
if (process.env.ALLOW_DEV_SEED !== "1") {
  console.error(
    "seed: rechazado. Siembra expedientes sintéticos en expedientes_legacy y usuarios con contraseña conocida; solo para local y pruebas. Define ALLOW_DEV_SEED=1 para ejecutarlo.",
  );
  process.exit(1);
}

// En un host expuesto la contraseña de los usuarios sembrados no puede ser la constante pública.
const SEED_PASSWORD_MIN = 12;
const seedPassword = process.env.SEED_PASSWORD || undefined;
if (
  !seedPassword &&
  (process.env.NODE_ENV === "production" || process.env.SEED_REQUIRE_PASSWORD === "1")
) {
  console.error(
    "seed: rechazado. En producción (o con SEED_REQUIRE_PASSWORD=1) hay que definir SEED_PASSWORD para no usar la contraseña pública de desarrollo.",
  );
  process.exit(1);
}
if (seedPassword !== undefined && seedPassword.length < SEED_PASSWORD_MIN) {
  console.error(
    `seed: rechazado. SEED_PASSWORD debe tener al menos ${SEED_PASSWORD_MIN} caracteres.`,
  );
  process.exit(1);
}

const db = createDb(loadDatabaseUrl());
try {
  await sembrar(db);
  await sembrarUsuarios(db, seedPassword);
  console.log("seed: expedientes y usuarios sintéticos listos");
} finally {
  await db.destroy();
}
