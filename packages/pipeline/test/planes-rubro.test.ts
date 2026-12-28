// Los planes, dichos para cada rubro (sistema/253).
import { test } from "node:test";
import assert from "node:assert/strict";
import { SECTORES } from "../src/prospectos/tipos.ts";
import { ORDEN_PLANES, PLANES } from "../src/oferta.ts";
import { formaRecomendada } from "../src/prospectos/modulos.ts";
import { negocioDe, planesDeRubro, textoPlanes } from "../src/prospectos/planes-rubro.ts";

test("cada uno de los rubros tiene sus cuatro planes, con su frase propia", () => {
  for (const s of SECTORES) {
    const ps = planesDeRubro(s.rubro);
    assert.deepEqual(ps.map((p) => p.id), ORDEN_PLANES, s.rubro);
    for (const p of ps) {
      assert.ok(p.paraTi.length > 20 && p.paraTi.length < 140, `${s.rubro} ${p.id}: ${p.paraTi.length}`);
      assert.ok(p.incluye.includes(p.paraTi), `${s.rubro} ${p.id}: la frase va en la lista`);
      assert.equal(p.disponible, PLANES[p.id].disponible);
      assert.ok(!/Los módulos de tu negocio/.test(p.incluye.join(" ")), "sin la línea genérica de módulos");
    }
    assert.ok(negocioDe(s.rubro).length > 5);
  }
});

test("el plan Negocio nombra el módulo que le corresponde al rubro", () => {
  const pide: Record<string, RegExp> = { estadia: /noches/i, mesa: /mesa/i, clase: /clase/i, catalogo: /pedido/i, cotizador: /cotizador|presupuesto/i, turnos: /cita|turno|sesi|visita|reuni/i };
  for (const s of SECTORES) {
    const negocio = planesDeRubro(s.rubro).find((p) => p.id === "negocio")!;
    assert.match(negocio.paraTi, pide[formaRecomendada(s.rubro)]!, `${s.rubro} (${formaRecomendada(s.rubro)}): ${negocio.paraTi}`);
  }
});

test("los precios van con IVA y no cambian por rubro", () => {
  assert.deepEqual(planesDeRubro("restaurante").map((p) => p.precio), ["23,00", "34,50", "57,50", "97,75"]);
  assert.deepEqual(planesDeRubro("un rubro que no existe").map((p) => p.precio), ["23,00", "34,50", "57,50", "97,75"]);
});

test("un rubro desconocido recibe los planes generales", () => {
  assert.equal(negocioDe("astronauta"), "tu negocio");
  assert.match(planesDeRubro("astronauta")[2]!.paraTi, /turnos, catálogo con pedido o cotizador/);
});

test("el texto para enviar trae los planes que se venden y avisa del que viene, sin nombres propios", () => {
  const t = textoPlanes("restaurante", "Restaurante");
  assert.match(t, /Planes de la web para restaurante/);
  assert.match(t, /Negocio · USD 57,50 al mes, con IVA\nReserva de mesa/);
  assert.match(t, /Pronto: Tienda\./);
  assert.ok(!/Jay|Luna|Cuenca/.test(SECTORES.map((s) => textoPlanes(s.rubro, s.nombre)).join("\n")));
});
