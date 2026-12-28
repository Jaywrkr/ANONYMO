import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

process.env.ANONYMO_PROYECTOS = mkdtempSync(join(tmpdir(), "anonymo-reservas-"));
const { diasConTurnos, limpiarModulos, mensajeTurno, reservaInicial, pedirTurno, leerTurnos, ocupadosDe, vigentes, liberarTurno, NOMBRE_RESERVA, PALABRAS_RESERVA } = await import("../src/index.ts");

// Un lunes a las 10:00 de Ecuador.
const LUNES = new Date("2027-01-04T15:00:00Z");
const HORARIO: [string, string][] = [["Lunes a sábado", "9:00 – 22:00"]];

test("una cita sigue igual: una persona por hora, y cualquier servicio ocupa la hora", () => {
  const t = { servicios: [{ nombre: "Corte", minutos: 30 }, { nombre: "Barba", minutos: 30 }], cada: 30, dias: 2 };
  const libre = diasConTurnos(HORARIO, t, 30, LUNES);
  assert.equal(libre[0]!.etiqueta, "Hoy");
  assert.equal(libre[0]!.horas[0], "10:30", "hoy no ofrece lo que ya pasó, con media hora de margen");
  assert.equal(libre[0]!.quedan, undefined, "con un solo cupo no se cuenta nada");
  const ocupado = diasConTurnos(HORARIO, t, 30, LUNES, { "2027-1-4": [[11 * 60, 11 * 60 + 30, "Barba"]] }, t.servicios[0]);
  assert.ok(!ocupado[0]!.horas.includes("11:00") && ocupado[0]!.horas.includes("11:30"), "la hora que tomó otro servicio tampoco se ofrece");
  assert.deepEqual(limpiarModulos({ turnos: t }).turnos, t, "limpio, queda igual: sin tipo, sin cupos");
});

test("mesa: se llena cuando se acaban las mesas a esa hora, y el mensaje dice cuántos son", () => {
  const t = reservaInicial("mesa", { servicios: [], detalles: [] });
  assert.equal(t.tipo, "mesa");
  const m = limpiarModulos({ turnos: { ...t, servicios: [{ nombre: "Mesa", minutos: 90, cupos: 2 }, { nombre: "Otra", minutos: 30 }], personas: 6 } }).turnos!;
  assert.deepEqual(m.servicios, [{ nombre: "Mesa", minutos: 90, cupos: 2 }], "una mesa es un solo servicio");
  assert.equal(m.personas, 6);
  const a20 = [20 * 60, 21 * 60 + 30, "Mesa"] as [number, number, string];
  const una = diasConTurnos(HORARIO, m, 90, LUNES, { "2027-1-4": [a20] }, m.servicios[0]);
  assert.ok(una[0]!.horas.includes("20:00"), "con una mesa tomada de dos, las 20:00 siguen");
  assert.equal(una[0]!.quedan![una[0]!.horas.indexOf("20:00")], 1);
  const dos = diasConTurnos(HORARIO, m, 90, LUNES, { "2027-1-4": [a20, a20] }, m.servicios[0]);
  assert.ok(!dos[0]!.horas.includes("20:00") && !dos[0]!.horas.includes("19:00") && dos[0]!.horas.includes("18:30"), "llenas las dos, no se ofrece nada que se cruce");
  assert.equal(mensajeTurno("Mantel", "Mesa", "Sáb 9 ene", "20:00", "Ana", { tipo: "mesa", personas: 4 }), "Hola Mantel, quiero reservar una mesa para 4 personas, sáb 9 ene a las 20:00. Soy Ana. ¿Me la confirman?");
  assert.match(mensajeTurno("Mantel", "Mesa", "Hoy", "13:00", "", { tipo: "mesa", personas: 1 }), /para 1 persona, hoy a las 13:00\. ¿Me la confirman\?$/);
});

test("clase: solo sus días y horas, con cupos que se cuentan por clase", () => {
  const t = limpiarModulos({ turnos: { tipo: "clase", cada: 60, dias: 7, servicios: [
    { nombre: "Yoga suave", minutos: 60, cupos: 2, horas: [[2, "7:00"], [0, "18:30"], [0, "18:30"]] },
    { nombre: "Pilates", minutos: 50, cupos: 8, horas: [[0, "18:30"]] },
  ] } }).turnos!;
  assert.deepEqual(t.servicios[0]!.horas, [[0, "18:30"], [2, "07:00"]], "en orden, sin repetir y con la hora completa");
  const yoga = t.servicios[0]!;
  const d = diasConTurnos(HORARIO, t, 60, LUNES, {}, yoga);
  assert.deepEqual(d.map((x) => [x.etiqueta, x.horas, x.quedan]), [["Hoy", ["18:30"], [2]], ["mié 6 ene", ["7:00"], [2]]], "solo lunes y miércoles, aunque el local abra todo el día");
  // Una clase de las 7:00 se ofrece aunque el horario del negocio empiece a las 9:00.
  const llena = { "2027-1-4": [[18 * 60 + 30, 19 * 60 + 30, "Yoga suave"], [18 * 60 + 30, 19 * 60 + 30, "Yoga suave"], [18 * 60 + 30, 19 * 60 + 20, "Pilates"]] as [number, number, string][] };
  assert.deepEqual(diasConTurnos(HORARIO, t, 60, LUNES, llena, yoga).map((x) => x.etiqueta), ["mié 6 ene"], "llena la del lunes, deja de ofrecerse");
  assert.equal(diasConTurnos(HORARIO, t, 50, LUNES, llena, t.servicios[1])[0]!.quedan![0], 7, "lo de yoga no le quita cupos a pilates");
  assert.throws(() => limpiarModulos({ turnos: { tipo: "clase", cada: 60, dias: 7, servicios: [{ nombre: "Sin horario", minutos: 60 }] } }), /al menos un día/);
  assert.throws(() => limpiarModulos({ turnos: { tipo: "clase", cada: 60, dias: 7, servicios: [{ nombre: "Mal", minutos: 60, horas: [[9, "25:00"]] }] } }), /su día y su hora/);
  assert.match(mensajeTurno("Estudio Sol", "Yoga suave", "Hoy", "18:30", "Leo", { tipo: "clase" }), /quiero un cupo en Yoga suave, hoy a las 18:30\. Soy Leo\./);
  assert.deepEqual([NOMBRE_RESERVA.mesa, NOMBRE_RESERVA.clase, PALABRAS_RESERVA.clase.pedidos], ["Reserva de mesa", "Cupos por clase", "Cupos reservados"]);
});

