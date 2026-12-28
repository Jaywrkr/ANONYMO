// La web Unmake (sistema/138): la misma plantilla de la muestra, con los datos del negocio.
import "./preparar.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { activarMiWeb, contenidoMuestra, crear, crearWebDePlantilla, hoySegun, leerMiWeb, planificar, type Prospecto } from "../src/index.ts";

const p: Prospecto = { id: "lugar-web", nombre: "Barbería El Filo", rubro: "barbería", ciudad: "Cuenca", direccion: "Calle Larga 1-23", resenas: 50, estrellas: 4.9, telefono: "099 111 2222", estado: "cliente", agregado: "", actualizado: "",
  horario: ["Monday: 9:00 AM – 7:00 PM", "Tuesday: 9:00 AM – 7:00 PM", "Wednesday: 9:00 AM – 7:00 PM", "Thursday: 9:00 AM – 7:00 PM", "Friday: 9:00 AM – 7:00 PM", "Saturday: 9:00 AM – 1:00 PM", "Sunday: Closed"] };

test("la web sale de la muestra, en borrador, y se pone en vivo sin que el equipo construya nada", () => {
  const pedido = { id: "web-plantilla-prueba", cliente: "Barbería El Filo", tipo: "web" as const, descripcion: "x", creado: new Date().toISOString() };
  crear(pedido, planificar(pedido, { tareas: ["4.vector"], preguntas: [] }));
  const id = pedido.id;
  const c = contenidoMuestra(p);
  const e = crearWebDePlantilla(id, { prospecto: p.id, contenido: c, fotos: ["https://images.unsplash.com/photo-1"] }, "jay");
  assert.equal(e.activa, false, "queda en borrador");
  assert.equal(e.plantilla?.contenido.plantilla, c.plantilla, "con la misma plantilla que vio");
  assert.throws(() => crearWebDePlantilla(id, { prospecto: p.id, contenido: c, fotos: [] }, "jay"), /ya tiene su web/);
  const v = activarMiWeb(id, "luna", "atencion");
  assert.equal(v.activa, true);
  assert.equal(leerMiWeb(id)?.plantilla?.prospecto, p.id);
  assert.match(v.historia.at(-1)!.que, /Puso su web en vivo/);
});

test("«hoy» sale del horario agrupado, el día que sea", () => {
  const h: [string, string][] = [["Lunes a viernes", "9:00 – 19:00"], ["Sábado", "9:00 – 13:00"]];
  // 2026-12-01 es martes; 2026-12-05 sábado; 2026-12-06 domingo (mediodía en Cuenca).
  assert.equal(hoySegun(h, new Date("2026-12-01T17:00:00Z")), "9:00 – 19:00");
  assert.equal(hoySegun(h, new Date("2026-12-05T17:00:00Z")), "9:00 – 13:00");
  assert.equal(hoySegun(h, new Date("2026-12-06T17:00:00Z")), "Cerrado");
});

