// La web Unmake (sistema/138): la misma plantilla de la muestra, con los datos del negocio.
import "./preparar.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { activarMiWeb, contenidoMuestra, crear, crearWebDePlantilla, hoySegun, leerMiWeb, planificar, type Prospecto } from "../src/index.ts";

const p: Prospecto = { id: "lugar-web", nombre: "Barbería El Filo", rubro: "barbería", ciudad: "Cuenca", direccion: "Calle Larga 1-23", resenas: 50, estrellas: 4.9, telefono: "099 111 2222", estado: "cliente", agregado: "", actualizado: "",
  horario: ["Monday: 9:00 AM – 7:00 PM", "Tuesday: 9:00 AM – 7:00 PM", "Wednesday: 9:00 AM – 7:00 PM", "Thursday: 9:00 AM – 7:00 PM", "Friday: 9:00 AM – 7:00 PM", "Saturday: 9:00 AM – 1:00 PM", "Sunday: Closed"] };

test("la web sale de la muestra, en borrador, y se pone en vivo sin que el equipo construya nada", () => {
  const pedido = { id: "web-plantilla-prueba", cliente: "Barbería El Filo", tipo: "web" as const, descripcion: "x", creado: new Date().toISOString() };
  crear(pedido, planificar(pedido, { tareas: ["4.vector"], preguntas: [] }));
  const id = pedido.id;
  const c = contenidoMuestra(p);
  const e = crearWebDePlantilla(id, { prospecto: p.id, contenido: c, fotos: ["https://images.unsplash.com/photo-1"] }, "jay");
  assert.equal(e.activa, false, "queda en borrador");
  assert.equal(e.plantilla?.contenido.plantilla, c.plantilla, "con la misma plantilla que vio");
  assert.throws(() => crearWebDePlantilla(id, { prospecto: p.id, contenido: c, fotos: [] }, "jay"), /ya tiene su web/);
  const v = activarMiWeb(id, "luna", "autonomo");
  assert.equal(v.activa, true);
  assert.equal(leerMiWeb(id)?.plantilla?.prospecto, p.id);
  assert.match(v.historia.at(-1)!.que, /Puso su web en vivo/);
});

test("«hoy» sale del horario agrupado, el día que sea", () => {
  const h: [string, string][] = [["Lunes a viernes", "9:00 – 19:00"], ["Sábado", "9:00 – 13:00"]];
  // 2026-12-01 es martes; 2026-12-05 sábado; 2026-12-06 domingo (mediodía en Cuenca).
  assert.equal(hoySegun(h, new Date("2026-12-01T17:00:00Z")), "9:00 – 19:00");
  assert.equal(hoySegun(h, new Date("2026-12-05T17:00:00Z")), "9:00 – 13:00");
  assert.equal(hoySegun(h, new Date("2026-12-06T17:00:00Z")), "Cerrado");
});
