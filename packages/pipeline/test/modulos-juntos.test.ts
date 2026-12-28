import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

process.env.ANONYMO_PROYECTOS = mkdtempSync(join(tmpdir(), "anonymo-juntos-"));
const { diasConTurnos, limpiarModulos, libresDelEquipo, mensajeTurno, pedirTurno, leerTurnos, ocupadosDe, vigentes, limpiarNotas, notaVigente, notaNueva, seccionDeNota, esSeccionNota, TOPE_NOTAS, buscarAyuda } = await import("../src/index.ts");

const LUNES = new Date("2027-01-04T15:00:00Z"); // lunes 10:00 en Ecuador
const HORARIO: [string, string][] = [["Lunes a sábado", "9:00 – 22:00"]];

test("varios módulos a la vez: una forma de reservar, y además catálogo y cotizador", () => {
  const m = limpiarModulos({
    turnos: { tipo: "clase", cada: 60, dias: 7, servicios: [{ nombre: "Funcional", minutos: 60, cupos: 12, horas: [[0, "18:30"]] }] },
    catalogo: { titulo: "Membresías", items: [{ nombre: "Mes libre", precio: 35 }] },
    cotizador: { titulo: "Plan a tu medida", base: 20, margen: 10, preguntas: [{ texto: "¿Cuántos días?", opciones: [{ nombre: "3", precio: 0 }, { nombre: "5", precio: 10 }] }] },
  });
  assert.deepEqual(Object.keys(m).sort(), ["catalogo", "cotizador", "turnos"], "los tres pasan juntos la limpieza");
  assert.equal(m.turnos!.tipo, "clase");
});

test("quiénes atienden: cada persona con su agenda, y «cualquiera» toma al primero libre", async () => {
  const t = limpiarModulos({ turnos: { bloquear: true, cada: 30, dias: 2, equipo: [" Leo ", "Mateo", "Leo", ""], servicios: [{ nombre: "Corte", minutos: 30 }] } }).turnos!;
  assert.deepEqual(t.equipo, ["Leo", "Mateo"], "sin repetidos ni vacíos");
  assert.equal(limpiarModulos({ turnos: { cada: 30, dias: 2, equipo: ["Leo"], servicios: [{ nombre: "Corte", minutos: 30 }] } }).turnos!.equipo, undefined, "uno solo no es equipo");
  assert.equal(limpiarModulos({ turnos: { tipo: "mesa", cada: 30, dias: 2, equipo: ["Leo", "Mateo"], servicios: [{ nombre: "Mesa", minutos: 90, cupos: 2 }] } }).turnos!.equipo, undefined, "el equipo es solo de los turnos con cita");
  assert.deepEqual(libresDelEquipo(["Leo", "Mateo", "Ana"], ["Mateo"]), ["Leo", "Ana"]);
  assert.deepEqual(libresDelEquipo(["Leo", "Mateo", "Ana"], ["Mateo", undefined]), ["Leo"], "una reserva vieja, sin persona, también ocupa a alguien");
  assert.deepEqual(libresDelEquipo(["Leo", "Mateo"], ["Leo"], "Leo"), []);
  const pide = (con?: string, hora = "11:00") => pedirTurno("web-equipo", t, HORARIO, { dia: "2027-1-4", hora, servicio: "Corte", con }, LUNES);
  assert.equal((await pide("Mateo")).con, "Mateo");
  const horas = async (con = "") => diasConTurnos(HORARIO, t, 30, LUNES, ocupadosDe(await leerTurnos("web-equipo"), LUNES), t.servicios[0], 2, con)[0]!.horas;
  assert.ok(!(await horas("Mateo")).includes("11:00") && (await horas("Leo")).includes("11:00") && (await horas()).includes("11:00"), "las 11:00 ya no están con Mateo, sí con Leo y con «cualquiera»");
  await assert.rejects(pide("Mateo"), /Mateo ya no tiene libre esa hora/);
  await assert.rejects(pide("Pepe"), /no está en la lista/);
  assert.equal((await pide()).con, "Leo", "«cualquiera» le toca a quien queda libre");
  assert.ok(!(await horas()).includes("11:00"), "con los dos ocupados, la hora se llena");
  await assert.rejects(pide(), /ya no está libre/);
  assert.deepEqual(vigentes(await leerTurnos("web-equipo"), LUNES).map((p) => p.con), ["Mateo", "Leo"], "el negocio ve con quién es cada turno");
  assert.match(mensajeTurno("Barbería Norte", "Corte", "Hoy", "11:00", "Juan", { con: "Mateo" }), /quiero un turno: Corte con Mateo, hoy a las 11:00\. Soy Juan\./);
  // Sin equipo, todo sigue como antes.
  const solo = limpiarModulos({ turnos: { bloquear: true, cada: 30, dias: 2, servicios: [{ nombre: "Corte", minutos: 30 }] } }).turnos!;
  assert.equal((await pedirTurno("web-solo", solo, HORARIO, { dia: "2027-1-4", hora: "11:00", servicio: "Corte", con: "Mateo" }, LUNES)).con, undefined);
});

