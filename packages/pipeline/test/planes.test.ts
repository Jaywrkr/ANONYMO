import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "anonymo-planes-"));
process.env.ANONYMO_PROYECTOS = dir;
const { estadoDeTexto, activarMiWeb, cambiarPlan, contenidoSegunPlan, planDeNacimiento, contenidoMuestra, crear, crearWebDePlantilla, guardarAsistente, leerMiWeb, ORDEN_PLANES, planCon, PLANES, planificar, planVigente } = await import("../src/index.ts");

test("son cuatro planes, cada uno trae lo del anterior y ninguno incluye trabajo nuestro", () => {
  assert.deepEqual(ORDEN_PLANES, ["presencia", "atencion", "negocio", "tienda"]);
  const escalon = (k: (typeof ORDEN_PLANES)[number]) => [!!PLANES[k].asistente, PLANES[k].atencion, PLANES[k].modulo, PLANES[k].pago].filter(Boolean).length;
  const precios = ORDEN_PLANES.map((k) => PLANES[k].precio);
  assert.deepEqual([...precios].sort((a, b) => a - b), precios, "el precio sube con el plan");
  for (let i = 1; i < ORDEN_PLANES.length; i++) assert.ok(escalon(ORDEN_PLANES[i]!) > escalon(ORDEN_PLANES[i - 1]!), `${ORDEN_PLANES[i]} trae más que el anterior`);
  for (const k of ORDEN_PLANES) {
    assert.equal(PLANES[k].editaCliente, true, "en todos el cliente cambia su web");
    assert.ok(!PLANES[k].incluye.some((x) => /nosotros|hacemos|te lo cambiamos/i.test(x)), `${k} no promete trabajo nuestro`);
  }
  assert.equal(PLANES.tienda.disponible, false, "Tienda no se vende hasta tener cobro en línea");
  assert.deepEqual([planCon("asistente"), planCon("atencion"), planCon("modulo"), planCon("pago")], ["atencion", "atencion", "negocio", "tienda"]);
});

test("los planes de antes se leen con su nombre de hoy", () => {
  assert.deepEqual(["cuidado", "autonomo", "pro", "negocio", "raro", undefined].map(planVigente), ["presencia", "atencion", "negocio", "negocio", "presencia", "presencia"]);
  const id = "web-vieja";
  mkdirSync(join(dir, id, "miweb"), { recursive: true });
  writeFileSync(join(dir, id, "miweb", "estado.json"), JSON.stringify({ base: 0, negocio: "Vieja", activa: true, plan: "autonomo", paginas: {}, asistente: { activo: false, preguntas: [] }, historia: [], creado: "", actualizado: "" }));
  assert.equal(leerMiWeb(id)?.plan, "atencion");
  // La web pública lee el archivo directo de la nube: pasa por la misma traducción, o un plan viejo la rompería.
  assert.equal(estadoDeTexto(JSON.stringify({ plan: "pro", historia: [] })).plan, "negocio");
  assert.ok(PLANES[estadoDeTexto(JSON.stringify({ plan: "cuidado" })).plan]);
});

test("el cliente cambia su plan él mismo: sube, baja y nada se borra", () => {
  const p = { id: "plan-prueba", nombre: "Spa Planes", rubro: "spa", ciudad: "Cuenca", direccion: "Calle 1", estado: "cliente", agregado: "", actualizado: "", telefono: "099 555 0010" };
  const pedido = { id: "web-planes", cliente: "Spa Planes", tipo: "web" as const, descripcion: "x", creado: new Date().toISOString() };
  crear(pedido, planificar(pedido, { tareas: ["4.vector"], preguntas: [] }));
  crearWebDePlantilla(pedido.id, { prospecto: p.id, contenido: contenidoMuestra(p as never), fotos: [] }, "jay");
  assert.throws(() => cambiarPlan(pedido.id, "negocio", "cliente"), /no está en vivo/);
  activarMiWeb(pedido.id, "jay", "presencia");
  assert.throws(() => guardarAsistente(pedido.id, { activo: true, preguntas: [{ pregunta: "¿Horario?", respuesta: "9 a 6" }] }, "cliente"), /desde el plan Atención/);
  let e = cambiarPlan(pedido.id, "atencion", "cliente");
  assert.equal(e.plan, "atencion");
  assert.match(e.historia.at(-1)!.que, /Subió su plan de Presencia a Atención/);
  assert.equal(e.historia.at(-1)!.quien, "cliente");
  guardarAsistente(pedido.id, { activo: true, preguntas: [{ pregunta: "¿Horario?", respuesta: "9 a 6" }] }, "cliente");
  e = cambiarPlan(pedido.id, "presencia", "cliente");
  assert.match(e.historia.at(-1)!.que, /Bajó su plan de Atención a Presencia/);
  assert.equal(e.asistente.preguntas.length, 1, "sus respuestas no se borran al bajar");
  const n = e.historia.length;
  assert.equal(cambiarPlan(pedido.id, "presencia", "cliente").historia.length, n, "elegir el mismo plan no anota nada");
  assert.throws(() => cambiarPlan(pedido.id, "tienda", "cliente"), /todavía no se puede contratar/);
  assert.throws(() => cambiarPlan(pedido.id, "oro", "cliente"), /no existe/);
});

test("el módulo sale en su web solo si su plan lo trae, y la web nace con el plan de lo que hace", () => {
  const c = { nombre: "Spa", modulos: { turnos: { servicios: [{ nombre: "Masaje", minutos: 60 }], cada: 30, dias: 7 } } };
  assert.equal(contenidoSegunPlan(c, "negocio").modulos, c.modulos);
  assert.equal(contenidoSegunPlan(c, "atencion").modulos, undefined);
  assert.ok(c.modulos.turnos, "sin tocar el original: nada se borra");
  assert.equal(planDeNacimiento(c as never), "negocio");
  assert.equal(planDeNacimiento({}), "atencion");
  assert.equal(planDeNacimiento({ modulos: {} }), "atencion");
});