test("el cliente cambia su web por partes, se publica al guardar y se deshace", async () => {
  const { guardarPlantilla, deshacerMiWeb } = await import("../src/index.ts");
  const pedido = { id: "web-plantilla-panel", cliente: "Barbería El Filo", tipo: "web" as const, descripcion: "x", creado: new Date().toISOString() };
  crear(pedido, planificar(pedido, { tareas: ["4.vector"], preguntas: [] }));
  const id = pedido.id;
  crearWebDePlantilla(id, { prospecto: p.id, contenido: contenidoMuestra(p), fotos: ["https://images.unsplash.com/a", "https://images.unsplash.com/b"] }, "jay");
  activarMiWeb(id, "jay", "presencia");
  // Desde sistema/242 todos los planes son de autoservicio: con Presencia el cliente ya cambia su web.
  assert.equal(guardarPlantilla(id, { aviso: "Hola" }, "cliente").plantilla?.aviso, "Hola");
  activarMiWeb(id, "jay", "atencion");
  let e = guardarPlantilla(id, { aviso: "Cerrado el lunes por feriado", servicios: [{ nombre: "Corte clásico", detalle: "USD 8" }, { nombre: "Barba", detalle: "USD 5" }] }, "cliente");
  assert.equal(e.plantilla?.aviso, "Cerrado el lunes por feriado");
  assert.deepEqual(e.plantilla?.contenido.servicios, ["Corte clásico", "Barba"]);
  assert.equal(e.plantilla?.contenido.propia, true, "los servicios ya no son de ejemplo");
  assert.match(e.historia.at(-1)!.que, /Cambió los servicios, el aviso|Cambió el aviso|servicios/);
  e = guardarPlantilla(id, { color: "#1E5BC6", fotos: ["https://images.unsplash.com/b", `/w/${id}/img/mw-0123456789abcdef.webp`, "https://otro.com/x.jpg"] }, "cliente");
  assert.equal(e.plantilla?.contenido.color, "#1E5BC6");
  assert.deepEqual(e.plantilla?.fotos, ["https://images.unsplash.com/b", `/w/${id}/img/mw-0123456789abcdef.webp`], "solo sus fotos o las que ya tenía");
  assert.throws(() => guardarPlantilla(id, { telefono: "llámame" }, "cliente"), /solo lleva números/);
  assert.throws(() => guardarPlantilla(id, { aviso: "Cerrado el lunes por feriado" }, "cliente"), /nada distinto/);
  e = deshacerMiWeb(id, "cliente");
  assert.equal(e.plantilla?.contenido.color, contenidoMuestra(p).color, "deshacer vuelve al color de antes");
  assert.equal(e.plantilla?.aviso, "Cerrado el lunes por feriado", "y deja lo anterior");
  e = guardarPlantilla(id, { horario: [["Lunes a sábado", "9:00 – 19:00"]], telefono: "099 999 0000" }, "luna");
  assert.equal(e.plantilla?.contenido.horarioReal, true);
  assert.equal(e.historia.at(-1)!.quien, "luna");
});

