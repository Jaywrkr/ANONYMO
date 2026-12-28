import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

process.env.ANONYMO_PROYECTOS = mkdtempSync(join(tmpdir(), "anonymo-lohacemos-"));
const { LO_HACEMOS, pedidosPara, pedidoPanel, servicioOferta, OFERTA, PLANES, ORDEN_PLANES, pedirDesdePanel, pedidosDe, ponerPrecio, marcarRespondido, aceptarVenta, cosasDeVentas, totalesVenta, ventaPorToken } = await import("../src/index.ts");

const lista = () => ({ actualizado: "", ventas: {} as Record<string, never> });

test("la lista existe, cada cosa entra por un servicio de la oferta y ningún plan la incluye", () => {
  assert.ok(LO_HACEMOS.length >= 8);
  for (const x of LO_HACEMOS) {
    assert.ok(servicioOferta(x.servicio), `${x.id} entra por un servicio que existe`);
    assert.ok(x.para.length <= 120 && !/Jay|Luna|Cuenca/.test(x.nombre + x.para), `${x.id}: corto y sin nombres propios`);
  }
  // Lo que es un servicio de la oferta cuesta lo mismo que en la oferta: un solo lugar para el precio.
  const p = pedidosPara(false);
  assert.equal(p.find((x) => x.id === "fotos")!.precio, servicioOferta("fotos")!.precio);
  assert.equal(p.find((x) => x.id === "contenido")!.texto, `USD ${servicioOferta("contenido")!.precio} + IVA al mes`);
  assert.equal(p.find((x) => x.id === "otra")!.texto, "Te lo cotizamos");
  // Dejarle la web lista solo se ofrece mientras la arma; un cambio puntual, solo con la web en línea.
  assert.ok(!p.some((x) => x.id === "web-lista") && p.some((x) => x.id === "cambio"));
  const g = pedidosPara(true);
  assert.ok(g.some((x) => x.id === "web-lista") && !g.some((x) => x.id === "cambio"));
  assert.equal(g.find((x) => x.id === "web-lista")!.precio, OFERTA.web.precio);
  for (const k of ORDEN_PLANES) assert.ok(!PLANES[k].incluye.some((x) => /sesión de fotos|cambio puntual|te la dejamos/i.test(x)));
});

test("un pedido del panel entra a Ventas como propuesta sin responder, con su nombre y su precio", () => {
  const l = lista();
  const dia = new Date("2027-01-12T15:00:00Z");
  const { venta: v, nueva } = pedirDesdePanel(l as never, { item: "carga", proyecto: "cafe-lento", cliente: "Café Lento", ficha: "cafe-lento", celular: "099 111 2222", nota: "  Tengo la carta   en PDF. " }, dia);
  assert.equal(nueva, true);
  assert.equal(v.estado, "propuesta");
  assert.equal(v.lineas[0]!.nombre, "Cargar tu menú o tus productos");
  assert.equal(v.lineas[0]!.precio, pedidoPanel("carga")!.precio);
  assert.equal(v.nota, "Tengo la carta en PDF.");
  assert.deepEqual(v.pedido, { item: "carga", proyecto: "cafe-lento", cuando: dia.toISOString(), nota: "Tengo la carta en PDF." });
  assert.match(v.historial[0]!.que, /Lo pidió desde su panel/);
  assert.equal(totalesVenta(v).unaVez, 40);
  // Pedir lo mismo otra vez no crea otra venta.
  const otra = pedirDesdePanel(l as never, { item: "carga", proyecto: "cafe-lento", cliente: "Café Lento" }, dia);
  assert.equal(otra.nueva, false);
  assert.equal(otra.venta.id, v.id);
  assert.equal(Object.keys(l.ventas).length, 1);
  // Otra web sí puede pedir lo mismo, y una cosa que no existe no entra.
  assert.equal(pedirDesdePanel(l as never, { item: "carga", proyecto: "otra-web", cliente: "Otra" }, dia).nueva, true);
  assert.throws(() => pedirDesdePanel(l as never, { item: "regalo", proyecto: "cafe-lento", cliente: "Café Lento" }, dia), /no está en la lista/);
  assert.deepEqual(pedidosDe(l as never, "cafe-lento").map((x) => x.pedido!.item), ["carga"]);
});

test("en la semana sale «responder su pedido» hasta que se le escribe; después, el seguimiento normal", () => {
  const l = lista();
  const dia = new Date("2027-01-12T15:00:00Z");
  const { venta: v } = pedirDesdePanel(l as never, { item: "fotos", proyecto: "cafe-lento", cliente: "Café Lento" }, dia);
  let c = cosasDeVentas(l as never, "2027-01-12");
  assert.deepEqual(c.map((x) => x.texto), ["Responder su pedido: Sesión de fotos"]);
  assert.equal(c[0]!.quien, servicioOferta("fotos")!.responsable);
  marcarRespondido(v, "luna", new Date("2027-01-12T18:00:00Z"));
  assert.deepEqual(cosasDeVentas(l as never, "2027-01-13"), []);
  c = cosasDeVentas(l as never, "2027-01-15");
  assert.deepEqual(c.map((x) => x.texto), ["Preguntarle por su propuesta"]);
  aceptarVenta(v, "cliente", new Date("2027-01-16T15:00:00Z"));
  assert.ok(v.pasos.length > 0 && v.pasos.every((p) => p.servicio === "fotos"), "aceptada, trae los pasos de la sesión de fotos");
});

test("lo que se cotiza no se puede dar por respondido sin precio", () => {
  const l = lista();
  const { venta: v } = pedirDesdePanel(l as never, { item: "otra", proyecto: "cafe-lento", cliente: "Café Lento", nota: "Una inauguración" });
  assert.equal(v.pedido!.cotizar, true);
  assert.equal(v.lineas[0]!.precio, 0);
  assert.match(cosasDeVentas(l as never)[0]!.texto, /^Cotizar y responder su pedido: Otra cosa/);
  assert.throws(() => marcarRespondido(v, "jay"), /ponle precio/);
  assert.equal(ventaPorToken(l as never, v.token), undefined, "sin precio, su enlace no abre ninguna propuesta");
  assert.throws(() => ponerPrecio(v, 0, "jay"), /precio en dólares/);
  ponerPrecio(v, 320, "jay");
  assert.equal(v.lineas[0]!.precio, 320);
  assert.equal(v.pedido!.cotizar, undefined);
  assert.equal(ventaPorToken(l as never, v.token)?.id, v.id);
  marcarRespondido(v, "jay");
  assert.ok(v.pedido!.respondido);
});
