import "./preparar.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { cicloContenido, fechasDelMes, textoBanco, textoFrecuencia, type EstadoPieza, type MesContenido } from "../src/index.ts";

const mes = (m: string, estado: (fecha: string) => EstadoPieza, frecuencia = "3 veces por semana"): MesContenido => ({
  id: `c-pepito-${m}`, cliente: "pepito", nombre: "Pepito", mes: m, canales: "Instagram", frecuencia, series: [], historia: [], creado: "", actualizado: "",
  piezas: fechasDelMes(m, frecuencia).map((fecha, i) => ({ id: `p${i}`, fecha, serie: "s", formato: "post", idea: "", texto: "", visual: "", estado: estado(fecha) })),
});

test("el banco llega hasta la primera publicación que no está lista", () => {
  // Enero 2027, lunes, miércoles y viernes. Hoy es lunes 4; listas hasta el miércoles 13.
  const c = cicloContenido({ cliente: "pepito", nombre: "Pepito", hoy: "2027-01-04", meses: [mes("2027-01", (f) => (f <= "2027-01-13" ? "aprobada" : "propuesta"))] });
  assert.equal(c.veces, 3);
  assert.deepEqual(c.dias, [0, 2, 4]);
  assert.equal(c.banco.corte, "2027-01-15");
  assert.equal(c.banco.hasta, "2027-01-13");
  assert.equal(c.banco.dias, 11);
  assert.equal(c.banco.piezas, 5);
  assert.equal(c.nivel, "bien");
  assert.equal(textoBanco(c), "Banco para 11 días");
  assert.equal(c.plan[0].necesarias, 13);
  assert.equal(c.plan[0].aprobadas, 6, "cuenta también la del viernes 1, ya pasada");
  assert.equal(c.sigue.que, "revisar");
  assert.match(c.sigue.texto, /Revisar 7 piezas de enero 2027/);
  assert.equal(c.tira.length, 21);
  assert.deepEqual(c.tira.slice(0, 3).map((d) => d.estado), ["aprobada", undefined, "aprobada"]);
});

test("sin nada listo no hay banco, y con poco toca producir", () => {
  const vacio = cicloContenido({ cliente: "pepito", nombre: "Pepito", hoy: "2027-01-05", meses: [mes("2027-01", () => "propuesta")] });
  assert.equal(vacio.banco.dias, 0, "los días hasta la primera publicación no cuentan como banco");
  assert.equal(vacio.nivel, "vacio");
  assert.equal(textoBanco(vacio), "Sin banco: toca producir");
  const corto = cicloContenido({ cliente: "pepito", nombre: "Pepito", hoy: "2027-01-04", meses: [mes("2027-01", (f) => (f <= "2027-01-06" ? "aprobada" : "cambio"))] });
  assert.equal(corto.banco.dias, 4);
  assert.equal(corto.nivel, "corto");
  assert.equal(textoBanco(corto), "Banco para 4 días: toca producir");
});

test("lo que toca: armar el mes que falta, revisar, o nada", () => {
  const sinMes = cicloContenido({ cliente: "pepito", nombre: "Pepito", hoy: "2027-01-04", frecuencia: "todos los días", meses: [mes("2026-12", () => "aprobada")] });
  assert.equal(sinMes.veces, 7, "manda la frecuencia de la ficha, no la del mes viejo");
  assert.equal(sinMes.plan[0].necesarias, 31);
  assert.deepEqual([sinMes.sigue.que, sinMes.sigue.mes], ["armar", "2027-01"]);
  assert.equal(sinMes.tira[0]!.estado, "falta");
  const alDia = cicloContenido({ cliente: "pepito", nombre: "Pepito", hoy: "2027-01-04", meses: [mes("2027-01", () => "aprobada")] });
  assert.deepEqual([alDia.sigue.que, alDia.sigue.mes], ["armar", "2027-02"], "con este mes listo, se adelanta el que viene");
  assert.equal(alDia.banco.corte, "2027-02-01");
  const todo = cicloContenido({ cliente: "pepito", nombre: "Pepito", hoy: "2027-01-04", meses: [mes("2027-01", () => "aprobada"), mes("2027-02", () => "aprobada")] });
  assert.equal(todo.sigue.que, "nada");
  assert.equal(todo.nivel, "bien");
  // El último día del mes ya no quedan fechas: no se pide armar un mes que terminó.
  const fin = cicloContenido({ cliente: "pepito", nombre: "Pepito", hoy: "2027-01-31", meses: [] });
  assert.deepEqual([fin.sigue.que, fin.sigue.mes], ["armar", "2027-02"]);
});

test("la frecuencia se escribe como en la ficha", () => {
  assert.equal(textoFrecuencia(1), "1 vez por semana");
  assert.equal(textoFrecuencia(3), "3 veces por semana");
  assert.equal(textoFrecuencia(7), "Todos los días");
});