test("el estudio ordena las secciones y cambia la plantilla; el cliente solo esconde o muestra (sistema/191)", async () => {
  const { guardarPlantilla } = await import("../src/index.ts");
  const pedido = { id: "web-plantilla-secciones", cliente: "Barbería El Filo", tipo: "web" as const, descripcion: "x", creado: new Date().toISOString() };
  crear(pedido, planificar(pedido, { tareas: ["4.vector"], preguntas: [] }));
  const id = pedido.id;
  crearWebDePlantilla(id, { prospecto: p.id, contenido: contenidoMuestra(p), fotos: [] }, "jay");
  activarMiWeb(id, "jay", "atencion");
  // Desde sistema/248 el cliente ordena sus partes y elige entre los diseños de su rubro; uno de otro rubro, solo el estudio.
  const { opcionesDe, ORDEN_PLANTILLAS } = await import("../src/index.ts");
  const suyas = opcionesDe(contenidoMuestra(p).rubro);
  const ajena = ORDEN_PLANTILLAS.find((x: string) => !suyas.includes(x as never))!;
  assert.throws(() => guardarPlantilla(id, { plantilla: ajena as never }, "cliente"), /no es de tu rubro/);
  assert.deepEqual(guardarPlantilla(id, { secciones: { orden: ["ubicacion", "servicios"], ocultas: [] } }, "cliente").plantilla?.contenido.secciones, { orden: ["ubicacion", "servicios"], ocultas: [] }, "el cliente ordena sus partes");
  const otra = suyas.find((x) => x !== contenidoMuestra(p).plantilla);
  if (otra) {
    const cambiada = guardarPlantilla(id, { plantilla: otra }, "cliente").plantilla!.contenido;
    assert.deepEqual([cambiada.plantilla, cambiada.secciones], [otra, undefined], "elige otro diseño de su rubro y el orden vuelve al de ese diseño");
    guardarPlantilla(id, { plantilla: contenidoMuestra(p).plantilla }, "jay");
  } else guardarPlantilla(id, { secciones: { orden: [], ocultas: [] } }, "jay");
  // El cliente esconde y vuelve a mostrar una sección; la portada y el cierre no se esconden, ni él ni el estudio.
  let e = guardarPlantilla(id, { secciones: { orden: [], ocultas: ["equipo"] } }, "cliente");
  assert.deepEqual(e.plantilla?.contenido.secciones, { orden: [], ocultas: ["equipo"] });
  assert.throws(() => guardarPlantilla(id, { secciones: { orden: [], ocultas: ["portada"] } }, "cliente"), /siempre se ven/);
  assert.throws(() => guardarPlantilla(id, { secciones: { orden: [], ocultas: ["cierre"] } }, "jay"), /siempre se ven/);
  e = guardarPlantilla(id, { secciones: { orden: [], ocultas: [] } }, "cliente");
  assert.equal(e.plantilla?.contenido.secciones, undefined, "mostrarla de nuevo la deja como estaba");
  e = guardarPlantilla(id, { secciones: { orden: ["ubicacion", "portada"], ocultas: ["equipo"] } }, "jay");
  assert.deepEqual(e.plantilla?.contenido.secciones, { orden: ["ubicacion", "portada"], ocultas: ["equipo"] });
  e = guardarPlantilla(id, { secciones: { orden: ["ubicacion", "portada"], ocultas: [] } }, "cliente");
  assert.deepEqual(e.plantilla?.contenido.secciones?.ocultas, [], "con el orden del estudio, el cliente también muestra");
  // Plantilla y orden en el mismo guardado: queda el orden nuevo, no se descarta.
  e = guardarPlantilla(id, { plantilla: "navaja", secciones: { orden: ["portada", "ubicacion", "preguntas"], ocultas: ["equipo"] } }, "jay");
  assert.equal(e.plantilla?.contenido.plantilla, "navaja");
  assert.deepEqual(e.plantilla?.contenido.secciones?.orden, ["portada", "ubicacion", "preguntas"]);
  // Solo la plantilla: el orden viejo se descarta (era de otra plantilla).
  e = guardarPlantilla(id, { plantilla: "noche" }, "jay");
  assert.equal(e.plantilla?.contenido.secciones, undefined);
  assert.throws(() => guardarPlantilla(id, { plantilla: "no-existe" as never }, "jay"), /no existe/);
});

test("el asistente de la web Unmake se enciende sin respuestas escritas: ya sabe sus datos", async () => {
  const { guardarAsistente } = await import("../src/index.ts");
  const pedido = { id: "web-plantilla-asistente", cliente: "Barbería El Filo", tipo: "web" as const, descripcion: "x", creado: new Date().toISOString() };
  crear(pedido, planificar(pedido, { tareas: ["4.vector"], preguntas: [] }));
  crearWebDePlantilla(pedido.id, { prospecto: p.id, contenido: contenidoMuestra(p), fotos: [] }, "jay");
  activarMiWeb(pedido.id, "jay", "atencion");
  const e = guardarAsistente(pedido.id, { activo: true, preguntas: [] }, "cliente");
  assert.equal(e.asistente.activo, true);
});

test("el asistente no contesta con una respuesta que solo comparte una palabra", async () => {
  const { responderAsistente } = await import("../src/index.ts");
  const P = [{ pregunta: "¿Aceptan tarjeta?", respuesta: "Sí, todas." }];
  assert.equal(responderAsistente(P, "aceptan mascotas"), undefined);
  assert.equal(responderAsistente(P, "aceptan tarjeta de crédito?")?.respuesta, "Sí, todas.");
});

