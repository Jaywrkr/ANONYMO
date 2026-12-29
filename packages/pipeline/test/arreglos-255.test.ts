// Lo que salió de probar en unmake.studio (sistema/255): la reserva guarda quién es y cómo escribirle, y las clases,
// turnos y catálogo siguen a los servicios cuando el negocio los cambia.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

process.env.ANONYMO_PROYECTOS = mkdtempSync(join(tmpdir(), "anonymo-255-"));
const { limpiarModulos, reservaInicial, pedirTurno, leerTurnos, reservasPanel } = await import("../src/index.ts");
const { seguirServicios, moduloInicial } = await import("../src/prospectos/modulos.ts");

const LUNES = new Date("2027-01-04T15:00:00Z");
const HORARIO: [string, string][] = [["Lunes a sábado", "9:00 – 22:00"]];

test("la reserva guarda el WhatsApp de quien reservó y el panel arma el enlace para escribirle", async () => {
  const t = limpiarModulos({ turnos: { servicios: [{ nombre: "Corte", minutos: 30 }], cada: 30, dias: 3 } }).turnos!;
  assert.equal(t.bloquear, true, "nace guardando las reservas");
  const r = await pedirTurno("prueba-255", t, HORARIO, { dia: "2027-1-5", hora: "10:00", servicio: "Corte", nombre: "Camila", telefono: "099 111 2233" }, LUNES);
  assert.equal(r.telefono, "0991112233", "el teléfono queda solo con números");
  const sin = await pedirTurno("prueba-255", t, HORARIO, { dia: "2027-1-5", hora: "11:00", servicio: "Corte", nombre: "Leo", telefono: "12" }, LUNES);
  assert.equal(sin.telefono, undefined, "un teléfono incompleto no se guarda");
  const panel = reservasPanel(await leerTurnos("prueba-255"), t, HORARIO, "Barbería Prueba", LUNES);
  const camila = panel.turnos.find((x) => x.nombre === "Camila") as { wa?: string };
  const leo = panel.turnos.find((x) => x.nombre === "Leo") as { wa?: string };
  assert.match(camila.wa ?? "", /^https:\/\/wa\.me\/593991112233\?text=Hola%20Camila/, "con WhatsApp de Ecuador y el saludo listo");
  assert.match(decodeURIComponent(camila.wa ?? ""), /te escribimos de Barbería Prueba por tu reserva de Corte/);
  assert.equal(leo.wa, undefined, "sin teléfono no hay a quién escribirle");
});

test("las clases y el catálogo siguen a los servicios, y conservan lo que el negocio ya les puso", () => {
  const antes = ["Pilates", "Yoga"], detalles = ["", ""];
  const clase = reservaInicial("clase", { servicios: antes, detalles });
  clase.servicios[0]!.cupos = 7;
  const m = { turnos: clase, catalogo: moduloInicial("catalogo", { servicios: antes, detalles }) } as Parameters<typeof seguirServicios>[0];
  const ahora = ["Yoga", "Pilates", "Barre"];
  const n = seguirServicios(m, antes, ahora, ["", "", ""])!;
  assert.deepEqual(n.turnos!.servicios.map((x) => x.nombre), ahora, "las clases quedan en el orden nuevo, con la clase nueva");
  assert.equal(n.turnos!.servicios.find((x) => x.nombre === "Pilates")!.cupos, 7, "y Pilates conserva sus cupos");
  assert.deepEqual(n.catalogo!.items.map((x) => x.nombre), ahora, "el catálogo también los sigue");
});

test("si el negocio armó sus clases a mano, cambiar los servicios no las toca", () => {
  const clase = reservaInicial("clase", { servicios: ["Pilates"], detalles: [""] });
  clase.servicios = [{ nombre: "Clase de los sábados", minutos: 60, cupos: 12, horas: [[5, "09:00"]] }];
  const n = seguirServicios({ turnos: clase }, ["Pilates"], ["Pilates", "Yoga"], ["", ""])!;
  assert.deepEqual(n.turnos!.servicios.map((x) => x.nombre), ["Clase de los sábados"]);
  const mesa = reservaInicial("mesa", { servicios: [], detalles: [] });
  assert.deepEqual(seguirServicios({ turnos: mesa }, ["Entradas"], ["Sopas"], [""])!.turnos, mesa, "las mesas no salen de los servicios");
});

// sistema/256: el plan que el negocio elige al conversar queda anotado y va en el mensaje del pago.
test("el plan elegido al conversar se anota en el negocio y el mensaje del pago lo dice", async () => {
  const { aplicarCambio, mensajePago } = await import("../src/index.ts");
  const p = { id: "x", nombre: "Barbería", estado: "contactado" } as Parameters<typeof aplicarCambio>[0];
  aplicarCambio(p, { plan: "atencion" }, "luna");
  assert.equal(p.plan, "atencion");
  assert.match(p.historial!.at(-1)!.que, /Eligió el plan Atención/);
  assert.throws(() => aplicarCambio(p, { plan: "tienda" }, "luna"), /no se puede contratar/, "Tienda todavía no se vende");
  assert.throws(() => aplicarCambio(p, { plan: "oro" }, "luna"), /no se puede contratar/);
  const m = mensajePago("Barbería", "Luna", 400, true, "https://x/p/1", undefined, undefined, { nombre: "Atención", alMes: "34,50", meses: 3 });
  assert.match(m, /3 meses del plan Atención; después son USD 34,50 al mes, con IVA/);
  assert.doesNotMatch(mensajePago("Barbería", "Luna", 400, true, "https://x/p/1"), /meses del plan/, "sin plan elegido, el mensaje queda como antes");
});
