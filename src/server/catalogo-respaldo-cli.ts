import { readFile, writeFile } from "node:fs/promises";
import {
  ErrorRespaldo,
  exportarCatalogo,
  importarCatalogo,
  leerRespaldo,
} from "./catalogo-respaldo.js";
import { loadDatabaseUrl } from "./config.js";
import { createDb } from "./db.js";

// Uso: node dist/server/catalogo-respaldo-cli.js exportar|importar <fichero.json>
// Solo imprime recuentos: el fichero contiene respuestas de personas reales.
const [orden, fichero] = process.argv.slice(2);
if ((orden !== "exportar" && orden !== "importar") || !fichero) {
  console.error("Uso: catalogo-respaldo-cli (exportar|importar) <fichero.json>");
  process.exit(2);
}

const db = createDb(loadDatabaseUrl());
try {
  if (orden === "exportar") {
    const respaldo = await exportarCatalogo(db);
    await writeFile(fichero, `${JSON.stringify(respaldo, null, 2)}\n`, { mode: 0o600 });
    console.log(
      `respaldo: exportadas ${respaldo.respuestas.length} respuestas y ${respaldo.cierres.length} cierres`,
    );
  } else {
    const respaldo = leerRespaldo(await readFile(fichero, "utf8"));
    const n = await importarCatalogo(db, respaldo);
    console.log(`respaldo: importadas ${n.respuestas} respuestas y ${n.cierres} cierres`);
  }
} catch (error) {
  console.error(
    `respaldo: ${error instanceof ErrorRespaldo ? error.message : "error inesperado; no se ha escrito nada."}`,
  );
  process.exitCode = 1;
} finally {
  await db.destroy();
}
