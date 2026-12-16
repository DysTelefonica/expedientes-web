import { z } from "zod";
import { esFecha } from "./expediente-dominio.js";

/*
 * Alta de un hito desde la ficha: el cuerpo del `POST /api/expedientes/:id/hitos` y los mensajes de
 * `Form_FormExpedienteHitos.cls:9-88` y `ExpedienteOperaciones.RegistrarHito` (`classes/
 * ExpedienteOperaciones.cls:1743-1836`). Los campos son los de `ExpedienteHito.cls`: Descripción,
 * FechaHito, FechaGarantiaHito e Importe; lo que el legacy llama «vacío» llega como `""`, `null` o ausente.
 */

/** La columna `descripcion` de `tbexpedienteshitos` es `varchar(255)`. */
export const MAX_DESCRIPCION_HITO = 255;

export const MENSAJES_HITOS = {
  soloPerfil: "Solo las personas tramitadoras pueden modificar los hitos del expediente.",
  /** `Form_FormExpedienteHitos.cls:23` y `ExpedienteOperaciones.cls:1785`. */
  fechaObligatoria: "La fecha del hito es obligatoria",
  /** `Form_FormExpedienteHitos.cls:36` y `ExpedienteOperaciones.cls:1781`. */
  descripcionObligatoria: "La Descripción del hito es obligatoria",
  descripcionLarga: `La descripción del hito no puede superar los ${MAX_DESCRIPCION_HITO} caracteres.`,
  finGarantiaNoValida: "La fecha de fin de garantía del hito no es válida.",
  fechaNoValida: "La fecha del hito no es válida.",
} as const;

/**
 * `IsDate` para un día `YYYY-MM-DD` que `timestamp` de PostgreSQL y el rango de fechas de Access (año
 * 100 a 9999) aceptan.
 */
export const esDiaDeHito = (valor: string): boolean =>
  esFecha(valor) && Number(valor.slice(0, 4)) >= 100;

export const hitoSchema = z.strictObject({
  descripcion: z.string().nullish(),
  fecha: z.string().nullish(),
  finGarantia: z.string().nullish(),
  importe: z.number().finite().nullish(),
});
export type CuerpoHito = z.infer<typeof hitoSchema>;
