// Las celebraciones del panel (sistema/172): solo lo que pasó por primera vez este mes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { hitosDelMes } from "../src/hitos.ts";

test("se celebra el primer cliente, los 10 y las 100 visitas solo el mes en que pasan", () => {
  assert.deepEqual(hitosDelMes([{ visita: 0, contactos: 0 }]), []);
  assert.deepEqual(hitosDelMes([{ visita: 20, contactos: 0 }, { visita: 30, contactos: 1 }]), ["Tu primer cliente te escribió desde tu web."]);
  assert.deepEqual(hitosDelMes([{ visita: 20, contactos: 2 }, { visita: 30, contactos: 1 }]), [], "el primero ya fue el mes pasado");
  assert.deepEqual(hitosDelMes([{ visita: 80, contactos: 8 }, { visita: 40, contactos: 3 }]), ["Ya van 10 clientes que te escribieron desde tu web.", "Tu web ya la vieron 100 personas."]);
  assert.deepEqual(hitosDelMes([{ visita: 5, contactos: 0 }], true), ["Ya apareces en Google: tu web quedó registrada."]);
});
