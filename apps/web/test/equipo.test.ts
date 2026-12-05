// «Quién atiende» (sistema/204): cada rubro trae una persona de ejemplo y las 10 plantillas la muestran.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const pro = new URL("../components/muestra/pro/", import.meta.url);
const leer = (f: string) => readFileSync(new URL(f, pro), "utf8");
const ACTIVAS = ["Sonrisa", "Refugio", "Brotes", "Brasa", "Mantel", "Atelier", "Navaja", "Pulso", "Toga", "Taller"];

test("las 10 plantillas activas muestran «Quién atiende» con el bloque, no un aviso escrito a mano", () => {
  for (const p of ACTIVAS) {
    const s = leer(`${p}.tsx`);
    assert.match(s, /<Sec id="equipo" c=\{c\}><Equipo c=\{c\} k=\{k\} e=\{ex\} \/><\/Sec>/, p);
    assert.doesNotMatch(s, /t\.equipo\.(frase|detalle)/, `${p} ya no usa el aviso`);
  }
});

test("cada rubro tiene su persona de ejemplo", () => {
  const b = leer("bloques.ts");
  const grupos = [...leer("textos.ts").matchAll(/^export type Grupo = (.+);$/gm)][0]![1]!.match(/"(\w+)"/g)!.map((x) => x.slice(1, -1));
  const bloque = b.slice(b.indexOf("const EQUIPO_EJEMPLO"), b.indexOf("};", b.indexOf("const EQUIPO_EJEMPLO")));
  for (const g of grupos) assert.match(bloque, new RegExp(`\\n  ${g}: \\[\\[`), g);
  assert.ok(readdirSync(pro).includes("Equipo.tsx"));
});