test("en el servidor: los cupos se respetan, una mesa pide cuántos son, y al liberar vuelve el lugar", async () => {
  const clase = limpiarModulos({ turnos: { tipo: "clase", bloquear: true, cada: 60, dias: 7, servicios: [{ nombre: "Yoga suave", minutos: 60, cupos: 2, horas: [[0, "18:30"]] }] } }).turnos!;
  const pide = (nombre: string) => pedirTurno("web-clases", clase, HORARIO, { dia: "2027-1-4", hora: "18:30", servicio: "Yoga suave", nombre }, LUNES);
  await pide("Ana");
  const b = await pide("Beto");
  await assert.rejects(pide("Caro"), /ya se llenó/);
  assert.equal(vigentes(await leerTurnos("web-clases"), LUNES).length, 2);
  assert.deepEqual(ocupadosDe(await leerTurnos("web-clases"), LUNES)["2027-1-4"]![0], [18 * 60 + 30, 19 * 60 + 30, "Yoga suave"], "a la web solo le llegan la hora y la clase, nunca quién");
  await liberarTurno("web-clases", b.id, LUNES);
  assert.equal((await pide("Caro")).nombre, "Caro", "liberado un cupo, entra el siguiente");

  const mesa = limpiarModulos({ turnos: { ...reservaInicial("mesa", { servicios: [], detalles: [] }), bloquear: true, personas: 6, servicios: [{ nombre: "Mesa", minutos: 90, cupos: 1 }] } }).turnos!;
  const reserva = (personas: number | undefined, hora = "20:00") => pedirTurno("web-mesas", mesa, HORARIO, { dia: "2027-1-4", hora, servicio: "Mesa", personas }, LUNES);
  await assert.rejects(reserva(9), /hasta 6 personas/);
  await assert.rejects(reserva(undefined), /hasta 6 personas/);
  assert.equal((await reserva(4)).personas, 4);
  await assert.rejects(reserva(2), /ya no está libre/);
  await assert.rejects(reserva(2, "19:00"), /ya no está libre/, "una mesa de 90 minutos a las 19:00 se cruza con la de las 20:00");
  assert.equal((await reserva(2, "18:30")).hora, "18:30");
});

test("la muestra de un estudio de clases nace con cupos por clase, marcados como de ejemplo", async () => {
  const { modulosDeMuestra } = await import("../src/index.ts");
  const c = { servicios: ["Yoga suave", "Pilates mat", "Meditación"], detalles: [] };
  for (const grupo of ["yoga", "gimnasio"]) {
    const t = modulosDeMuestra(grupo, c).turnos!;
    assert.equal(t.tipo, "clase");
    assert.equal(t.ejemplo, true, "los días y las horas no son del negocio: la web lo dice");
    assert.deepEqual(t.servicios.map((s) => s.horas!.map(([d, h]) => `${d} ${h}`).join()), ["0 07:00,2 07:00,4 07:00", "1 18:30,3 18:30,5 18:30", "0 09:00,2 09:00,4 09:00"], "cada clase con sus días y su hora, no todas iguales");
    assert.deepEqual(limpiarModulos({ turnos: t }).turnos, t, "pasa la limpieza tal cual, con su marca de ejemplo");
  }
  assert.equal(modulosDeMuestra("barberia", c).turnos!.tipo, undefined, "quien atiende con cita sigue con turnos");
  assert.equal(modulosDeMuestra("barberia", c).turnos!.ejemplo, undefined);
  assert.deepEqual(modulosDeMuestra("restaurante", c), {}, "un restaurante sigue sin módulo en su muestra: lo enciende él");
  assert.equal(limpiarModulos({ turnos: { servicios: [{ nombre: "Corte", minutos: 30 }], cada: 30, dias: 7, ejemplo: true } }).turnos!.ejemplo, undefined, "la marca de ejemplo solo vale para clases");
});