test("su dominio propio: se limpia, es de una sola web y se puede soltar", async () => {
  const { limpiarDominio, unirDominio, leerDominios } = await import("../src/index.ts");
  assert.equal(limpiarDominio("https://www.ClinicaSol.com/inicio"), "clinicasol.com");
  assert.equal(limpiarDominio("clinica sol"), undefined);
  assert.equal(limpiarDominio("algo.unmake.studio"), undefined, "nunca un dominio de Unmake");
  await unirDominio("web-a", "clinicasol.com");
  await assert.rejects(unirDominio("web-b", "clinicasol.com"), /ya es de otra web/);
  await unirDominio("web-a", "clinicasol.ec");
  assert.deepEqual(await leerDominios(), { "clinicasol.ec": "web-a" }, "al cambiar, suelta el anterior");
  await unirDominio("web-a", null);
  assert.deepEqual(await leerDominios(), {});
});

test("negocio de prueba: con el WhatsApp de Jay o Luna, marcado y con lo mínimo para recorrer todo", async () => {
  const { negocioDePrueba, contenidoMuestra: cm } = await import("../src/index.ts");
  const x = negocioDePrueba({ nombre: "Barbería Prueba Unmake", rubro: "Spa facial", telefono: "099 123 4567" }, "jay");
  assert.equal(x.prueba, true);
  assert.match(x.id, /^prueba-/);
  assert.equal(x.rubro, "spa facial");
  assert.ok(cm(x).horarioReal, "con horario, para probar el «abierto hoy»");
  assert.throws(() => negocioDePrueba({ nombre: "Ba", rubro: "spa facial", telefono: "099 123 4567" }, "jay"), /nombre/);
  assert.throws(() => negocioDePrueba({ nombre: "Barbería X", rubro: "spa facial", telefono: "123" }, "jay"), /WhatsApp/);
});

test("el consultorio sube sus casos de antes y después: solo fotos suyas y siempre en pares (sistema/190)", async () => {
  const { guardarPlantilla, deshacerMiWeb } = await import("../src/index.ts");
  const pedido = { id: "web-plantilla-casos", cliente: "Barbería El Filo", tipo: "web" as const, descripcion: "x", creado: new Date().toISOString() };
  crear(pedido, planificar(pedido, { tareas: ["4.vector"], preguntas: [] }));
  const id = pedido.id;
  crearWebDePlantilla(id, { prospecto: p.id, contenido: contenidoMuestra(p), fotos: ["https://images.unsplash.com/a"] }, "jay");
  activarMiWeb(id, "jay", "atencion");
  const f = (n: string) => `/w/${id}/img/mw-${n.repeat(16)}.jpg`;
  let e = guardarPlantilla(id, { antesDespues: [[f("a"), f("b")]] }, "cliente");
  assert.deepEqual(e.plantilla?.contenido.antesDespues, [[f("a"), f("b")]]);
  assert.match(e.historia.at(-1)!.que, /antes y después/);
  assert.throws(() => guardarPlantilla(id, { antesDespues: [[f("a"), ""]] }, "cliente"), /foto de antes y su foto de después/, "un caso sin su después no se guarda");
  assert.throws(() => guardarPlantilla(id, { antesDespues: [[`/w/otro-negocio/img/mw-${"c".repeat(16)}.jpg`, f("b")]] }, "cliente"), /foto de antes/, "ni con fotos de otro negocio");
  assert.throws(() => guardarPlantilla(id, { antesDespues: Array(5).fill([f("a"), f("b")]) }, "cliente"), /Hasta 4/);
  e = guardarPlantilla(id, { antesDespues: [] }, "cliente");
  assert.equal(e.plantilla?.contenido.antesDespues, undefined, "sin casos vuelve la ilustración");
  e = deshacerMiWeb(id, "cliente");
  assert.deepEqual(e.plantilla?.contenido.antesDespues, [[f("a"), f("b")]], "y se deshace");
});

