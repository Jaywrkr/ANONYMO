// De proyecto a caso (sistema/231): el borrador sale del proyecto, se corrige, necesita permiso y sale listo para la web.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "casos-"));
process.env.ANONYMO_PROYECTOS = dir;
delete process.env.ANTHROPIC_API_KEY;
const { armarCaso, casoBase, casoCompleto, casosDelEstudio, codigoCaso, crear, editarCaso, leerCaso, marcarCasoListo, partirNombre, planificar } = await import("../src/index.ts");

test("el nombre se parte en dos mitades legibles", () => {
  assert.deepEqual(partirNombre("Clínica Sol"), ["Clínica ", "Sol"]);
  assert.deepEqual(partirNombre("Coresolutions"), ["Coresol", "utions"]);
  assert.deepEqual(partirNombre("Casa del Lirio Azul"), ["Casa del ", "Lirio Azul"]);
});

test("el borrador de base de una web cuenta lo que se hizo, sin promesas ni cifras", () => {
  const c = casoBase("sol", { nombre: "Clínica Sol", tipo: "web", descripcion: "Web para una clínica dental.", rubro: "odontólogo", servicios: ["Web", "Reservas y pedidos"], web: "https://clinicasol.ec", conModulo: "turnos en línea", luz: ["#1FCF8F", "#0B5D5A"] });
  assert.equal(c.slug, "clinica-sol");
  assert.equal(c.sector, "Odontólogo · Ecuador");
  assert.match(c.texto, /turnos en línea/);
  assert.ok(!/\d+ ?%|más clientes|garantiz/i.test(c.texto));
  assert.equal(c.estado, "borrador");
  assert.equal(c.permiso, false);
  assert.ok(casoCompleto(c));
  assert.deepEqual(c.luz, ["#1FCF8F", "#0B5D5A"]);
});

test("de un proyecto: se arma, se corrige, pide permiso para quedar listo y da el código para la web", async () => {
  const pedido = { id: "marca-lirio", cliente: "Casa Lirio", tipo: "marca" as const, descripcion: "Identidad para un spa: logo, colores y aplicaciones", creado: new Date().toISOString() };
  crear(pedido, planificar(pedido, { tareas: ['4.vector'], preguntas: [] }));
  await assert.rejects(() => armarCaso("no-existe", "jay"), /no existe/);
  const c = await armarCaso("marca-lirio", "jay");
  assert.equal(c.origen, "base");
  assert.equal(`${c.a}${c.b}`, "Casa Lirio");
  assert.match(c.texto, /Identidad para un spa/);
  // Sin permiso no queda listo.
  assert.throws(() => marcarCasoListo("marca-lirio", true, "jay"), /autorizó/);
  const e = editarCaso("marca-lirio", { nombre: "Casa |Lirio", servicios: "Identidad, Aplicaciones\nGuía de marca", sector: "Bienestar · Ecuador", permiso: true, web: "https://casalirio.ec" }, "luna");
  assert.deepEqual([e.a, e.b], ["Casa ", "Lirio"]);
  assert.deepEqual(e.servicios, ["Identidad", "Aplicaciones", "Guía de marca"]);
  assert.equal(marcarCasoListo("marca-lirio", true, "luna").estado, "listo");
  // Un texto demasiado corto lo devuelve a incompleto.
  editarCaso("marca-lirio", { texto: "Muy corto." }, "luna");
  marcarCasoListo("marca-lirio", false, "luna");
  assert.throws(() => marcarCasoListo("marca-lirio", true, "luna"), /Le faltan partes/);
  // Volver a armarlo conserva el permiso y su dirección.
  editarCaso("marca-lirio", { slug: "lirio" }, "jay");
  const c2 = await armarCaso("marca-lirio", "jay");
  assert.equal(c2.permiso, true);
  assert.equal(c2.slug, "lirio");
  const codigo = codigoCaso(leerCaso("marca-lirio")!);
  assert.match(codigo, /slug: "lirio", a: "Casa ", b: "Lirio"/);
  assert.match(codigo, /hero: "\/trabajo\/lirio\.webp"/);
  assert.ok(casosDelEstudio().some((x) => x.id === "marca-lirio" && x.caso));
});
