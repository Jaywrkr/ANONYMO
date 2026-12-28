// Las ventas de Unmake (sistema/234): propuesta, aceptación con sus pasos, cobros y estados.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
process.env.ANONYMO_PROYECTOS = mkdtempSync(join(tmpdir(), "ventas-"));
delete process.env.SUPABASE_URL;
const { aceptarVenta, avanceVenta, cambiarVentas, crearVenta, editarPaso, leerVentas, marcarEntregada, marcarPaso, marcarPerdida, mensajeVenta, quitarCobroVenta, reabrirVenta, registrarCobroVenta, sumarHabiles, textoVenta, totalesVenta, ventaPorToken, PASOS_SERVICIO, SERVICIOS_OFERTA } = await import("../src/index.ts");

const lista = () => ({ actualizado: "", ventas: {} as Record<string, any> });
const lunes = new Date("2026-12-28T15:00:00Z");

test("cada servicio de la oferta tiene sus pasos, con dueño", () => {
  for (const s of SERVICIOS_OFERTA) { assert.ok(PASOS_SERVICIO[s.id].length >= 2, s.id); for (const [t, q, d] of PASOS_SERVICIO[s.id]) assert.ok(t.length > 5 && (q === "jay" || q === "luna") && d >= 1); }
});

test("días hábiles: salta sábado y domingo", () => {
  assert.equal(sumarHabiles("2026-12-28", 1), "2026-12-29");
  assert.equal(sumarHabiles("2026-12-31", 1), "2027-01-01");
  assert.equal(sumarHabiles("2027-01-01", 1), "2027-01-04");
  assert.equal(sumarHabiles("2026-12-28", 5), "2027-01-04");
});

test("una propuesta con varios servicios: totales con IVA, anticipo y quién la lleva", () => {
  const l = lista();
  const v = crearVenta(l, { cliente: "  Casa   Lirio ", servicios: [{ id: "estrategia" }, { id: "marca", precio: 400 }, { id: "contenido" }, { id: "video", cantidad: 3 }, { id: "no-existe" }, { id: "marca" }] }, "luna", lunes);
  assert.equal(v.cliente, "Casa Lirio");
  assert.equal(v.id, "casa-lirio-261228");
  assert.deepEqual(v.lineas.map((x) => [x.servicio, x.precio, x.cantidad]), [["estrategia", 180, 1], ["marca", 400, 1], ["contenido", 120, 1], ["video", 90, 3]]);
  assert.equal(v.responsable, "jay"); // la marca es lo más caro y la lleva Jay
  const t = totalesVenta(v);
  assert.deepEqual([t.unaVez, t.alMes, t.unaVezConIva, t.alMesConIva], [850, 120, 977.5, 138]);
  assert.equal(t.anticipo, 626.75); // la mitad de lo de una vez más el primer mes
  assert.equal(t.falta, 1115.5);
  assert.match(textoVenta(v), /Total: USD 850 \+ IVA = USD 977,5/);
  assert.match(mensajeVenta(v, "https://x/v/abc", "Luna, Unmake"), /estrategia, marca, contenido del mes y video corto para Casa Lirio[\s\S]*https:\/\/x\/v\/abc/);
  // Otra el mismo día para el mismo cliente no la pisa.
  assert.equal(crearVenta(l, { cliente: "Casa Lirio", servicios: [{ id: "fotos" }] }, "luna", lunes).id, "casa-lirio-261228-v2");
  assert.equal(ventaPorToken(l, v.token)?.id, v.id);
  assert.equal(ventaPorToken(l, "../../etc"), undefined);
});

test("lo que se cotiza necesita precio, y sin servicios o sin cliente no hay venta", () => {
  assert.throws(() => crearVenta(lista(), { cliente: "X", servicios: [{ id: "evento" }] }, "jay"), /se cotiza/);
  assert.equal(crearVenta(lista(), { cliente: "X", servicios: [{ id: "evento", precio: 900 }] }, "jay").responsable, "luna");
  assert.throws(() => crearVenta(lista(), { cliente: "X", servicios: [] }, "jay"), /al menos un servicio/);
  assert.throws(() => crearVenta(lista(), { cliente: " ", servicios: [{ id: "web" }] }, "jay"), /para quién/);
});

