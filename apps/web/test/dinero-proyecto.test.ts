// El dinero por proyecto (sistema/260): una fila por cliente y tipo, con lo cobrado, lo que debe y lo que paga al mes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { porProyecto } from "../lib/dinero-proyecto.ts";

const entro = (cliente: string, tipo: "web" | "contenido" | "otro", fecha: string, monto: number) => ({ fecha, cliente, tipo, linea: "servicio" as const, concepto: "", monto, por: "Jay" });

test("junta por cliente y tipo, y pone primero a quien debe", () => {
  const filas = porProyecto({
    entro: [entro("Casa Lirio", "contenido", "2026-12-03", 115), entro("Casa Lirio", "contenido", "2026-11-03", 115), entro("Dental Norte", "web", "2026-12-10", 230), entro("Casa Lirio", "web", "2026-10-01", 460)],
    falta: [{ cliente: "Dental Norte", tipo: "web", linea: "web", concepto: "Saldo", monto: 230, atraso: 4, ir: "/estudio/clientes/cobros" }, { cliente: "Spa Azul", tipo: "otro", linea: "servicio", concepto: "Anticipo", monto: 90.5, ir: "/estudio/ventas/v1" }],
    fijos: [{ cliente: "casa lirio ", tipo: "contenido", monto: 115 }, { cliente: "Dental Norte", tipo: "web", monto: 23 }],
  }, "2026-12");
  assert.deepEqual(filas.map((f) => `${f.cliente}/${f.tipo}`), ["Dental Norte/web", "Spa Azul/otro", "Casa Lirio/web", "Casa Lirio/contenido"]);
  const dental = filas[0]!;
  assert.deepEqual([dental.cobrado, dental.cobradoMes, dental.falta, dental.atraso, dental.alMes, dental.ir], [230, 230, 230, 4, 23, "/estudio/clientes/cobros"]);
  const lirio = filas[3]!;
  assert.deepEqual([lirio.cobrado, lirio.cobradoMes, lirio.falta, lirio.alMes, lirio.ultimo], [230, 115, 0, 115, "2026-12-03"], "el nombre se junta aunque venga con otra caja o espacios");
  assert.equal(filas[1]!.cobrado, 0, "quien solo debe también sale");
});

test("sin movimientos no hay filas", () => {
  assert.deepEqual(porProyecto({ entro: [], falta: [], fijos: [] }, "2026-12"), []);
});
