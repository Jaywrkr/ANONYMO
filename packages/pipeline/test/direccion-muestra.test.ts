import { test } from "node:test";
import assert from "node:assert/strict";
import { limpiarDireccion } from "../src/prospectos/muestra.ts";

test("la dirección se lee bien aunque Google la corte", () => {
  assert.equal(limpiarDireccion("Tarqui 8-21 y, Cuenca"), "Tarqui 8-21, Cuenca");
  assert.equal(limpiarDireccion("Av. Solano 2-45 y, Cuenca 010107, Ecuador"), "Av. Solano 2-45, Cuenca");
  assert.equal(limpiarDireccion("Gran Colombia y Tarqui, Cuenca"), "Gran Colombia y Tarqui, Cuenca");
  assert.equal(limpiarDireccion(undefined), "");
});

test("direcciones que Google manda sucias", () => {
  assert.equal(limpiarDireccion("Carlos Veintimilla y y, 010107 Cuenca"), "Carlos Veintimilla, Cuenca");
  assert.equal(limpiarDireccion("Av. Huayna Cápac, y y Alfonso Jerves, 010107 Cuenca"), "Av. Huayna Cápac y Alfonso Jerves, Cuenca");
  assert.equal(limpiarDireccion("Totoracocha 4-77, 010101 Cuenca"), "Totoracocha 4-77, Cuenca");
  assert.equal(limpiarDireccion("HOSPITAL SAN JUAN DE DIOS, 010107 Cuenca"), "HOSPITAL SAN JUAN DE DIOS, Cuenca");
});

test("el rubro va con el género de quien atiende", async () => {
  const { rubroPara } = await import("../src/prospectos/muestra.ts");
  assert.equal(rubroPara("Dra. Karina Díaz", "dermatólogo"), "Dermatóloga");
  assert.equal(rubroPara("Psicóloga Clínica Carolina Albarracín León", "psicólogo"), "Psicóloga");
  assert.equal(rubroPara("Dra Sandy LLivicura", "médico especialista"), "Médica especialista");
  assert.equal(rubroPara("Dr. Paul Escalante Canto", "pediatra"), "pediatra");
  assert.equal(rubroPara("Detch Odontologia", "odontólogo"), "odontólogo");
  assert.equal(rubroPara("Dra. Isabel Cárdenas", "pediatra"), "pediatra");
});
