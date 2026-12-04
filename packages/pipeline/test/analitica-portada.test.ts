import "./preparar.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { embudoPortada, registrar, resumenAnalitica } from "../src/index.ts";

test("el camino en la portada: visitas, hasta dónde bajan, desarmar, casos y pedidos (web/186)", () => {
  for (let i = 0; i < 4; i++) registrar({ e: "vista", ruta: "/" });
  [25, 50, 100, 100].forEach((v) => registrar({ e: "baja", ruta: "/", valor: v }));
  registrar({ e: "desarmar", ruta: "/" });
  registrar({ e: "caso", ruta: "/", valor: "coresolutions" });
  registrar({ e: "caso", ruta: "/", valor: "coresolutions" });
  registrar({ e: "formulario", ruta: "/", valor: "web" });
  registrar({ e: "inventado", ruta: "/" });
  const r = resumenAnalitica(30);
  assert.deepEqual(r.portada, { visitas: 4, mitad: 3, final: 2, desarmar: 1, casos: 2, whatsapp: 0, pedidos: 1 });
  assert.deepEqual(r.casos[0], ["coresolutions", 2]);
  assert.equal(embudoPortada([]).visitas, 0);
});
