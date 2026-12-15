import { z } from "zod";

/** `GET`/`PUT /api/preferencias/mostrar-estado`: la preferencia de la persona (`TbConfMostrarEstado`). */
export const mostrarEstadoSchema = z.object({ mostrarEstado: z.boolean() });

export type MostrarEstado = z.infer<typeof mostrarEstadoSchema>;
