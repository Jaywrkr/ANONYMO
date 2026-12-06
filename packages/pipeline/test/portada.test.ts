// La portada viva (sistema/149): si está abierto ahora en Cuenca, y la medición de la portada en la muestra.
import { test } from "node:test";
import assert from "node:assert/strict";
import { anotarRecorrido, anotarVista, estadoAhora, franjas, negocioDePrueba, resultadosPortada, VERSION_PORTADA, type Prospecto } from "../src/index.ts";

// Cuenca está en UTC-5: 2026-12-01 es martes; 15:00 UTC son las 10:00 en Cuenca.
const en = (iso: string) => new Date(iso);
const HORARIO: [string, string][] = [["Lunes a viernes", "9:00 – 13:00 y 15:00 – 19:00"], ["Sábado", "9:00 – 13:00"]];

test("las franjas de un horario, con mediodía partido, a. m. y p. m. y 24 horas", () => {
  assert.deepEqual(franjas("9:00 – 13:00 y 15:00 – 19:00"), [[540, 780], [900, 1140]]);
  assert.deepEqual(franjas("9:00 a. m. – 6:30 p. m."), [[540, 1110]]);
  assert.deepEqual(franjas("Abierto 24 horas"), [[0, 1440]]);
  assert.deepEqual(franjas("18:00 – 2:00"), [[1080, 1440]], "pasa de la medianoche: cuenta hasta la medianoche");
  assert.deepEqual(franjas("Cerrado"), []);
});

test("abierto ahora, por cerrar, cerrado al mediodía, abre mañana y abre el lunes", () => {
  assert.deepEqual(estadoAhora(HORARIO, en("2026-12-01T15:00:00Z")), { abierto: true, texto: "Abierto ahora · cierra a las 13:00" });
  assert.equal(estadoAhora(HORARIO, en("2026-12-01T17:40:00Z"))?.texto, "Abierto ahora · cierra en 20 min");
  assert.equal(estadoAhora(HORARIO, en("2026-12-01T18:30:00Z"))?.texto, "Abre hoy a las 15:00", "13:30, al mediodía");
  assert.deepEqual(estadoAhora(HORARIO, en("2026-12-01T19:30:00Z")), { abierto: false, texto: "Cerrado · abre en 30 min" });
  assert.equal(estadoAhora(HORARIO, en("2026-12-01T19:00:00Z"))?.texto, "Cerrado · abre en 60 min");
  assert.equal(estadoAhora(HORARIO, en("2026-12-01T12:00:00Z"))?.texto, "Abre hoy a las 9:00", "a las 7:00 todavía no abre");
  assert.equal(estadoAhora(HORARIO, en("2026-12-02T01:00:00Z"))?.texto, "Cerrado · abre mañana a las 9:00", "martes 20:00");
  assert.equal(estadoAhora(HORARIO, en("2026-12-05T20:00:00Z"))?.texto, "Cerrado · abre el lunes a las 9:00", "sábado 15:00");
  assert.equal(estadoAhora([["Todos los días", "Abierto 24 horas"]], en("2026-12-01T08:00:00Z"))?.texto, "Abierto ahora · las 24 horas");
  assert.equal(estadoAhora([["Lunes", "sin horas"]], en("2026-12-01T15:00:00Z")), undefined, "sin horas que se puedan leer, no dice nada");
});

test("la muestra anota si pasó de la portada y si jugó con ella, una sola vez, y con qué portada la abrió", () => {
  const p = negocioDePrueba({ nombre: "Barbería Portada", rubro: "spa facial", telefono: "099 555 0002" }, "jay");
  anotarVista(p);
  assert.equal(p.muestra?.portada, VERSION_PORTADA);
  assert.equal(anotarRecorrido(p, "bajo"), true);
  assert.equal(anotarRecorrido(p, "bajo"), false, "la segunda vez no cuenta");
  assert.equal(anotarRecorrido(p, "toco"), true);
  assert.ok(p.muestra?.bajo && p.muestra?.toco);
});

test("resultados por versión de portada: solo muestras enviadas y abiertas, sin pruebas; las viejas van como v1", () => {
  const base = (id: string, muestra: Prospecto["muestra"]) => ({ ...negocioDePrueba({ nombre: `Barbería ${id}`, rubro: "spa facial", telefono: "099 555 0003" }, "jay"), id, prueba: false, historial: [{ cuando: "2026-11-20T10:00:00Z", que: "Pasó a «Contactado»" }], muestra }) as Prospecto;
  const lista = [
    base("a", { vistas: 2, bajo: "x", toco: "x", portada: "v2", quiere: "x" }),
    base("b", { vistas: 1, portada: "v2" }),
    base("c", { vistas: 1, bajo: "x" }),
    base("d", { vistas: 0 }),
  ];
  const r = Object.fromEntries(resultadosPortada(lista));
  assert.deepEqual(r.v2, { abiertas: 2, bajaron: 1, tocaron: 1, quieren: 1 });
  assert.deepEqual(r.v1, { abiertas: 1, bajaron: 1, tocaron: 0, quieren: 0 });
});
