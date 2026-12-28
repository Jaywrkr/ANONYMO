import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "anonymo-autoservicio-"));
process.env.ANONYMO_PROYECTOS = dir;
const { anotarComprobanteMiWeb, cambiarPlan, cobroDe, confirmarPaso, contenidoMuestra, crear, crearWebDePlantilla, leerMiWeb, mesesSinCobro, PASOS_RECORRIDO, planificar, primerMes, publicarAutoservicio, recorridoDe, conIva, PLANES } = await import("../src/index.ts");

const nueva = (id: string, sola = true, rubro = "abogado") => {
  const p = { id: `p-${id}`, nombre: "Estudio Vega", rubro, ciudad: "Cuenca", direccion: "Calle 1", estado: "nuevo", agregado: "", actualizado: "" };
  const pedido = { id, cliente: "Estudio Vega", tipo: "web" as const, descripcion: "x", creado: new Date().toISOString() };
  crear(pedido, planificar(pedido, { tareas: ["4.vector"], preguntas: [] }));
  return crearWebDePlantilla(id, { prospecto: p.id, contenido: contenidoMuestra(p as never), fotos: [] }, sola ? "cliente" : "jay", sola);
};

test("la web que arma el negocio nace en borrador, con su guía de siete pasos y sin nada confirmado", () => {
  const e = nueva("sola-1");
  assert.equal(e.activa, false);
  assert.deepEqual(e.autoservicio?.pasos, []);
  assert.equal(e.historia.at(-1)!.quien, "cliente");
  const r = recorridoDe(e);
  assert.equal(r.total, 7);
  assert.equal(r.hechos, 0);
  assert.equal(r.sigue, "nombre");
  assert.equal(r.puedePagar, false);
  assert.deepEqual(PASOS_RECORRIDO.filter((p) => p.opcional).map((p) => p.id), ["fotos", "color"]);
  // La que hace el equipo no lleva guía.
  assert.equal(nueva("equipo-1", false).autoservicio, undefined);
  assert.throws(() => confirmarPaso("equipo-1", "nombre"), /no se arma con la guía/);
});

test("cada paso guarda lo suyo y queda confirmado; lo obligatorio no se salta vacío", () => {
  nueva("sola-2");
  let e = confirmarPaso("sola-2", "nombre", { nombre: "Vega Abogados", bajada: "Defendemos lo tuyo.", telefono: "099 000 0000" } as never);
  assert.equal(e.plantilla!.contenido.nombre, "Vega Abogados");
  assert.equal(e.plantilla!.contenido.telefono, undefined, "el paso del nombre no toca el teléfono");
  assert.throws(() => confirmarPaso("sola-2", "contacto", { direccion: "Av. Solano 1-23" }), /tu WhatsApp/);
  assert.throws(() => confirmarPaso("sola-2", "contacto", { telefono: "hola" }), /solo lleva números/);
  e = confirmarPaso("sola-2", "contacto", { telefono: "099 123 4567", direccion: "Av. Solano 1-23" });
  assert.equal(e.plantilla!.contenido.telefono, "099 123 4567");
  // Dejar el horario de ejemplo tal cual lo vuelve suyo: él dijo que está bien.
  const ejemplo = e.plantilla!.contenido.horario;
  assert.ok(!e.plantilla!.contenido.horarioReal);
  e = confirmarPaso("sola-2", "horario", { horario: ejemplo });
  assert.equal(e.plantilla!.contenido.horarioReal, true);
  assert.throws(() => confirmarPaso("sola-2", "servicios", { servicios: [] }), /al menos un servicio/);
  e = confirmarPaso("sola-2", "servicios", { servicios: [{ nombre: "Divorcios", detalle: "Desde USD 300" }] });
  assert.deepEqual(e.plantilla!.contenido.servicios, ["Divorcios"]);
  // Los opcionales se confirman sin tocar nada.
  e = confirmarPaso("sola-2", "fotos");
  assert.throws(() => confirmarPaso("sola-2", "color", { color: "rojo" }), /no es válido/);
  e = confirmarPaso("sola-2", "color", { color: "#0a7d5a" });
  assert.equal(e.plantilla!.contenido.color, "#0A7D5A");
  // Confirmar dos veces no lo cuenta dos veces.
  e = confirmarPaso("sola-2", "color");
  assert.deepEqual(e.autoservicio!.pasos, ["nombre", "contacto", "horario", "servicios", "fotos", "color"]);
  const r = recorridoDe(e);
  assert.equal(r.sigue, "plan");
  assert.equal(r.puedePagar, true);
  assert.throws(() => confirmarPaso("sola-2", "plan"), /no existe/);
  assert.throws(() => confirmarPaso("sola-2", "plantilla"), /no existe/);
});

