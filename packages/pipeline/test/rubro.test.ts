// El rubro de un pedido (sistema/143): una barbería no puede salir «Salud» por una palabra suelta más abajo.
import { test } from "node:test";
import assert from "node:assert/strict";
import { rubroDe } from "../src/plantillas.ts";

test("rubroDe: manda el nombre y la primera línea", () => {
  assert.equal(rubroDe({ cliente: "Barberia Luomo", descripcion: "Una web para Barberia Luomo, barbería en Cuenca.\n\nFoto de la fachada o consultorio del negocio." }), "bienestar");
  assert.equal(rubroDe({ cliente: "Sonrisa Sin Web", descripcion: "Una web para Sonrisa Sin Web, odontólogo en Cuenca." }), "salud");
});

test("rubroDe: si el comienzo no dice nada, gana el que más aparece", () => {
  assert.equal(rubroDe({ cliente: "Casa Norte", descripcion: "Hola.\nQueremos mostrar el restaurante, el menú del restaurante y una clínica cercana." }), "comida");
  assert.equal(rubroDe({ plantilla: "turismo", cliente: "Barbería X" }), "turismo");
});
