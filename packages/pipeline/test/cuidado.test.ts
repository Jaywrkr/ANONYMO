// Cuidar a los clientes (sistema/152): fechas de Ecuador, informe del mes con su consejo y lo ya hecho.
import "./preparar.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { activarMiWeb, avisoDeTemporada, consejoDelMes, contenidoMuestra, crear, crearWebDePlantilla, fechasDelAnio, leerMiWeb, marcarCuidado, mensajeInforme, planificar, proximaFecha, resumenVisitas, type Prospecto } from "../src/index.ts";

const iso = (d: Date) => d.toISOString().slice(0, 10);

test("las fechas móviles de 2027 salen bien: Carnaval, Viernes Santo, Día de la Madre y del Padre", () => {
  const f = Object.fromEntries(fechasDelAnio(2027).map((x) => [x.clave, iso(x.dia)]));
  assert.equal(f["carnaval-2027"], "2027-02-08");
  assert.equal(f["viernes-santo-2027"], "2027-03-26");
  assert.equal(f["madre-2027"], "2027-05-09");
  assert.equal(f["padre-2027"], "2027-06-20");
  assert.equal(f["cuenca-2027"], "2027-11-03");
});

test("la próxima fecha es la de los próximos 14 días, y pasa al año siguiente", () => {
  assert.equal(proximaFecha(new Date("2026-12-15T15:00:00Z"))?.clave, "navidad-2026");
  assert.equal(proximaFecha(new Date("2026-12-15T15:00:00Z"))?.faltan, 10);
  assert.equal(proximaFecha(new Date("2026-12-27T15:00:00Z"))?.clave, "anio-nuevo-2027");
  assert.equal(proximaFecha(new Date("2026-08-20T15:00:00Z")), undefined, "a fines de agosto no viene nada en 14 días");
  const a = avisoDeTemporada(fechasDelAnio(2026).find((x) => x.clave === "navidad-2026")!, "Barbería El Filo");
  assert.ok(a.aviso.length <= 90 && /Navidad/.test(a.aviso) && /¿Van a atender ese día\?/.test(a.mensaje));
});

test("el informe del mes compara con el anterior y trae un solo consejo, el que más mueve", () => {
  const mes = (visitas: number, wa: number) => ({ dias: { "2026-11-02": { visita: visitas, whatsapp: wa, llamada: 1, pregunta: 2 } }, paginas: {}, origen: {}, actualizado: "" });
  const r = resumenVisitas(mes(120, 9), mes(100, 5));
  const m = mensajeInforme("Barbería El Filo", "2026-11", r, "Sube fotos.", "https://x/panel");
  assert.match(m, /resumen de su web en noviembre 2026/i);
  assert.match(m, /120 visitas \(\+20 % que el mes anterior\)/);
  assert.match(m, /9 les escribieron por WhatsApp y 1 llamaron/);
  assert.match(m, /Su panel: https:\/\/x\/panel/);
  assert.match(consejoDelMes(r, { fotosDeEjemplo: true, sinRespuesta: 3, horarioDeEjemplo: true }), /no supo responder 3 preguntas/, "lo primero: lo que dejó sin responder");
  assert.match(consejoDelMes(r, { fotosDeEjemplo: true, sinRespuesta: 0, horarioDeEjemplo: false }), /fotos de tu local/);
  assert.match(consejoDelMes(resumenVisitas(mes(5, 0)), { fotosDeEjemplo: false, sinRespuesta: 0, horarioDeEjemplo: false }), /Comparte el enlace/);
});

test("lo ya hecho del cuidado queda anotado en su web, para no repetirlo", () => {
  const p = { id: "cuidado-p", nombre: "Barbería Cuidado", rubro: "barbería", ciudad: "Cuenca", direccion: "Calle 1", estado: "cliente", agregado: "", actualizado: "" } as Prospecto;
  const pedido = { id: "web-cuidado", cliente: "Barbería Cuidado", tipo: "web" as const, descripcion: "x", creado: new Date().toISOString() };
  crear(pedido, planificar(pedido, { tareas: ["4.vector"], preguntas: [] }));
  crearWebDePlantilla(pedido.id, { prospecto: p.id, contenido: contenidoMuestra(p), fotos: [] }, "jay");
  activarMiWeb(pedido.id, "jay", "autonomo");
  marcarCuidado(pedido.id, "informe:2026-11", "luna");
  marcarCuidado(pedido.id, "temporada:navidad-2026", "jay");
  assert.equal(leerMiWeb(pedido.id)?.cuidado?.["informe:2026-11"]?.quien, "luna");
  assert.ok(leerMiWeb(pedido.id)?.cuidado?.["temporada:navidad-2026"]);
  assert.throws(() => marcarCuidado(pedido.id, "otra-cosa", "jay"), /No se reconoce/);
  // Google (sistema/161): se marca una vez y no se pierde aunque se marquen muchos informes después.
  marcarCuidado(pedido.id, "google:consola", "jay");
  for (let m = 1; m <= 30; m++) marcarCuidado(pedido.id, `informe:2027-${String(((m - 1) % 12) + 1).padStart(2, "0")}`.replace("2027", String(2027 + Math.floor((m - 1) / 12))), "luna");
  assert.ok(leerMiWeb(pedido.id)!.cuidado!["google:consola"]);
});
