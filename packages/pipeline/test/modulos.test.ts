// Los módulos de la web Unmake (sistema/150): Turnos, Catálogo con pedido y Cotizador.
import "./preparar.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { activarMiWeb, contenidoMuestra, crear, crearWebDePlantilla, diasConTurnos, estimarCotizacion, guardarPlantilla, limpiarModulos, mensajeCotizacion, mensajePedido, mensajeTurno, moduloInicial, planificar, type Prospecto } from "../src/index.ts";

// Cuenca es UTC-5. 2026-12-01 es martes; 15:00 UTC son las 10:00.
const HORARIO: [string, string][] = [["Lunes a viernes", "9:00 – 13:00 y 15:00 – 19:00"], ["Sábado", "9:00 – 12:00"]];

test("turnos: hoy sin horas pasadas, sin domingo, y el servicio tiene que alcanzar antes de cerrar", () => {
  const d = diasConTurnos(HORARIO, { cada: 30, dias: 7 }, 60, new Date("2026-12-01T15:00:00Z"));
  assert.equal(d[0]!.etiqueta, "Hoy");
  assert.equal(d[0]!.horas[0], "10:30", "a las 10:00 lo primero es 10:30 (media hora de margen)");
  assert.ok(!d[0]!.horas.includes("12:30"), "un servicio de 1 hora no entra a las 12:30 si cierra a las 13:00");
  assert.ok(d[0]!.horas.includes("15:00") && d[0]!.horas.at(-1) === "18:00");
  assert.equal(d[1]!.etiqueta, "Mañana");
  assert.equal(d[1]!.horas[0], "9:00");
  assert.ok(!d.some((x) => x.etiqueta.startsWith("dom")), "el domingo no abre");
  assert.deepEqual(d.find((x) => x.etiqueta.startsWith("sáb"))!.horas, ["9:00", "9:30", "10:00", "10:30", "11:00"]);
  assert.match(mensajeTurno("Barbería El Filo", "Corte", "Mañana", "9:00", "Ana"), /quiero un turno: Corte, mañana a las 9:00\. Soy Ana\./);
});

test("catálogo: el pedido suma el total y lo que no tiene precio va a consultar", () => {
  const items = [{ nombre: "Pan de yuca", precio: 0.35 }, { nombre: "Torta", precio: 18 }, { nombre: "Pedido especial", precio: 0 }];
  const r = mensajePedido("Panadería Sol", items, { 0: 10, 1: 1, 2: 1 }, "");
  assert.equal(r.total, 21.5);
  assert.match(r.texto, /10 × Pan de yuca \(USD 3,50\)/);
  assert.match(r.texto, /Pedido especial \(a consultar\)/);
  assert.match(r.texto, /Total: USD 21,50/);
});

test("cotizador: da un rango, no un precio cerrado, redondeado a 5", () => {
  const c = { titulo: "¿Cuánto cuesta?", base: 100, margen: 10, preguntas: [{ texto: "¿Qué evento?", opciones: [{ nombre: "Boda", precio: 400 }, { nombre: "Cumpleaños", precio: 150 }] }, { texto: "¿Cuántas horas?", opciones: [{ nombre: "4 h", precio: 0 }, { nombre: "8 h", precio: 300 }] }] };
  assert.deepEqual(estimarCotizacion(c, [0, 1]), { desde: 720, hasta: 880, suma: 800 });
  assert.match(mensajeCotizacion("Foto Andes", c, [0, 1], "Luis"), /¿Qué evento\? Boda[\s\S]*entre USD 720 y USD 880[\s\S]*Soy Luis/);
});

