// Las palabras de cada rubro (sistema/252): un diseño que nació para un rubro también le toca a otros, y no puede
// hablarles de «cita», «tratamientos» ni de su piel.
import { test } from "node:test";
import assert from "node:assert/strict";
import { SECTORES } from "@anonymo/pipeline/src/prospectos/tipos.ts";
import { palabrasDe } from "../components/muestra/pro/textos.ts";

test("solo spa y dermatología llevan «¿Cómo está tu piel hoy?»", () => {
  const conPiel = SECTORES.map((s) => s.rubro).filter((r) => palabrasDe({ rubro: r }).piel);
  assert.deepEqual(conPiel.sort(), ["dermatóloga", "spa facial"]);
});

test("quien ya escribió su parte de la piel la conserva", () => {
  assert.equal(palabrasDe({ rubro: "barbería", bloques: { piel: { titulo: "x", filas: [] } } }).piel, true);
});

test("cada rubro pide con sus palabras", () => {
  assert.equal(palabrasDe({ rubro: "restaurante" }).larga, "Reservar mesa");
  assert.equal(palabrasDe({ rubro: "hamburguesas" }).larga, "Hacer un pedido");
  assert.equal(palabrasDe({ rubro: "taller mecánico" }).larga, "Pedir presupuesto");
  assert.equal(palabrasDe({ rubro: "barbería" }).larga, "Reservar turno");
  assert.equal(palabrasDe({ rubro: "spa facial" }).larga, "Reservar cita");
  for (const r of ["restaurante", "hamburguesas", "taller mecánico", "tienda", "hospedaje", "guardería", "gimnasio"]) {
    const w = palabrasDe({ rubro: r });
    assert.ok(!/cita|tratamiento/i.test(`${w.nav} ${w.corta} ${w.larga} ${w.wa} ${w.pedir}`), r);
  }
});

test("«Encuentra tu clase» solo donde hay clases", () => {
  assert.equal(palabrasDe({ rubro: "estudio de pilates y yoga" }).clase, true);
  assert.equal(palabrasDe({ rubro: "fisioterapia" }).clase, false);
});
