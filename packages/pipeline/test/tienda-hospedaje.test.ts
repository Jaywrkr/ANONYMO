import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

process.env.ANONYMO_PROYECTOS = mkdtempSync(join(tmpdir(), "anonymo-hospedaje-"));
const { grupoFotos, fotosDeRubro, esSector, SECTORES, COLOR_OFICIO, opcionesDe, plantillaRetirada, modulosDeMuestra, formaRecomendada, limpiarModulos, reservaInicial, estadiaNoSePuede, nochesDe, nochesEntre, fechaCorta, mensajeTurno, diasConTurnos, pedirTurno, leerTurnos, ocupadosDe, vigentes, cancelarTurno, negocioPropio } = await import("../src/index.ts");

const LUNES = new Date("2027-01-04T15:00:00Z"); // lunes 4 ene, 10:00 en Ecuador
const HORARIO: [string, string][] = [["Todos los días", "8:00 – 20:00"]];

test("tienda y hospedaje son rubros completos: grupo, fotos, color, diseño vigente y módulo", () => {
  assert.ok(esSector("tienda") && esSector("hospedaje") && SECTORES.length === 22);
  const casos: [string, string][] = [["tienda", "tienda"], ["tienda de ropa", "tienda"], ["boutique", "tienda"], ["zapatería", "tienda"], ["ferretería", "tienda"], ["floristería", "tienda"], ["hospedaje", "hospedaje"], ["hotel boutique", "hospedaje"], ["hostal", "hospedaje"], ["cabañas", "hospedaje"], ["hostería", "hospedaje"], ["glamping", "hospedaje"]];
  for (const [rubro, grupo] of casos) assert.equal(grupoFotos(rubro), grupo, rubro);
  // Los que ya existían no cambian de grupo.
  assert.deepEqual(["restaurante", "spa facial", "salón de belleza", "barbería", "taller mecánico", "vinoteca"].map((r) => grupoFotos(r)), ["restaurante", "spa", "belleza", "barberia", "taller", "restaurante"]);
  for (const g of ["tienda", "hospedaje"]) {
    assert.ok(fotosDeRubro(g).length >= 8, `${g}: con fotos`);
    assert.ok(fotosDeRubro(g).every((f: { url: string; autor: string }) => /^https:\/\/images\.unsplash\.com\/photo-\d{10,13}-[a-f0-9]{12}\?/.test(f.url) && f.autor), `${g}: fotos de Unsplash con su autor`);
    assert.match(COLOR_OFICIO[g]!, /^#[0-9A-F]{6}$/i);
    assert.ok(opcionesDe(g).length >= 1 && opcionesDe(g).every((p) => !plantillaRetirada(p)), `${g}: le toca un diseño vigente`);
  }
  const c = { servicios: ["Novedades", "Lo más pedido", "Regalos"], detalles: [] };
  const tienda = modulosDeMuestra("tienda", c);
  assert.ok(tienda.catalogo?.ejemplo && tienda.catalogo.items.length === 3 && tienda.catalogo.items.every((i) => i.precio > 0), "la muestra de una tienda nace con catálogo, con precios de ejemplo");
  const hotel = modulosDeMuestra("hospedaje", c).turnos!;
  assert.deepEqual([hotel.tipo, hotel.ejemplo, hotel.servicios.map((s) => [s.nombre, s.cupos, s.capacidad])], ["estadia", true, [["Habitación doble", 3, 2], ["Habitación familiar", undefined, 4]]], "la de un hospedaje, con reserva por noches de ejemplo");
  assert.deepEqual(limpiarModulos({ turnos: hotel }).turnos, { ...hotel, bloquear: true }, "y pasa la limpieza tal cual, contando");
  assert.deepEqual(["hostal en Baños", "cabañas", "tienda de ropa", "ferretería"].map(formaRecomendada), ["estadia", "estadia", "catalogo", "catalogo"]);
  assert.equal(negocioPropio({ nombre: "Hostal Sol", rubro: "hospedaje", telefono: "0995550101", ciudad: "Baños" }).rubro, "hospedaje", "y un hospedaje puede empezar solo por el enlace");
});

test("reserva por noches: fechas, capacidad, anticipación y días cerrados", () => {
  const t = limpiarModulos({ turnos: { tipo: "estadia", cada: 60, dias: 90, cerrado: ["2027-1-20"], servicios: [{ nombre: "Doble", cupos: 2, capacidad: 2, precio: 45 }, { nombre: "Familiar", capacidad: 5, precio: 0 }] } }).turnos!;
  assert.deepEqual(t.servicios, [{ nombre: "Doble", minutos: 1440, cupos: 2, capacidad: 2, precio: 45 }, { nombre: "Familiar", minutos: 1440, capacidad: 5 }], "cada habitación con cuántas hay, para cuántos y su precio; sin precio no se guarda");
  assert.equal(t.dias, 90, "se puede reservar con meses de anticipación");
  assert.deepEqual(diasConTurnos(HORARIO, t, 1440, LUNES), [], "por noches no hay horas que ofrecer");
  assert.deepEqual(nochesDe("2027-1-30", 3), ["2027-1-30", "2027-1-31", "2027-2-1"], "las noches cruzan de mes");
  assert.deepEqual([nochesEntre("2027-1-9", "2027-1-11"), nochesEntre("2027-1-9", "2027-1-9"), nochesEntre("2027-3-13", "2027-3-15")], [2, 0, 2]);
  assert.equal(fechaCorta("2027-1-9"), "sáb 9 ene");
  const doble = t.servicios[0]!;
  const no = (llegada: string, noches: number, personas: number, oc = {}) => estadiaNoSePuede(t, doble, llegada, noches, personas, oc, LUNES);
  assert.equal(no("2027-1-9", 2, 2), undefined);
  assert.equal(no("2027-1-4", 1, 1), undefined, "se puede llegar hoy");
  assert.match(no("2027-1-3", 1, 2)!, /ya pasó/);
  assert.match(no("2027-1-9", 0, 2)!, /llegada y tu salida/);
  assert.match(no("2027-1-9", 31, 2)!, /hasta 30 noches/);
  assert.match(no("2027-4-10", 2, 2)!, /hasta con 90 días/);
  assert.match(no("2027-1-9", 2, 3)!, /Doble es para hasta 2 personas/);
  assert.match(no("2027-1-19", 3, 2)!, /El mié 20 ene no recibimos/);
  const una = { "2027-1-10": [[0, 1440, "Doble"]] }, dos = { "2027-1-10": [[0, 1440, "Doble"], [0, 1440, "Doble"]] }, otra = { "2027-1-10": [[0, 1440, "Familiar"], [0, 1440, "Familiar"]] };
  assert.equal(no("2027-1-9", 2, 2, una), undefined, "con una de dos tomada, todavía hay");
  assert.match(no("2027-1-9", 2, 2, dos)!, /Doble ya no está libre la noche del dom 10 ene/);
  assert.equal(no("2027-1-9", 1, 2, dos), undefined, "salir el 10 no ocupa la noche del 10");
  assert.equal(no("2027-1-9", 2, 2, otra), undefined, "lo de otra habitación no cuenta");
  assert.equal(mensajeTurno("Hostal Sol", "Doble", "sáb 9 ene", "", "Ana", { tipo: "estadia", personas: 2, noches: 2, salida: "lun 11 ene" }), "Hola Hostal Sol, quiero reservar: Doble, del sáb 9 ene al lun 11 ene (2 noches), para 2 personas. Soy Ana. ¿Me la confirman?");
  assert.equal(reservaInicial("estadia", { servicios: [], detalles: [] }).dias, 180);
});

test("en el servidor: las noches se llenan, la estadía en curso sigue vigente y se cancela con su llave", async () => {
  const t = limpiarModulos({ turnos: { tipo: "estadia", bloquear: true, cada: 60, dias: 90, servicios: [{ nombre: "Cabaña", cupos: 1, capacidad: 4, precio: 80 }] } }).turnos!;
  const pide = (dia: string, noches: number, personas = 2, ahora = LUNES) => pedirTurno("web-cabana", t, HORARIO, { dia, hora: "15:00", servicio: "Cabaña", nombre: "Ana", personas, noches }, ahora);
  const a = await pide("2027-01-09", 2);
  assert.deepEqual([a.dia, a.noches, a.personas, !!a.llave], ["2027-1-9", 2, 2, true]);
  assert.deepEqual(Object.keys(ocupadosDe(await leerTurnos("web-cabana"), LUNES)).sort(), ["2027-1-10", "2027-1-9"], "ocupa la noche del 9 y la del 10, no la del 11");
  await assert.rejects(pide("2027-1-10", 1), /Cabaña ya no está libre la noche del dom 10 ene/);
  await assert.rejects(pide("2027-1-8", 2), /la noche del sáb 9 ene/);
  await assert.rejects(pide("2027-1-11", 1, 6), /hasta 4 personas/);
  assert.equal((await pide("2027-1-11", 3, 4)).noches, 3, "el día que el otro sale, entra el siguiente");
  assert.equal((await pide("2027-1-8", 1)).dia, "2027-1-8", "y la noche anterior también se puede");
  // El domingo 10, a mitad de la primera estadía, sigue en la lista y sigue ocupando esa noche.
  const domingo = new Date("2027-01-10T17:00:00Z");
  assert.ok(vigentes(await leerTurnos("web-cabana"), domingo).some((p) => p.id === a.id), "una estadía en curso sigue vigente");
  assert.ok(ocupadosDe(await leerTurnos("web-cabana"), domingo)["2027-1-10"]?.length === 1);
  await cancelarTurno("web-cabana", a.id, a.llave!, LUNES);
  assert.equal((await pide("2027-1-9", 2)).noches, 2, "cancelada, sus noches vuelven a estar libres");
});

// sistema/254: veterinaria, inmobiliaria, cursos y arreglos a domicilio.
test("los cuatro rubros de sistema/254 tienen grupo, fotos, color, módulo y planes propios", async () => {
  const { grupoFotos, FOTOS_RUBRO } = await import("../src/prospectos/fotos-rubro.ts");
  const { COLOR_OFICIO } = await import("../src/prospectos/paleta.ts");
  const { formaRecomendada, modulosDeMuestra } = await import("../src/prospectos/modulos.ts");
  const { planesDeRubro, negocioDe } = await import("../src/prospectos/planes-rubro.ts");
  const esperado: Record<string, [string, string]> = { veterinaria: ["veterinaria", "turnos"], inmobiliaria: ["inmobiliaria", "turnos"], academia: ["cursos", "clase"], "técnico a domicilio": ["domicilio", "cotizador"] };
  for (const [rubro, [grupo, forma]] of Object.entries(esperado)) {
    assert.ok(esSector(rubro), rubro);
    assert.equal(grupoFotos(rubro), grupo);
    assert.equal(FOTOS_RUBRO[grupo]!.length, 10);
    assert.ok(COLOR_OFICIO[grupo]);
    assert.equal(formaRecomendada(rubro), forma);
    assert.notEqual(negocioDe(rubro), "tu negocio");
    assert.equal(planesDeRubro(rubro).length, 4);
  }
  // Los que ya existían no cambian de grupo.
  assert.equal(grupoFotos("clínica dental"), "odontologia");
  assert.equal(grupoFotos("hamburguesas a domicilio"), "comida");
  assert.equal(grupoFotos("taller mecánico"), "taller");
  assert.equal(grupoFotos("academia de box"), "cursos");
  assert.equal(grupoFotos("gimnasio"), "gimnasio");
  assert.equal(modulosDeMuestra("cursos", { servicios: ["Inglés"], detalles: [] }).turnos?.tipo, "clase");
  assert.ok(modulosDeMuestra("domicilio", { servicios: ["Plomería"], detalles: [] }).cotizador);
});