test("las secciones de listas se guardan como bloques: el cliente pone sus precios y vuelve al ejemplo si quiere (sistema/194)", async () => {
  const { guardarPlantilla, deshacerMiWeb, limpiarBloque } = await import("../src/index.ts");
  const pedido = { id: "web-plantilla-bloques", cliente: "Gimnasio Prueba", tipo: "web" as const, descripcion: "x", creado: new Date().toISOString() };
  crear(pedido, planificar(pedido, { tareas: ["4.vector"], preguntas: [] }));
  const id = pedido.id;
  crearWebDePlantilla(id, { prospecto: p.id, contenido: contenidoMuestra(p), fotos: [] }, "jay");
  activarMiWeb(id, "jay", "atencion");
  const planes = { titulo: "Planes", filas: [["Mensual", "USD 40", "al mes", "Todo · Clases"], ["", "", "", ""]], destacado: 0 };
  let e = guardarPlantilla(id, { bloques: { "rubro-1": planes } }, "cliente");
  assert.deepEqual(e.plantilla?.contenido.bloques?.["rubro-1"], { titulo: "Planes", filas: [["Mensual", "USD 40", "al mes", "Todo · Clases"]], destacado: 0 }, "la fila vacía no se guarda y no queda la nota de ejemplo");
  assert.match(e.historia.at(-1)!.que, /Planes/);
  assert.throws(() => guardarPlantilla(id, { bloques: { "rubro-1": { titulo: "", filas: [] } } }, "cliente"), /título/);
  assert.throws(() => guardarPlantilla(id, { bloques: { "rubro-1": { titulo: "x", filas: Array(13).fill(["a"]) } } }, "cliente"), /Hasta 12 filas/);
  assert.throws(() => guardarPlantilla(id, { bloques: { "rubro-1": { titulo: "x", filas: [[{ malo: 1 }]] } } as never }, "cliente"), /texto/);
  assert.throws(() => guardarPlantilla(id, { bloques: { "../otro": planes } }, "cliente"), /no existe/);
  assert.throws(() => limpiarBloque({ titulo: "x", filas: [["a".repeat(200)]] }, "x"), /máximo 160/);
  e = guardarPlantilla(id, { bloques: { "rubro-1": null } }, "cliente");
  assert.equal(e.plantilla?.contenido.bloques, undefined, "null la devuelve al ejemplo");
  e = deshacerMiWeb(id, "cliente");
  assert.equal(e.plantilla?.contenido.bloques?.["rubro-1"]?.filas[0]?.[1], "USD 40", "y se deshace");
});

test("«Quién atiende» solo acepta fotos subidas a su propia web (sistema/204)", async () => {
  const { guardarPlantilla } = await import("../src/index.ts");
  const pedido = { id: "web-plantilla-equipo", cliente: "Consultorio Prueba", tipo: "web" as const, descripcion: "x", creado: new Date().toISOString() };
  crear(pedido, planificar(pedido, { tareas: ["4.vector"], preguntas: [] }));
  const id = pedido.id;
  crearWebDePlantilla(id, { prospecto: p.id, contenido: contenidoMuestra(p), fotos: [] }, "jay");
  activarMiWeb(id, "jay", "atencion");
  const foto = `/w/${id}/img/mw-0123456789abcdef.webp`;
  const e = guardarPlantilla(id, { bloques: { equipo: { titulo: "Quién te atiende", filas: [["Dra. Ana Pérez", "Odontóloga", "Doce años", foto], ["Dr. Luis Mora", "Ortodoncista", "", ""]] } } }, "cliente");
  assert.equal(e.plantilla?.contenido.bloques?.equipo?.filas[0]?.[3], foto);
  for (const mala of ["https://otro.com/a.jpg", "/w/otro-cliente/img/mw-0123456789abcdef.webp", "javascript:alert(1)"]) {
    assert.throws(() => guardarPlantilla(id, { bloques: { equipo: { titulo: "Quién", filas: [["Ana", "", "", mala]] } } }, "cliente"), /se sube desde el editor/, mala);
  }
});
