import type { Me } from "../shared/auth";

/** «Ver como» es solo lectura: ahí «Mostrar estado» cambia la vista, pero no se guarda en la preferencia de la persona. */
export const seGuarda = (me: Pick<Me, "suplantacion">): boolean => me.suplantacion?.modo !== "ver";

/**
 * Lo que se muestra: la elección hecha en esta pantalla; mientras no haya, la preferencia guardada;
 * y mientras ésta carga o si falla la lectura, el valor por defecto del legacy («Sí»).
 */
export const valorMostrado = (local: boolean | null, guardado: boolean | undefined): boolean =>
  local ?? guardado ?? true;
