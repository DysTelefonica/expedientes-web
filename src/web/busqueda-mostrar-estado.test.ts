import { describe, expect, it } from "vitest";
import { seGuarda, valorMostrado } from "./busqueda-mostrar-estado";

const suplantacion = (modo: "ver" | "actuar") =>
  ({ suplantacion: { modo } }) as Parameters<typeof seGuarda>[0];

describe("«Mostrar estado» de la búsqueda", () => {
  it("el valor por defecto es Sí hasta que llega la preferencia guardada", () => {
    expect(valorMostrado(null, undefined)).toBe(true);
    expect(valorMostrado(null, false)).toBe(false);
    expect(valorMostrado(null, true)).toBe(true);
  });

  it("la elección hecha en pantalla manda sobre la guardada", () => {
    expect(valorMostrado(false, true)).toBe(false);
    expect(valorMostrado(true, false)).toBe(true);
  });

  it("solo «Ver como» no guarda", () => {
    expect(seGuarda({ suplantacion: null })).toBe(true);
    expect(seGuarda(suplantacion("actuar"))).toBe(true);
    expect(seGuarda(suplantacion("ver"))).toBe(false);
  });
});
