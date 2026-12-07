// El Jurado de las plantillas (sistema/195): califica con el juez de siempre y guarda nota, resumen y arreglos.
import "./preparar.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import type { Browser } from "playwright";
import { EJEMPLO_JURADO, PLANTILLAS_JURADO, calificarPlantilla, leerJuradoPlantillas, urlEjemplo } from "../src/jurado-plantillas.ts";
import { FOTOS_RUBRO } from "../src/prospectos/fotos-rubro.ts";
import { plantillaRetirada } from "../src/prospectos/tipos.ts";

test("califica solo las que se reparten, cada una con fotos de su rubro", () => {
  assert.deepEqual(PLANTILLAS_JURADO, ["sonrisa", "refugio", "rocio", "pausa", "ocaso", "esmalte", "piedra", "arcilla", "bruma"], "solo las de wellness (sistema/212 y 214)");
  assert.ok(PLANTILLAS_JURADO.every((x) => !plantillaRetirada(x)));
  for (const e of Object.values(EJEMPLO_JURADO)) assert.ok(e.fotos in FOTOS_RUBRO, e.fotos);
  assert.equal(urlEjemplo("https://x.studio/", "toga"), "https://x.studio/m/ejemplo/legal/toga?fotos=legal");
});

test("guarda la nota del juez con sus arreglos", async () => {
  const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xd9]);
  const pagina = { goto: async () => {}, waitForLoadState: async () => {}, waitForTimeout: async () => {}, evaluate: async () => 2000, screenshot: async () => jpg };
  const nav = { newContext: async () => ({ route: async () => {}, newPage: async () => pagina, close: async () => {} }), close: async () => {} } as unknown as Browser;
  let imagenes = 0;
  const n = await calificarPlantilla("toga", "http://local", {
    navegador: async () => nav,
    juez: async (m) => {
      imagenes = (m as { type: string }[]).filter((x) => x.type === "image").length;
      return { texto: JSON.stringify({ nota: 7.64, resumen: "Sólida.", comprobaciones: [{ id: "oficio-x", estado: "falla", evidencia: "y" }] }) };
    },
  });
  assert.equal(imagenes, 10);
  assert.equal(n.nota, 7.6);
  assert.equal(leerJuradoPlantillas().toga?.resumen, "Sólida.");
});

test("si el navegador del servidor se cae, abre otro y sigue", async () => {
  const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xd9]);
  const pagina = { goto: async () => {}, waitForLoadState: async () => {}, waitForTimeout: async () => {}, evaluate: async () => 2000, screenshot: async () => jpg };
  let abiertos = 0;
  const navegador = async () => {
    const n = ++abiertos;
    return { newContext: async () => { if (n === 1) throw new Error("browserContext.newPage: Target page, context or browser has been closed"); return { route: async () => {}, newPage: async () => pagina, close: async () => {} }; }, close: async () => {} } as unknown as Browser;
  };
  const n = await calificarPlantilla("sonrisa", "http://local", { navegador, juez: async () => ({ texto: JSON.stringify({ nota: 8, resumen: "Bien.", comprobaciones: [] }) }) });
  assert.equal(n.nota, 8);
  assert.equal(abiertos, 3);
});

test("si se cae dos veces, lo dice claro", async () => {
  const navegador = async () => ({ newContext: async () => { throw new Error("Target page, context or browser has been closed"); }, close: async () => {} }) as unknown as Browser;
  await assert.rejects(calificarPlantilla("sonrisa", "http://local", { navegador, juez: async () => ({ texto: "{}" }) }), /se cayó dos veces/);
});
