// El Jurado de las plantillas (sistema/195): califica con el juez de siempre y guarda nota, resumen y arreglos.
import "./preparar.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import type { Browser } from "playwright";
import { EJEMPLO_JURADO, PLANTILLAS_JURADO, calificarPlantilla, leerJuradoPlantillas, urlEjemplo } from "../src/jurado-plantillas.ts";
import { FOTOS_RUBRO } from "../src/prospectos/fotos-rubro.ts";
import { plantillaRetirada } from "../src/prospectos/tipos.ts";

test("califica solo las que se reparten, cada una con fotos de su rubro", () => {
  assert.equal(PLANTILLAS_JURADO.length, 10);
  assert.ok(PLANTILLAS_JURADO.every((x) => !plantillaRetirada(x)));
  for (const e of Object.values(EJEMPLO_JURADO)) assert.ok(e.fotos in FOTOS_RUBRO, e.fotos);
  assert.equal(urlEjemplo("https://x.studio/", "toga"), "https://x.studio/m/ejemplo/legal/toga?fotos=legal");
});

test("guarda la nota del juez con sus arreglos", async () => {
  const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xd9]);
  const pagina = { goto: async () => {}, waitForLoadState: async () => {}, waitForTimeout: async () => {}, evaluate: async () => 2000, screenshot: async () => jpg };
  const nav = { newContext: async () => ({ newPage: async () => pagina, close: async () => {} }), close: async () => {} } as unknown as Browser;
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
