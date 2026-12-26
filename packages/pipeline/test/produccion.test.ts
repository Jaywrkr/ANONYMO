import { test } from "node:test";
import assert from "node:assert/strict";
import { aceptarVenta, agendaProduccion, cambiarItem, crearVenta, faltaProduccion, guardarProduccion, marcarPaso, produccionDe, tieneProduccion, type ListaVentas } from "../src/index.ts";

const lv = (): ListaVentas => ({ actualizado: "", ventas: {} });
const AHORA = new Date("2026-12-28T15:00:00Z"); // lunes
function venta(servicios: ("fotos" | "video" | "marca")[] = ["fotos"]) {
  const l = lv();
  const v = crearVenta(l, { cliente: "Casa Lirio", servicios: servicios.map((id) => ({ id })) }, "luna", AHORA);
  aceptarVenta(v, "cliente", AHORA);
  return { l, v };
}

test("la hoja nace con sus tres listas de base y sin guardar nada", () => {
  const { v } = venta();
  const p = produccionDe(v, "fotos");
  assert.ok(p.tomas.length >= 6 && p.cliente.length >= 4 && p.equipo.length >= 4);
  assert.equal((v as { produccion?: unknown }).produccion, undefined);
  assert.ok(tieneProduccion("video") && !tieneProduccion("marca"));
});

test("poner la fecha mueve la sesión y lo que viene después, no lo de antes ni lo ya hecho", () => {
  const { v } = venta();
  const antes = Object.fromEntries(v.pasos.map((p) => [p.id, p.fecha]));
  marcarPaso(v, "fotos-1", true, "luna", AHORA);
  guardarProduccion(v, "fotos", { fecha: "2027-01-09", hora: "10:00", lugar: "Av. Solano 3-20", contacto: "Ana, 099 111 2233" }, "luna", AHORA);
  const f = (id: string) => v.pasos.find((p) => p.id === id)!.fecha;
  assert.equal(f("fotos-4"), "2027-01-09", "la sesión cae el día elegido");
  assert.equal(f("fotos-5"), "2027-01-12", "la edición, dos días hábiles después (un sábado + 2 hábiles = martes)");
  assert.equal(f("fotos-2"), antes["fotos-2"]);
  assert.equal(f("fotos-1"), antes["fotos-1"]);
  assert.match(v.historial.at(-1)!.que, /la sesión queda para el 2027-01-09/);
  assert.throws(() => guardarProduccion(v, "fotos", { hora: "25:00" }, "luna"), /hora/);
  assert.throws(() => guardarProduccion(v, "fotos", { entrega: "drive.google.com/x" }, "luna"), /https/);
  assert.throws(() => guardarProduccion(v, "marca", { lugar: "x" }, "luna"), /no tiene ese servicio/);
});

test("las listas se marcan, crecen y se achican", () => {
  const { v } = venta();
  const n = produccionDe(v, "fotos").tomas.length;
  let l = cambiarItem(v, "fotos", "tomas", { accion: "agregar", texto: "  La vitrina   nueva " });
  assert.equal(l.length, n + 1);
  assert.equal(l.at(-1)!.texto, "La vitrina nueva");
  l = cambiarItem(v, "fotos", "tomas", { accion: "marcar", id: l[0]!.id, listo: true });
  assert.equal(l[0]!.listo, true);
  l = cambiarItem(v, "fotos", "tomas", { accion: "quitar", id: l.at(-1)!.id });
  assert.equal(l.length, n);
  assert.throws(() => cambiarItem(v, "fotos", "tomas", { accion: "agregar", texto: " " }), /qué agregar/);
});

test("dice qué falta para salir, y la agenda pone primero lo que no tiene fecha", () => {
  const { l, v } = venta(["fotos", "video", "marca"]);
  assert.deepEqual(faltaProduccion(produccionDe(v, "fotos"), "fotos").slice(0, 2), ["la fecha", "el lugar"]);
  guardarProduccion(v, "fotos", { fecha: "2027-01-09", hora: "10:00", lugar: "Su local" }, "luna", AHORA);
  for (const it of produccionDe(v, "fotos").cliente) cambiarItem(v, "fotos", "cliente", { accion: "marcar", id: it.id, listo: true });
  assert.deepEqual(faltaProduccion(produccionDe(v, "fotos"), "fotos"), []);
  const a = agendaProduccion(l, "2026-12-28");
  assert.deepEqual(a.map((x) => x.servicio), ["video", "fotos"], "sin marca, y el video sin fecha va primero");
  assert.equal(a[1]!.fecha, "2027-01-09");
});