test("partes propias: se limpian, llevan foto y botón, y vencen solas", () => {
  const suya = (f: string) => f.startsWith("/w/mi-web/img/");
  const n = notaNueva();
  assert.ok(/^[a-z]{6}$/.test(n.id) && esSeccionNota(seccionDeNota(n)) && !esSeccionNota("rubro-1") && !esSeccionNota("turnos"));
  const l = limpiarNotas([
    { id: "promoa", titulo: "  2x1   en enero ", texto: "Trae a alguien.\n\n\n\nVale de lunes a jueves.", foto: "/w/mi-web/img/mw-0123456789abcdef.webp", boton: { texto: "Quiero el 2x1", tipo: "whatsapp", valor: "Hola, quiero el 2x1" }, hasta: "2027-01-31" },
    { id: "novedad", titulo: "Nueva sede", texto: "Abrimos en el norte.", boton: { texto: "Cómo llegar", tipo: "enlace", valor: "https://maps.app.goo.gl/abc" } },
    { id: "sinboton", titulo: "Solo texto", texto: "Hola.", boton: { texto: "  ", tipo: "whatsapp" } },
  ], suya);
  assert.deepEqual(l[0], { id: "promoa", titulo: "2x1 en enero", texto: "Trae a alguien.\n\nVale de lunes a jueves.", foto: "/w/mi-web/img/mw-0123456789abcdef.webp", boton: { texto: "Quiero el 2x1", tipo: "whatsapp", valor: "Hola, quiero el 2x1" }, hasta: "2027-1-31" });
  assert.equal(l[2]!.boton, undefined, "un botón sin texto no es botón");
  assert.throws(() => limpiarNotas([{ id: "aaaa", titulo: "", texto: "x" }], suya), /necesita un título/);
  assert.throws(() => limpiarNotas([{ id: "aaaa", titulo: "Vacía", texto: "" }], suya), /está vacía/);
  assert.throws(() => limpiarNotas([{ id: "aaaa", titulo: "Ajena", texto: "x", foto: "/w/otra-web/img/mw-0123456789abcdef.webp" }], suya), /no se subió bien/);
  assert.throws(() => limpiarNotas([{ id: "aaaa", titulo: "Mala", texto: "x", boton: { texto: "Ir", tipo: "enlace", valor: "javascript:alert(1)" } }], suya), /https:\/\//);
  assert.throws(() => limpiarNotas([{ id: "rubro-1", titulo: "Id raro", texto: "x" }], suya), /no llegó bien/);
  assert.throws(() => limpiarNotas([{ id: "aaaa", titulo: "A", texto: "x" }, { id: "aaaa", titulo: "B", texto: "x" }], suya), /no llegó bien/);
  assert.throws(() => limpiarNotas(Array.from({ length: TOPE_NOTAS + 1 }, (_, i) => ({ id: `nota${"abcdefgh"[i]}`, titulo: "T", texto: "x" })), suya), /Hasta 6/);
  // Vence al día siguiente, con la hora de Ecuador.
  assert.equal(notaVigente({ hasta: "2027-1-4" }, LUNES), true);
  assert.equal(notaVigente({ hasta: "2027-1-4" }, new Date("2027-01-05T04:30:00Z")), true, "a las 23:30 del lunes en Ecuador todavía sale");
  assert.equal(notaVigente({ hasta: "2027-1-4" }, new Date("2027-01-05T06:00:00Z")), false);
  assert.equal(notaVigente({}, LUNES), true);
});

test("la ayuda sabe de las partes propias y de elegir con quién", () => {
  assert.equal(buscarAyuda("quiero una parte propia", false)[0]?.tema.id, "parte");
  assert.equal(buscarAyuda("somos varios barberos", false)[0]?.tema.id, "equipo");
});
