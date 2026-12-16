import type { CuerpoHito } from "../shared/hitos";
import { parseImporte } from "./ficha-edicion";

/** Los controles del alta de un hito (`Form_FormExpedienteHitos`): Descripción, Fecha, F. Fin Garantía e Importe. */
export type FormularioHito = {
  descripcion: string;
  fecha: string;
  finGarantia: string;
  importe: string;
};

export const HITO_VACIO: FormularioHito = {
  descripcion: "",
  fecha: "",
  finGarantia: "",
  importe: "",
};

/**
 * El cuerpo del `POST`, o el motivo por el que no se puede enviar. Las reglas del legacy (descripción y
 * fecha obligatorias) las comprueba el servidor y su mensaje se muestra tal cual; aquí solo se convierte
 * el importe escrito a mano.
 */
export function cuerpoHito(f: FormularioHito): { cuerpo: CuerpoHito } | { error: string } {
  const importe = parseImporte(f.importe);
  if (importe === undefined) return { error: "El importe no es un número válido." };
  return {
    cuerpo: { descripcion: f.descripcion, fecha: f.fecha, finGarantia: f.finGarantia, importe },
  };
}

/** Cuántos hitos comparten la fecha de `fecha`: la baja los borra todos (`EliminarHito` identifica por fecha). */
export const hitosConFecha = (hitos: { fecha: string | null }[], fecha: string | null): number =>
  hitos.filter((h) => h.fecha === fecha).length;