test("elige su plan antes de publicar, paga su primer mes y al confirmarlo su web sale en vivo", () => {
  nueva("sola-3");
  for (const [p, c] of [["nombre", {}], ["contacto", { telefono: "099 123 4567" }], ["horario", { horario: [["Lunes a viernes", "9:00 a 18:00"]] }], ["servicios", { servicios: [{ nombre: "Contratos", detalle: "" }] }], ["fotos", {}], ["color", {}]] as const) confirmarPaso("sola-3", p, c as never);
  let e = cambiarPlan("sola-3", "presencia", "cliente");
  assert.match(e.historia.at(-1)!.que, /Eligió el plan Presencia/);
  assert.throws(() => cambiarPlan("sola-3", "tienda", "cliente"), /todavía no se puede contratar/);
  const dia = new Date("2027-01-10T15:00:00Z");
  assert.deepEqual(primerMes(e, dia), { mes: "2027-01", monto: conIva(PLANES.presencia.precio) });
  e = anotarComprobanteMiWeb("sola-3", "comprobantes/x.jpg", ["2027-01"], "abc", "Subió el comprobante de su primer mes");
  assert.equal(recorridoDe(e).esperaPago, true);
  assert.equal(recorridoDe(e).hechos, 7);
  assert.equal(cobroDe(e, dia), undefined, "en borrador no hay mensualidad que cobrar");
  e = publicarAutoservicio("sola-3", "luna", { monto: 23 }, dia);
  assert.equal(e.activa, true);
  assert.equal(e.publicada, dia.toISOString());
  assert.equal(e.comprobante, undefined);
  assert.equal(e.pagos!["2027-01"]!.monto, 23);
  assert.equal(e.asistente.activo, false, "Presencia no trae asistente");
  assert.match(e.historia.at(-1)!.que, /su web salió en vivo \(plan Presencia\)/);
  assert.throws(() => publicarAutoservicio("sola-3", "luna"), /ya está en vivo/);
  assert.throws(() => confirmarPaso("sola-3", "nombre"), /ya está en línea/);
});

test("la que arma él paga desde el segundo mes; la que hacemos nosotros trae tres incluidos", () => {
  const sola = leerMiWeb("sola-3")!;
  assert.equal(mesesSinCobro(sola), 1);
  // Publicada el 10 de enero: el 20 de enero no debe nada; el 8 de febrero ya le avisa la del 10 de febrero.
  assert.equal(cobroDe(sola, new Date("2027-01-20T15:00:00Z")), undefined);
  const c = cobroDe(sola, new Date("2027-02-08T15:00:00Z"));
  assert.deepEqual(c?.meses, ["2027-02"]);
  assert.equal(c?.vence, "2027-02-10");
  const equipo = { ...sola, autoservicio: undefined };
  assert.equal(mesesSinCobro(equipo), 3);
  assert.equal(cobroDe(equipo, new Date("2027-02-08T15:00:00Z")), undefined);
  assert.deepEqual(cobroDe(equipo, new Date("2027-04-08T15:00:00Z"))?.meses, ["2027-04"]);
});

test("con plan que trae asistente, sale encendido al publicar", () => {
  nueva("sola-4");
  cambiarPlan("sola-4", "atencion", "cliente");
  assert.equal(publicarAutoservicio("sola-4", "jay").asistente.activo, true);
});

test("un negocio llega solo por el enlace, y el que perdió su panel se encuentra por su WhatsApp (sistema/248)", async () => {
  const { negocioPropio, porTelefono, propiosDeHoy } = await import("../src/index.ts");
  const ahora = new Date("2027-01-04T15:00:00Z");
  const p = negocioPropio({ nombre: "  Estudio   Sol ", rubro: "Estudio de pilates y yoga", telefono: "099-555 0101", ciudad: "Loja" }, ahora);
  assert.deepEqual([p.nombre, p.rubro, p.ciudad, p.telefono, p.propio, p.prueba, p.resenas, p.direccion, p.por], ["Estudio Sol", "estudio de pilates y yoga", "Loja", "099555 0101", true, undefined, 0, "", "cliente"], "sin reseñas ni dirección inventadas, y no es de prueba");
  assert.match(p.id, /^solo-[a-z0-9]+$/);
  assert.throws(() => negocioPropio({ nombre: "Ab", rubro: "gimnasio", telefono: "0995550101", ciudad: "Loja" }), /nombre de tu negocio/);
  assert.throws(() => negocioPropio({ nombre: "Estudio Sol", rubro: "ropa", telefono: "0995550101", ciudad: "Loja" }), /a qué te dedicas/);
  assert.throws(() => negocioPropio({ nombre: "Estudio Sol", rubro: "gimnasio", telefono: "0995", ciudad: "Loja" }), /WhatsApp/);
  assert.throws(() => negocioPropio({ nombre: "Estudio Sol", rubro: "gimnasio", telefono: "0995550101", ciudad: "" }), /ciudad/);
  const lista = { actualizado: "", firma: "", prospectos: { [p.id]: { ...p, proyecto: "estudio-sol" }, otro: { ...negocioPropio({ nombre: "Otro negocio", rubro: "gimnasio", telefono: "098 111 2222", ciudad: "Loja" }, ahora), id: "otro" } } } as never;
  assert.equal(propiosDeHoy(lista, ahora), 2);
  assert.equal(propiosDeHoy(lista, new Date("2027-01-05T15:00:00Z")), 0);
  assert.deepEqual(porTelefono(lista, "+593 99 555 0101").map((x: { id: string }) => x.id), [p.id], "lo encuentra con o sin el código del país");
  assert.deepEqual(porTelefono(lista, "098 111 2222"), [], "quien no tiene web todavía no tiene panel que pedir");
  assert.deepEqual(porTelefono(lista, "0101"), [], "con pocos números no busca");
});
