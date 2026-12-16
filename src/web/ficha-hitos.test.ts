import { describe, expect, it } from "vitest";
import { cuerpoHito, HITO_VACIO, hitosConFecha } from "./ficha-hitos";

describe("cuerpoHito", () => {
  it("convierte el importe escrito a mano y deja el resto tal cual", () => {
    expect(
      cuerpoHito({
        descripcion: "Entrega",
        fecha: "2026-05-04",
        finGarantia: "2028-05-04",
        importe: "1.234,50",
      }),
    ).toEqual({
      cuerpo: {
        descripcion: "Entrega",
        fecha: "2026-05-04",
        finGarantia: "2028-05-04",
        importe: 1234.5,
      },
    });
  });

  it("un importe vacío es «sin importe»; las reglas obligatorias las decide el servidor", () => {
    expect(cuerpoHito(HITO_VACIO)).toEqual({
      cuerpo: { descripcion: "", fecha: "", finGarantia: "", importe: null },
    });
  });

  it("un importe que no es un número no se envía", () => {
    expect(cuerpoHito({ ...HITO_VACIO, importe: "mucho" })).toEqual({
      error: "El importe no es un número válido.",
    });
  });
});

describe("hitosConFecha", () => {
  it("cuenta los hitos de la misma fecha", () => {
    const hitos = [{ fecha: "2026-01-01" }, { fecha: "2026-01-01" }, { fecha: null }];
    expect(hitosConFecha(hitos, "2026-01-01")).toBe(2);
    expect(hitosConFecha(hitos, "2026-02-02")).toBe(0);
  });
});