test("los módulos se revisan: sin servicios no hay turnos, y lo vacío no se guarda", () => {
  assert.throws(() => limpiarModulos({ turnos: { servicios: [], cada: 30, dias: 7 } }), /al menos un servicio/);
  assert.throws(() => limpiarModulos({ turnos: { servicios: [{ nombre: "Corte", minutos: 30 }], cada: 30, dias: 40 } }), /Días hacia adelante/);
  assert.deepEqual(limpiarModulos({ catalogo: { titulo: "", items: [{ nombre: "Café", precio: 2, detalle: "", grupo: "" }, { nombre: "", precio: 1 }] } }), { catalogo: { titulo: "Pide aquí", items: [{ nombre: "Café", precio: 2, detalle: undefined, grupo: undefined }] } });
  assert.equal(moduloInicial("catalogo", { servicios: ["Corte"], detalles: ["Desde USD 8,50"] }).items[0]!.precio, 8.5, "el precio sale del detalle si lo tiene");
});

test("en su web: el módulo lo activa el cliente si su plan lo trae, uno a la vez; el estudio puede siempre", () => {
  const p = { id: "mod-prueba", nombre: "Barbería Módulos", rubro: "barbería", ciudad: "Cuenca", direccion: "Calle 1", estado: "cliente", agregado: "", actualizado: "", telefono: "099 555 0009" } as Prospecto;
  const pedido = { id: "web-modulos", cliente: "Barbería Módulos", tipo: "web" as const, descripcion: "x", creado: new Date().toISOString() };
  crear(pedido, planificar(pedido, { tareas: ["4.vector"], preguntas: [] }));
  crearWebDePlantilla(pedido.id, { prospecto: p.id, contenido: contenidoMuestra(p), fotos: [] }, "jay");
  const catalogo = { titulo: "Precios", items: [{ nombre: "Corte", precio: 8 }] };
  const turnos = { servicios: [{ nombre: "Corte", minutos: 30 }], cada: 30, dias: 7 };
  // Con Atención no hay módulo: le dice en qué plan viene.
  activarMiWeb(pedido.id, "jay", "atencion");
  assert.throws(() => guardarPlantilla(pedido.id, { modulos: { catalogo } }, "cliente"), /viene en el plan Negocio/);
  // Con Negocio lo enciende él mismo, cambia sus precios y lo apaga.
  activarMiWeb(pedido.id, "jay", "negocio");
  let e = guardarPlantilla(pedido.id, { modulos: { catalogo } }, "cliente");
  assert.equal(e.plantilla?.contenido.modulos?.catalogo?.items[0]?.precio, 8, "el cliente enciende su módulo");
  e = guardarPlantilla(pedido.id, { modulos: { catalogo: { ...catalogo, items: [{ nombre: "Corte", precio: 9 }] } } }, "cliente");
  assert.equal(e.plantilla?.contenido.modulos?.catalogo?.items[0]?.precio, 9, "y cambia su precio");
  // Desde sistema/255 el plan trae un módulo: lo cambia por otro, pero el segundo es un extra que enciende el equipo.
  assert.throws(() => guardarPlantilla(pedido.id, { modulos: { catalogo, turnos } as never }, "cliente"), /Tu plan trae un módulo/);
  e = guardarPlantilla(pedido.id, { modulos: { turnos } as never }, "cliente");
  assert.deepEqual(Object.keys(e.plantilla?.contenido.modulos ?? {}), ["turnos"], "lo cambia por otro él mismo");
  e = guardarPlantilla(pedido.id, { modulos: { catalogo, turnos } as never }, "jay");
  assert.deepEqual(Object.keys(e.plantilla?.contenido.modulos ?? {}).sort(), ["catalogo", "turnos"], "el equipo enciende el segundo");
  e = guardarPlantilla(pedido.id, { modulos: { catalogo: { ...catalogo, items: [{ nombre: "Corte", precio: 10 }] }, turnos } as never }, "cliente");
  assert.equal(e.plantilla?.contenido.modulos?.catalogo?.items[0]?.precio, 10, "y con dos, el cliente los sigue editando");
  e = guardarPlantilla(pedido.id, { modulos: {} }, "cliente");
  assert.equal(e.plantilla?.contenido.modulos, undefined, "y lo apaga");
  // El estudio puede encender lo que haga falta, con cualquier plan: eso se cotiza aparte.
  activarMiWeb(pedido.id, "jay", "presencia");
  e = guardarPlantilla(pedido.id, { modulos: { catalogo } }, "luna");
  assert.ok(e.plantilla?.contenido.modulos?.catalogo);
  e = guardarPlantilla(pedido.id, { modulos: { catalogo: { ...catalogo, items: [{ nombre: "Corte", precio: 10 }] } } }, "cliente");
  assert.equal(e.plantilla?.contenido.modulos?.catalogo?.items[0]?.precio, 10, "lo que ya tiene encendido lo sigue editando, aunque su plan no lo traiga");
});

