// El contenido del cliente (sistema/228): su banco sale de su estrategia y de sus datos, se corrige, se muestra y él marca lo publicado.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "contenido-"));
process.env.ANONYMO_PROYECTOS = dir;
delete process.env.ANTHROPIC_API_KEY;
const { bancoBase, contenidoCompleto, estrategiaBase, pielesDeContenido, temasDeContenido, contraste, paletaMuestra, FORMATOS_PIEZA } = await import("../src/index.ts");

const datos = { nombre: "Clínica Sol", rubro: "odontólogo", ciudad: "Loja", servicios: ["Limpieza", "Ortodoncia", "Blanqueamiento"], resenas: 48, estrellas: 4.8, opiniones: [{ texto: "Me atendieron con mucha paciencia y me explicaron todo antes de empezar. Volvería sin dudarlo.", autor: "María P." }] };

test("el banco base sale de la estrategia y de los datos reales, sin mostrarse al cliente", () => {
  const e = estrategiaBase(datos);
  const b = bancoBase(e, datos);
  assert.ok(contenidoCompleto(b));
  assert.equal(b.visible, false);
  assert.equal(b.origen, "base");
  const temas = temasDeContenido(b).map((t) => t.tema);
  for (const t of e.temas) assert.ok(temas.includes(t.nombre), `tiene piezas de «${t.nombre}»`);
  for (const t of e.temas) assert.equal(b.piezas.filter((p) => p.tema === t.nombre).length, 3);
  assert.deepEqual(b.piezas.filter((p) => p.tema === "Tus mensajes").map((p) => p.titular), e.mensajes);
  const resena = b.piezas.find((p) => p.formato === "resena");
  assert.match(resena!.titular, /mucha paciencia/);
  assert.deepEqual(resena!.lineas, ["María P."]);
  assert.deepEqual(b.piezas.find((p) => p.tema === "Lo que haces")!.lineas, ["Limpieza", "Ortodoncia", "Blanqueamiento"]);
  assert.match(b.piezas.find((p) => p.formato === "invitacion")!.titular, /Escríbenos/);
  assert.equal(new Set(b.piezas.map((p) => p.id)).size, b.piezas.length);
  for (const p of b.piezas) { assert.ok(FORMATOS_PIEZA.includes(p.formato)); assert.ok(!/[«»]/.test(p.titular), p.titular); assert.ok(p.texto.length > 10, p.titular); }
});

test("cada rubro tiene su banco, y un tema que no es de su rubro igual tiene su portada", () => {
  for (const rubro of ["psicóloga", "spa facial", "estudio de pilates", "abogado"]) {
    const e = estrategiaBase({ ...datos, rubro });
    const b = bancoBase(e, { ...datos, rubro });
    assert.ok(b.piezas.length >= 16, `${rubro}: ${b.piezas.length}`);
  }
  const e = estrategiaBase(datos);
  e.temas[0] = { nombre: "Nuestros pacientes", idea: "Historias cortas.", ejemplo: "«La primera visita de Tomás.»" };
  const b = bancoBase(e, datos);
  const suyas = b.piezas.filter((p) => p.tema === "Nuestros pacientes");
  assert.equal(suyas.length, 1);
  assert.equal(suyas[0]!.titular, "La primera visita de Tomás.");
});

test("con turnos, la invitación es a pedir turno", () => {
  const d = { ...datos, modulos: { turnos: { servicios: [{ nombre: "Limpieza", minutos: 30 }], cada: 30, dias: 7 } } };
  assert.match(bancoBase(estrategiaBase(d), d).piezas.find((p) => p.formato === "invitacion")!.titular, /turno/);
});

test("las tres pieles salen de sus colores y la letra siempre se lee", () => {
  for (const color of ["#0B5D5A", "#F2C94C", "#111111", "#F4EFE9", "#7A1E46"]) {
    for (const piel of pielesDeContenido({ paleta: paletaMuestra("sonrisa", "salud", color) })) {
      assert.ok(contraste(piel.fondo, piel.tinta) >= 4.5, `${color}: ${piel.fondo} con ${piel.tinta}`);
      assert.ok(contraste(piel.fondo, piel.vivo) >= 3, `${color}: acento ${piel.vivo} sobre ${piel.fondo}`);
    }
  }
});

