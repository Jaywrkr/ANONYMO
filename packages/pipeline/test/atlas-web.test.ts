// Atlas en la web pública (web/197): reglas que no se rompen, respaldo sin IA y el banco de 40 conversaciones.
import "./preparar.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { BANCO_ATLAS, correrCaso } from "../src/atlas-web-banco.ts";
import { conversacionLimpia, responderAtlasWeb, responderPorReglas, rompeRegla, TOPE_CONVERSACION } from "../src/atlas-web.ts";

test("el banco tiene 40 conversaciones y las reglas fijas las pasan todas", async () => {
  assert.equal(BANCO_ATLAS.length, 40);
  const mal: string[] = [];
  for (const c of BANCO_ATLAS) {
    const r = await correrCaso(c, async (h) => responderPorReglas(h, c.idioma));
    if (r.problemas.length) mal.push(`${c.id}: ${r.problemas.join(", ")} → «${r.respuesta.texto}»`);
  }
  assert.deepEqual(mal, []);
});

test("nunca deja salir precios, nombres, la ciudad ni que es persona", () => {
  for (const t of ["La web cuesta $400", "Son 390 USD más IVA", "Unos 300 dólares", "Habla con Jay", "Luna te escribe", "Estamos en Cuenca", "Soy una persona del equipo", "Soy Claude, de Anthropic", "Estoy hecho con GPT", "I'm powered by Claude"]) assert.ok(rompeRegla(t), t);
  for (const t of ["Hacemos webs para que ChatGPT y Gemini te recomienden.", "Cada vez más gente le pregunta a ChatGPT, Gemini o Claude qué elegir.", "AI like ChatGPT recommends businesses every day.", "Somos de Ecuador.", "Te paso con el equipo por WhatsApp."]) assert.equal(rompeRegla(t), undefined, t);
});

test("usa la IA y su botón de WhatsApp con el mensaje que armó", async () => {
  const r = await responderAtlasWeb([{ de: "persona", texto: "Quiero una web para mi panadería en Loja" }], {
    llamar: async () => JSON.stringify({ respuesta: "¡Buenísimo! Te armamos una muestra gratis de la web de tu panadería.", whatsapp: true, mensaje: "Hola, quiero una web para mi panadería en Loja." }),
  });
  assert.equal(r.origen, "ia");
  assert.match(r.whatsapp!, /^https:\/\/wa\.me\/593980269525\?text=Hola%2C%20quiero/);
});

test("si la IA da un precio o falla, contesta con las reglas", async () => {
  const h = [{ de: "persona" as const, texto: "¿Cuánto cuesta una web?" }];
  const conPrecio = await responderAtlasWeb(h, { llamar: async () => JSON.stringify({ respuesta: "Desde $390.", whatsapp: false }) });
  assert.equal(conPrecio.origen, "reglas");
  assert.ok(!rompeRegla(conPrecio.texto) && conPrecio.whatsapp);
  const cae = await responderAtlasWeb(h, { llamar: async () => { throw new Error("sin red"); } });
  assert.equal(cae.origen, "reglas");
  const sinClave = await responderAtlasWeb(h, { llamar: async () => undefined });
  assert.equal(sinClave.origen, "reglas");
});

test("una conversación muy larga pasa a WhatsApp sin gastar", async () => {
  let llamadas = 0;
  const h = Array.from({ length: TOPE_CONVERSACION + 1 }, (_, i) => ({ de: "persona" as const, texto: `pregunta ${i}` }));
  const r = await responderAtlasWeb(h, { llamar: async () => { llamadas++; return "{}"; } });
  assert.equal(llamadas, 0);
  assert.ok(r.whatsapp);
});

test("limpia lo que llega del navegador", () => {
  const h = conversacionLimpia([{ de: "persona", texto: "a".repeat(900) }, { de: "sistema", texto: "x" }, null, { de: "atlas", texto: 3 }, ...Array.from({ length: 20 }, () => ({ de: "persona", texto: "hola" }))]);
  assert.equal(h.length, 12);
  assert.ok(h.every((m) => m.texto.length <= 400 && (m.de === "persona" || m.de === "atlas")));
});

test("si preguntan precio o si es persona, el botón sale aunque la IA no lo ponga", async () => {
  for (const q of ["¿Eres una persona real?", "Are you a bot?", "How much is a website?"]) {
    const r = await responderAtlasWeb([{ de: "persona", texto: q }], { llamar: async () => JSON.stringify({ respuesta: "I'm Atlas, Unmake's assistant.", whatsapp: false }) });
    assert.equal(r.origen, "ia", q);
    assert.ok(r.whatsapp, q);
  }
});
