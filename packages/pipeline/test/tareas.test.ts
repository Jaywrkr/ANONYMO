import { test } from "node:test";
import assert from "node:assert/strict";
import { aceptarVenta, cosasDeVentas, marcarEntregada, registrarCobroVenta, totalesVenta, cosasPorHacer, crearTarea, crearVenta, editarTarea, finDeSemana, hechasElDia, marcarPaso, marcarTarea, partirSemana, quitarTarea, type ListaTareas, type ListaVentas } from "../src/index.ts";

const lt = (): ListaTareas => ({ actualizado: "", tareas: {} });
const lv = (): ListaVentas => ({ actualizado: "", ventas: {} });
const AHORA = new Date("2026-12-28T15:00:00Z"); // lunes

test("una tarea a mano tiene dueño, fecha y cliente, y se valida", () => {
  const l = lt();
  const t = crearTarea(l, { texto: "  Llamar   a la imprenta ", quien: "luna", fecha: "2026-12-29", cliente: "Casa Lirio" }, "jay", AHORA);
  assert.equal(t.texto, "Llamar a la imprenta");
  assert.equal(t.quien, "luna");
  assert.equal(t.por, "jay");
  assert.throws(() => crearTarea(l, { texto: " " }, "jay"), /qué hay que hacer/);
  assert.throws(() => crearTarea(l, { texto: "Algo", fecha: "mañana" }, "jay"), /fecha/);
  assert.equal(crearTarea(l, { texto: "Sin dueño" }, "luna").quien, "luna", "sin dueño, es de quien la escribe");
});

test("se marca, se desmarca, se edita y se quita", () => {
  const l = lt();
  const t = crearTarea(l, { texto: "Pagar el dominio" }, "jay", AHORA);
  marcarTarea(l, t.id, true, "luna", AHORA);
  assert.equal(l.tareas[t.id]!.hechoPor, "luna");
  marcarTarea(l, t.id, false, "jay");
  assert.equal(l.tareas[t.id]!.hecho, undefined);
  editarTarea(l, t.id, { quien: "luna", fecha: "2026-12-30" });
  assert.equal(l.tareas[t.id]!.quien, "luna");
  quitarTarea(l, t.id);
  assert.throws(() => marcarTarea(l, t.id, true, "jay"), /ya no existe/);
});

test("las hechas hace más de 60 días se van al crear otra", () => {
  const l = lt();
  const vieja = crearTarea(l, { texto: "Vieja" }, "jay", new Date("2026-09-01T12:00:00Z"));
  marcarTarea(l, vieja.id, true, "jay", new Date("2026-09-02T12:00:00Z"));
  crearTarea(l, { texto: "Nueva" }, "jay", AHORA);
  assert.equal(Object.keys(l.tareas).length, 1);
});

test("la semana junta las tareas a mano y los pasos de las ventas en trabajo, en orden de fecha", () => {
  const tareas = lt(), ventas = lv();
  crearTarea(tareas, { texto: "Comprar fondo blanco", quien: "luna", fecha: "2026-12-28" }, "jay", AHORA);
  const sinAceptar = crearVenta(ventas, { cliente: "Solo Propuesta", servicios: [{ id: "marca" }] }, "jay", AHORA);
  const v = crearVenta(ventas, { cliente: "Casa Lirio", servicios: [{ id: "fotos" }] }, "luna", AHORA);
  aceptarVenta(v, "cliente", AHORA);
  const cosas = cosasPorHacer({ ventas, tareas });
  assert.equal(cosas.filter((c) => c.origen === "paso").length, v.pasos.length);
  assert.ok(!cosas.some((c) => c.venta === sinAceptar.id), "una propuesta sin aceptar no da pasos");
  assert.deepEqual([...cosas].map((c) => c.fecha), [...cosas].map((c) => c.fecha).sort());
  marcarPaso(v, v.pasos[0]!.id, true, "luna", AHORA);
  assert.equal(cosasPorHacer({ ventas, tareas }).filter((c) => c.origen === "paso").length, v.pasos.length - 1);
  const hechas = hechasElDia({ ventas, tareas }, "2026-12-28");
  assert.equal(hechas.length, 1);
  assert.equal(hechas[0]!.quien, "luna");
});

test("se parte en atrasadas, hoy, los próximos siete días, después y sin fecha", () => {
  assert.equal(finDeSemana("2026-12-28"), "2027-01-03");
  assert.equal(finDeSemana("2027-01-03"), "2027-01-03");
  const c = (fecha?: string) => ({ clave: String(fecha), origen: "propia" as const, texto: "x", quien: "jay" as const, fecha, href: "", marcable: true });
  const p = partirSemana([c("2026-12-20"), c("2026-12-28"), c("2026-12-31"), c("2027-01-04"), c("2027-01-05"), c()], "2026-12-28");
  assert.deepEqual([p.atrasadas.length, p.hoy.length, p.semana.length, p.despues.length, p.sinFecha.length], [1, 1, 2, 1, 1]);
});

test("el estudio pone solo: preguntar por la propuesta, cobrar el anticipo, entregar y cobrar el saldo", () => {
  const ventas = lv();
  const v = crearVenta(ventas, { cliente: "Casa Lirio", servicios: [{ id: "fotos" }] }, "luna", AHORA);
  assert.equal(cosasDeVentas(ventas, "2026-12-29").length, 0, "antes de tres días no molesta");
  const seguir = cosasDeVentas(ventas, "2026-12-31");
  assert.deepEqual(seguir.map((c) => [c.origen, c.quien, c.marcable]), [["seguir", "luna", false]]);
  aceptarVenta(v, "cliente", AHORA);
  let c = cosasDeVentas(ventas, "2026-12-28");
  assert.deepEqual(c.map((x) => x.origen), ["cobro"]);
  assert.match(c[0]!.texto, /anticipo · USD 86,25/);
  registrarCobroVenta(v, { monto: totalesVenta(v).anticipo }, "luna", AHORA);
  assert.equal(cosasDeVentas(ventas, "2026-12-28").length, 0, "con el anticipo cobrado no queda nada");
  for (const p of v.pasos) marcarPaso(v, p.id, true, "luna", AHORA);
  assert.deepEqual(cosasDeVentas(ventas, "2026-12-30").map((x) => x.origen), ["entrega"]);
  marcarEntregada(v, "luna", AHORA);
  c = cosasDeVentas(ventas, "2026-12-30");
  assert.deepEqual(c.map((x) => x.origen), ["cobro"]);
  assert.match(c[0]!.texto, /saldo · USD 86,25/);
  registrarCobroVenta(v, { monto: 86.25 }, "luna", AHORA);
  assert.equal(cosasDeVentas(ventas, "2026-12-30").length, 0);
});