test("turnos bloqueados: una hora pedida no se ofrece a nadie más, ni las que se cruzan, hasta liberarla", async () => {
  const { pedirTurno, liberarTurno, leerTurnos, ocupadosDe, vigentes } = await import("../src/index.ts");
  const t = { servicios: [{ nombre: "Corte", minutos: 30 }, { nombre: "Color", minutos: 90 }], cada: 30, dias: 7, bloquear: true };
  const ahora = new Date("2026-12-01T15:00:00Z"); // martes 10:00 en Cuenca
  const id = `turnos-${Date.now()}`;
  const manana = diasConTurnos(HORARIO, t, 30, ahora)[1]!;
  await pedirTurno(id, t, HORARIO, { dia: manana.clave, hora: "9:00", servicio: "Color", nombre: "Ana" }, ahora);
  await assert.rejects(() => pedirTurno(id, t, HORARIO, { dia: manana.clave, hora: "9:00", servicio: "Corte" }, ahora), /ya no está libre/, "la misma hora, no");
  await assert.rejects(() => pedirTurno(id, t, HORARIO, { dia: manana.clave, hora: "10:00", servicio: "Corte" }, ahora), /ya no está libre/, "un Color de 90 min ocupa hasta las 10:30");
  await assert.rejects(() => pedirTurno(id, t, HORARIO, { dia: manana.clave, hora: "9:15", servicio: "Corte" }, ahora), /ya no está libre/, "una hora que la web no ofrece, tampoco");
  await assert.rejects(() => pedirTurno(id, t, HORARIO, { dia: manana.clave, hora: "11:00", servicio: "Masaje" }, ahora), /no está en la lista/);
  const libres = diasConTurnos(HORARIO, t, 30, ahora, ocupadosDe(await leerTurnos(id), ahora))[1]!.horas;
  assert.ok(!libres.includes("9:00") && !libres.includes("10:00") && libres.includes("10:30"), "la web ya no ofrece 9:00 ni 10:00");
  const l = await leerTurnos(id);
  assert.equal(vigentes(l, ahora)[0]!.nombre, "Ana");
  await liberarTurno(id, l.pedidos[0]!.id, ahora);
  assert.equal(vigentes(await leerTurnos(id), ahora).length, 0);
  await pedirTurno(id, t, HORARIO, { dia: manana.clave, hora: "9:00", servicio: "Corte" }, ahora);
});

test("la muestra trae el módulo de su rubro: turnos al odontólogo, catálogo a la hamburguesería, cotizador a la carpintería", () => {
  const muestra = (rubro: string) => contenidoMuestra({ id: `m-${rubro}`, nombre: `Negocio ${rubro}`, rubro, ciudad: "Cuenca", direccion: "Calle 1", estado: "nuevo", agregado: "", actualizado: "" } as Prospecto).modulos;
  assert.ok(muestra("odontólogo")?.turnos && !muestra("odontólogo")?.catalogo);
  assert.ok(muestra("barbería")?.turnos);
  const comida = muestra("hamburguesas");
  assert.ok(comida?.catalogo?.ejemplo && comida.catalogo.items.every((x) => x.precio > 0), "con precios de ejemplo, que la web dice que son de ejemplo");
  const taller = muestra("carpintería");
  assert.ok(taller?.cotizador?.ejemplo && taller.cotizador.preguntas.length === 2);
});
