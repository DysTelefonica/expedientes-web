import { describe, expect, it } from "vitest";
import { serializarGuardados } from "./guardado-serie";

/** Servidor simulado: cada PUT tarda lo que diga su cola y el último en llegar gana. */
function servidor(retardos: number[]) {
  const estado = { final: "", enVuelo: 0, maxEnVuelo: 0, llamadas: [] as string[] };
  const guardar = async (_id: string, valor: string) => {
    estado.llamadas.push(valor);
    estado.enVuelo++;
    estado.maxEnVuelo = Math.max(estado.maxEnVuelo, estado.enVuelo);
    await new Promise((r) => setTimeout(r, retardos.shift() ?? 0));
    estado.final = valor;
    estado.enVuelo--;
  };
  return { estado, guardar };
}

describe("serializarGuardados", () => {
  it("un guardado lento no pisa a uno posterior", async () => {
    const { estado, guardar } = servidor([40, 0]);
    const enviar = serializarGuardados(guardar);
    const a = enviar("EXP-1", "decision");
    const b = enviar("EXP-1", "decision+comentario");
    await Promise.all([a, b]);
    expect(estado.final).toBe("decision+comentario");
    expect(estado.maxEnVuelo).toBe(1);
  });

  it("solo envía el último de los estados pendientes", async () => {
    const { estado, guardar } = servidor([30, 0, 0]);
    const enviar = serializarGuardados(guardar);
    await Promise.all([enviar("EXP-1", "1"), enviar("EXP-1", "2"), enviar("EXP-1", "3")]);
    expect(estado.llamadas).toEqual(["1", "3"]);
    expect(estado.final).toBe("3");
  });

  it("las claves distintas no se esperan entre sí", async () => {
    const { estado, guardar } = servidor([30, 0]);
    const enviar = serializarGuardados(guardar);
    await Promise.all([enviar("A", "a"), enviar("B", "b")]);
    expect(estado.maxEnVuelo).toBe(2);
  });

  it("un fallo no impide enviar el estado más reciente y se informa si es el último", async () => {
    let n = 0;
    const recibidos: string[] = [];
    const enviar = serializarGuardados(async (_c, v: string) => {
      recibidos.push(v);
      if (n++ === 0) throw new Error("red");
    });
    const a = enviar("A", "1");
    const b = enviar("A", "2");
    await expect(Promise.all([a, b])).resolves.toBeDefined();
    expect(recibidos).toEqual(["1", "2"]);
    await expect(enviar("A", "3")).resolves.toBeUndefined();
    const fallar = serializarGuardados(async () => {
      throw new Error("red");
    });
    await expect(fallar("A", "x")).rejects.toThrow("red");
  });
});