// Con un proyecto de verdad en disco: armar, corregir, mostrar, publicar y volver a armar.
const { armarContenido, armarEstrategia, editarPieza, leerContenido, marcarPublicada, mostrarContenido, quitarPieza, MINIMO_PIEZAS } = await import("../src/index.ts");
const { mkdirSync, writeFileSync } = await import("node:fs");

function proyecto(id: string) {
  const ahora = new Date().toISOString();
  mkdirSync(join(dir, id, "miweb"), { recursive: true });
  writeFileSync(join(dir, id, "miweb", "estado.json"), JSON.stringify({ base: 0, negocio: "Clínica Sol", activa: true, plan: "autonomo", paginas: {}, asistente: { activo: false, preguntas: [] }, historia: [], creado: ahora, actualizado: ahora, plantilla: { prospecto: "x", fotos: [], contenido: { ...datos, detalles: [], horario: [], plantilla: "sonrisa", paleta: paletaMuestra("sonrisa", "salud", "#0B5D5A") } } }));
}

test("sin estrategia no hay contenido; con ella se arma, se corrige, se muestra y el cliente marca lo publicado", async () => {
  proyecto("sol");
  await assert.rejects(() => armarContenido("sol", "jay"), /Primero hay que armar su estrategia/);
  await armarEstrategia("sol", "jay");
  const b = await armarContenido("sol", "jay");
  assert.equal(b.version, 1);
  assert.equal(b.visible, false);
  assert.ok(b.piezas.length >= 16);
  const i = b.piezas.findIndex((p) => p.formato === "lista");
  const una = b.piezas[i]!;
  // El cliente todavía no lo ve: no puede marcar nada.
  assert.throws(() => marcarPublicada("sol", una.id, true), /todavía no está listo/);
  // Corregir una pieza.
  assert.equal(editarPieza("sol", una.id, { titular: "«Qué se siente, de verdad»", lineas: "Uno\nDos\n\nTres" }, "luna").piezas[i]!.titular, "Qué se siente, de verdad");
  assert.deepEqual(leerContenido("sol")!.piezas[i]!.lineas, ["Uno", "Dos", "Tres"]);
  assert.throws(() => editarPieza("sol", una.id, { lineas: "Solo uno" }, "luna"), /al menos dos puntos/);
  assert.throws(() => editarPieza("sol", "no-existe", { titular: "x" }, "luna"), /ya no está/);
  // Mostrar y publicar.
  assert.equal(mostrarContenido("sol", true, "jay").visible, true);
  assert.ok(marcarPublicada("sol", una.id, true).piezas[i]!.publicada);
  assert.equal(marcarPublicada("sol", una.id, false).piezas[i]!.publicada, undefined);
  marcarPublicada("sol", una.id, true);
  // Volver a armar: sube la versión, el cliente lo sigue viendo y lo publicado no se pierde.
  const b2 = await armarContenido("sol", "jay");
  assert.equal(b2.version, 2);
  assert.equal(b2.visible, true);
  assert.ok(b2.piezas.some((p) => p.id === una.id && p.publicada));
  assert.equal(new Set(b2.piezas.map((p) => p.id)).size, b2.piezas.length);
});

test("si quedan muy pocas piezas, deja de mostrarse", async () => {
  proyecto("luna");
  await armarEstrategia("luna", "jay");
  let b = await armarContenido("luna", "jay");
  mostrarContenido("luna", true, "jay");
  for (const p of b.piezas.slice(MINIMO_PIEZAS - 1)) b = quitarPieza("luna", p.id, "jay");
  assert.equal(b.piezas.length, MINIMO_PIEZAS - 1);
  assert.equal(b.visible, false);
  assert.throws(() => mostrarContenido("luna", true, "jay"), /muy pocas piezas/);
});
