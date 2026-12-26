// La oferta completa de Unmake (sistema/229): cada servicio tiene alcance, precio o «a cotizar», y sale en texto.
import { test } from "node:test";
import assert from "node:assert/strict";
const { OFERTA, SERVICIOS_OFERTA, precioServicio, servicioOferta, textoServicio, totalServicios } = await import("../src/index.ts");

test("cada servicio dice para qué sirve, qué entrega, qué necesita y cuánto cuesta", () => {
  assert.deepEqual(SERVICIOS_OFERTA.map((s) => s.id), ["estrategia", "web", "marca", "contenido", "fotos", "video", "evento", "medida"]);
  for (const s of SERVICIOS_OFERTA) {
    assert.ok(s.para.length > 20 && s.entrega.length >= 1 && s.necesita.length >= 1, s.id);
    assert.ok(s.precio === undefined ? s.cobro === "a medida" : s.precio > 0, s.id);
    assert.ok(!/Jay|Luna|Cuenca/.test(`${s.para} ${s.entrega.join(" ")}`) || s.id === "fotos", `${s.id} no nombra a las personas`);
  }
});

test("la web sigue saliendo de la oferta de siempre", () => {
  const w = servicioOferta("web")!;
  assert.equal(w.precio, OFERTA.web.precio);
  assert.equal(precioServicio(w), "USD 400 + IVA");
  assert.equal(precioServicio(servicioOferta("contenido")!), "USD 120 + IVA al mes");
  assert.equal(precioServicio(servicioOferta("medida")!), "A cotizar");
});

test("el texto de un servicio sirve para pegarlo en un mensaje", () => {
  const t = textoServicio(servicioOferta("estrategia")!);
  assert.match(t, /^Estrategia · USD 180 \+ IVA/);
  assert.match(t, /Qué recibes:/);
  assert.match(t, /Listo en 5 días hábiles.*1 ronda de cambios/);
  assert.match(t, /No incluye:\n· Publicar ni responder/);
});

test("varios servicios juntos: lo de una vez y lo mensual van separados", () => {
  assert.deepEqual(totalServicios(["estrategia", "web", "contenido"]), { total: 580, alMes: 120, aCotizar: false });
  assert.equal(totalServicios(["medida", "no-existe"]).aCotizar, true);
});
