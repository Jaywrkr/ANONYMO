import { test } from "node:test";
import assert from "node:assert/strict";
import { limpiarDireccion } from "../src/prospectos/muestra.ts";

test("la dirección se lee bien aunque Google la corte", () => {
  assert.equal(limpiarDireccion("Tarqui 8-21 y, Cuenca"), "Tarqui 8-21, Cuenca");
  assert.equal(limpiarDireccion("Av. Solano 2-45 y, Cuenca 010107, Ecuador"), "Av. Solano 2-45, Cuenca");
  assert.equal(limpiarDireccion("Gran Colombia y Tarqui, Cuenca"), "Gran Colombia y Tarqui, Cuenca");
  assert.equal(limpiarDireccion(undefined), "");
});
