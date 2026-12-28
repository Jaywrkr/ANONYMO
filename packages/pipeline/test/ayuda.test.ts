import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "anonymo-ayuda-"));
process.env.ANONYMO_PROYECTOS = dir;
delete process.env.ANTHROPIC_API_KEY;
const { AYUDAS, AYUDA_SEGURA, buscarAyuda, guiaAyuda, temasDe, responderAyuda, planTrae, vieneCon, preguntasDeAyuda, leerVisitas, mesDe, PLANES } = await import("../src/index.ts");

const primero = (q: string, guia = false) => buscarAyuda(q, guia)[0]?.tema.id;

test("cada tema de la ayuda está completo y no promete trabajo nuestro dentro del panel", () => {
  const ids = new Set<string>();
  for (const t of AYUDAS) {
    assert.ok(!ids.has(t.id), `${t.id} no se repite`); ids.add(t.id);
    assert.ok(t.titulo.length <= 48, `${t.id}: título corto`);
    assert.ok(t.pasos.length >= 1 && t.pasos.length <= 3, `${t.id}: de uno a tres pasos`);
    assert.ok(t.pasos.every((p) => p.length <= 170), `${t.id}: pasos cortos`);
    assert.ok(t.palabras.length >= 4, `${t.id}: con palabras para encontrarlo`);
    // Lo que se hace desde el panel lleva a un lugar; lo que no, ofrece escribirnos.
    assert.ok(t.nosotros ? !t.ir : true, `${t.id}: si no se hace en el panel, no tiene «Llévame ahí»`);
    assert.ok(!/Jay|Luna|Cuenca/.test(JSON.stringify(t)), `${t.id}: sin nombres propios`);
  }
  assert.ok(AYUDAS.length >= 20);
  // Con la guía no salen los temas de la web en línea, y al revés.
  assert.ok(temasDe(true).some((t) => t.id === "publicar") && !temasDe(true).some((t) => t.id === "pago"));
  assert.ok(temasDe(false).some((t) => t.id === "pago") && !temasDe(false).some((t) => t.id === "publicar"));
});

test("encuentra el tema por como lo diría un negocio, con tildes, plurales y sin ellas", () => {
  const casos: [string, string][] = [
    ["como cambio mi horario", "horario"], ["¿A qué HORAS atiendo?", "horario"],
    ["cambiar el número de whatsapp", "contacto"], ["me mudé de local", "contacto"],
    ["subir los precios", "servicios"], ["quiero cambiar la carta", "servicios"],
    ["poner otra foto", "fotos"], ["cerrado por feriado", "aviso"], ["promoción de navidad", "aviso"],
    ["cambiar colores", "color"], ["no quiero que salga una parte", "secciones"],
    ["me equivoqué", "deshacer"], ["no veo los cambios", "nosale"],
    ["como agendan citas", "modulo"], ["reservas", "modulo"], ["quiero subir de plan", "plan"],
    ["donde subo el comprobante", "pago"], ["qué pasa si no pago", "atraso"],
    ["cuánta gente entró", "visitas"], ["aparecer en google", "google"], ["quiero un .com", "dominio"],
    ["no tengo tiempo, ¿me ayudan?", "hagan"], ["quiero cancelar", "dejar"], ["perdí el enlace", "enlace"],
    ["pedir reseñas", "resenas"], ["el chat de mi web", "asistente"],
  ];
  for (const [q, id] of casos) assert.equal(primero(q), id, `«${q}» → ${id}`);
  assert.ok(buscarAyuda("cambiar mi horario")[0]!.puntos >= AYUDA_SEGURA);
  assert.deepEqual(buscarAyuda("xyz qwerty"), []);
  assert.deepEqual(buscarAyuda("a"), []);
  assert.equal(primero("cuándo sale mi web en línea", true), "publicar");
});

test("lo que su plan no trae se lo dice, con el plan que sí", () => {
  assert.equal(planTrae({ plan: "presencia" }, "asistente"), false);
  assert.equal(planTrae({ plan: "atencion" }, "asistente"), true);
  assert.equal(planTrae({ plan: "atencion" }, "modulo"), false);
  assert.equal(planTrae({ plan: "presencia" }, undefined), true);
  assert.match(vieneCon("modulo"), new RegExp(`plan ${PLANES.negocio.nombre}`));
  assert.match(vieneCon("asistente"), /plan Atención/);
});

test("sin IA responde con el tema más cercano, reconoce lo que no sabe y anota lo que preguntan", async () => {
  const e = { plan: "presencia", activa: true, negocio: "Vega", asistente: { activo: false, preguntas: [] }, paginas: {}, historia: [], base: 0, creado: "", actualizado: "" } as never;
  const dia = new Date("2027-02-03T15:00:00Z");
  assert.deepEqual(await responderAyuda("web-ayuda", e, "cómo cambio el horario de atención", dia), { tema: "horario", ia: false });
  // Una sola palabra floja: igual propone el tema más cercano.
  assert.deepEqual(await responderAyuda("web-ayuda", e, "lo del color", dia), { tema: "color", ia: false });
  assert.deepEqual(await responderAyuda("web-ayuda", e, "tienen facturación electrónica del SRI", dia), { ia: false, sin: true });
  assert.deepEqual(await responderAyuda("web-ayuda", e, "ok", dia), { ia: false, sin: true });
  const m = await leerVisitas("web-ayuda", mesDe(dia));
  assert.equal(m.ayuda?.ia, 0);
  assert.deepEqual(m.ayuda?.preguntas.map((p) => p.tema), ["horario", "color", undefined]);
  // Un teléfono que escriba no queda guardado.
  await responderAyuda("web-ayuda", e, "llámenme al 099 123 4567 por favor", dia);
  const p = preguntasDeAyuda(await leerVisitas("web-ayuda", mesDe(dia)));
  assert.ok(!p.some((x) => /099/.test(x.q)));
  assert.equal(p.find((x) => x.tema === "horario")?.titulo, "Cambiar mi horario");
});

test("la guía que lee la IA trae todos los temas con su id", () => {
  const g = guiaAyuda();
  for (const t of temasDe(false)) assert.ok(g.includes(`[${t.id}]`), t.id);
  assert.ok(!g.includes("[publicar]") && guiaAyuda(true).includes("[publicar]"));
});