test("al aceptarla salen sus pasos con dueño y fecha; se marcan, se cambian y se agregan", () => {
  const v = crearVenta(lista(), { cliente: "Foto Sol", servicios: [{ id: "fotos" }] }, "jay", lunes);
  aceptarVenta(v, "cliente", lunes);
  assert.equal(v.estado, "aceptada");
  assert.equal(v.aceptadaPor, "cliente");
  assert.equal(v.pasos.length, PASOS_SERVICIO.fotos.length);
  assert.deepEqual([v.pasos[0]!.quien, v.pasos[0]!.fecha], ["luna", "2026-12-29"]);
  assert.equal(v.pasos.at(-1)!.fecha, "2027-01-04");
  // Aceptarla dos veces no duplica pasos.
  assert.equal(aceptarVenta(v, "jay", lunes).pasos.length, PASOS_SERVICIO.fotos.length);
  marcarPaso(v, "fotos-1", true, "luna", lunes);
  assert.deepEqual([avanceVenta(v).hechos, avanceVenta(v).sigue?.id], [1, "fotos-2"]);
  marcarPaso(v, "fotos-1", false, "luna");
  assert.equal(avanceVenta(v).hechos, 0);
  editarPaso(v, "fotos-4", { fecha: "2027-01-08", quien: "jay" }, "luna");
  assert.deepEqual([v.pasos[3]!.fecha, v.pasos[3]!.quien], ["2027-01-08", "jay"]);
  editarPaso(v, undefined, { texto: "Llevar el fondo blanco", fecha: "2027-01-07" }, "luna");
  assert.equal(v.pasos.at(-1)!.texto, "Llevar el fondo blanco");
  assert.throws(() => editarPaso(v, undefined, { texto: " " }, "luna"), /qué hay que hacer/);
  assert.throws(() => marcarPaso(v, "no", true, "jay"), /ya no está/);
});

test("los cobros: un pago acepta la propuesta, el anticipo y el saldo se cuentan, y se puede corregir", () => {
  const v = crearVenta(lista(), { cliente: "Marca Río", servicios: [{ id: "marca" }] }, "jay", lunes);
  assert.throws(() => registrarCobroVenta(v, { monto: 0 }, "jay"), /monto/);
  registrarCobroVenta(v, { monto: 258.75, nota: "Transferencia Pichincha" }, "luna", lunes);
  assert.equal(v.estado, "aceptada");
  assert.ok(v.pasos.length > 0);
  let t = totalesVenta(v);
  assert.deepEqual([t.anticipo, t.cobrado, t.falta, t.anticipoListo, t.pagada], [258.75, 258.75, 258.75, true, false]);
  registrarCobroVenta(v, { monto: 258.75, fecha: "2027-01-10" }, "luna", lunes);
  t = totalesVenta(v);
  assert.deepEqual([t.falta, t.pagada], [0, true]);
  quitarCobroVenta(v, v.cobros[1]!.cuando, "jay");
  assert.equal(totalesVenta(v).falta, 258.75);
});

test("estados: entregada, no se dio y volver a abrir", () => {
  const v = crearVenta(lista(), { cliente: "Video Uno", servicios: [{ id: "video" }] }, "luna", lunes);
  assert.throws(() => marcarEntregada(v, "luna"), /en trabajo/);
  marcarPerdida(v, "Dijo que el otro mes", "luna");
  assert.equal(v.estado, "perdida");
  assert.throws(() => registrarCobroVenta(v, { monto: 50 }, "luna"), /no se dio/);
  assert.equal(reabrirVenta(v, "luna").estado, "propuesta");
  aceptarVenta(v, "luna", lunes);
  assert.equal(marcarEntregada(v, "luna").estado, "entregada");
  assert.equal(reabrirVenta(v, "jay").estado, "aceptada");
  assert.ok(v.historial.length >= 6);
});

test("la lista se guarda y se lee, sin pisarse entre cambios a la vez", async () => {
  await Promise.all([1, 2, 3].map((n) => cambiarVentas((l) => crearVenta(l, { cliente: `Cliente ${n}`, servicios: [{ id: "estrategia" }] }, "jay", lunes))));
  assert.equal(Object.keys((await leerVentas()).ventas).length, 3);
});
