// Vigilancia (sistema/166): dos fallas seguidas avisan, la vuelta avisa, los errores van juntos y lo viejo no se avisa.
import "./preparar.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { decidirVigilancia, vigilanciaVacia } from "../src/index.ts";

test("una falla no avisa; dos seguidas sí; una tercera no repite; al volver avisa", () => {
  const r = (ok: boolean) => [{ id: "sol", nombre: "Barbería Sol", ok }];
  let x = decidirVigilancia(vigilanciaVacia(), r(false));
  assert.equal(x.avisos.length, 0);
  x = decidirVigilancia(x.estado, r(false));
  assert.equal(x.avisos.length, 1);
  assert.match(x.avisos[0]!.titulo, /no abre/);
  x = decidirVigilancia(x.estado, r(false));
  assert.equal(x.avisos.length, 0);
  x = decidirVigilancia(x.estado, r(true));
  assert.match(x.avisos[0]!.titulo, /volvió/);
  assert.deepEqual(x.estado.fallas, {});
});

test("los errores: la primera vez solo toma nota; después, un aviso por tanda", () => {
  const e1 = [{ cuando: "2027-01-01T10:00:00Z", donde: "Propuesta", que: "falló algo" }];
  let x = decidirVigilancia(vigilanciaVacia(), [], e1);
  assert.equal(x.avisos.length, 0);
  assert.equal(x.estado.ultimoError, "2027-01-01T10:00:00Z");
  const e2 = [{ cuando: "2027-01-01T11:00:00Z", donde: "Cobros", que: "otra" }, { cuando: "2027-01-01T11:05:00Z", donde: "Cobros", que: "y otra" }, ...e1];
  x = decidirVigilancia(x.estado, [], e2);
  assert.equal(x.avisos.length, 1);
  assert.match(x.avisos[0]!.titulo, /2 errores nuevos/);
  x = decidirVigilancia(x.estado, [], e2);
  assert.equal(x.avisos.length, 0);
});
