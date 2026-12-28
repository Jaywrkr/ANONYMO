import { test } from "node:test";
import assert from "node:assert/strict";
import { aceptarVenta, crearVenta, debeVenta, marcarEntregada, registrarCobroVenta, type ListaVentas } from "../src/index.ts";

test("lo que debe: mitad al aceptar, todo al entregar, y un mes más por cada mes que corre", () => {
  const l: ListaVentas = { actualizado: "", ventas: {} };
  const ahora = new Date("2026-12-28T15:00:00Z");
  const v = crearVenta(l, { cliente: "Casa Lirio", servicios: [{ id: "fotos" }, { id: "contenido" }] }, "luna", ahora);
  assert.equal(debeVenta(v, "2026-12-28").debe, 0, "una propuesta no debe nada");
  aceptarVenta(v, "cliente", ahora);
  // fotos 150 → 172,50 con IVA; contenido 120 → 138 al mes.
  assert.deepEqual(debeVenta(v, "2026-12-28"), { meses: 1, debido: 224.25, debe: 224.25, proximo: "2027-01-28" });
  registrarCobroVenta(v, { monto: 224.25 }, "luna", ahora);
  assert.equal(debeVenta(v, "2027-01-27").debe, 0);
  assert.equal(debeVenta(v, "2027-01-28").debe, 138, "al mes siguiente debe otra mensualidad");
  assert.equal(debeVenta(v, "2027-03-01").meses, 3);
  marcarEntregada(v, "luna", new Date("2027-01-30T15:00:00Z"));
  const d = debeVenta(v, "2027-06-01");
  assert.deepEqual([d.meses, d.debido, d.debe, d.proximo], [2, 448.5, 224.25, undefined], "entregada: todo lo de una vez y los meses hasta ese día; ya no corre");
});
