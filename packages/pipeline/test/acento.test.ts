// El color de acento (sistema/216): sale solo del principal, se puede elegir, y como letra siempre se lee.
import { test } from "node:test";
import assert from "node:assert/strict";
import { acentoDe, contraste, LLAMATIVOS, NEUTRAS, paletaMuestra, variacionesDe } from "../src/prospectos/paleta.ts";
import { aplicarCambio } from "../src/prospectos/almacen-prospectos.ts";
import type { PlantillaMuestra } from "../src/prospectos/tipos.ts";

const NUEVE: PlantillaMuestra[] = ["sonrisa", "esmalte", "refugio", "ocaso", "rocio", "bruma", "piedra", "pausa", "arcilla"];

test("sin elegir, el acento es una variación del principal y distinto de él", () => {
  for (const pl of NUEVE) for (const color of [undefined, "#1B2F6B", "#C2185B", "#2E7D32"]) {
    const k = paletaMuestra(pl, "salud", color);
    const a = acentoDe(k);
    assert.match(a.vivo, /^#[0-9A-F]{6}$/, pl);
    assert.notEqual(a.vivo, k.bloque, `${pl} ${color}`);
    assert.ok(contraste(a.vivo, a.sobreVivo) >= 4.5, `${pl} ${color}: el texto sobre el acento se lee`);
    assert.ok(contraste(k.fondo, a.vivoTexto) >= 3, `${pl} ${color}: el acento como letra se lee`);
  }
});

test("el elegido manda, también uno llamativo, y como letra se ajusta para leerse", () => {
  for (const pl of NUEVE) for (const { color } of LLAMATIVOS) {
    const k = paletaMuestra(pl, "belleza", "#1B2F6B");
    const a = acentoDe(k, color);
    assert.equal(a.vivo, color);
    assert.ok(contraste(k.fondo, a.vivoTexto) >= 3, `${pl} ${color}`);
  }
});

test("las variaciones son tres, del mismo tono", () => {
  const v = variacionesDe(NEUTRAS.sonrisa);
  assert.deepEqual(v.map((x) => x.nombre), ["Más claro", "Más oscuro", "Apagado"]);
  assert.equal(new Set(v.map((x) => x.color)).size, 3);
});

test("Jay le pone un acento a la muestra y vuelve a revisión", () => {
  const p = { id: "x", nombre: "Consultorio", rubro: "psicóloga", ciudad: "Cuenca", estado: "nuevo", aprobada: { cuando: "", por: "jay" } } as never as Parameters<typeof aplicarCambio>[0];
  aplicarCambio(p, { color2: "#5cf26b" }, "jay");
  assert.equal(p.color2, "#5CF26B");
  assert.ok(p.historial?.some((h) => /acento/.test(h.que)));
  assert.throws(() => aplicarCambio(p, { color2: "verde" }, "jay"), /no es válido/);
  aplicarCambio(p, { color2: null }, "jay");
  assert.equal(p.color2, undefined);
});
