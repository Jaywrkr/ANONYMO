// La estrategia del cliente (sistema/227): la base de su rubro con sus datos, corregirla y decidir si el cliente la ve.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "estrategia-"));
process.env.ANONYMO_PROYECTOS = dir;
delete process.env.ANTHROPIC_API_KEY;
const { armarEstrategia, camposEstrategia, editarEstrategia, estrategiaBase, estrategiaCompleta, grupoDeRubro, leerEstrategia, mostrarEstrategia, textoEstrategia } = await import("../src/index.ts");

const datos = { nombre: "Clínica Sol", rubro: "odontólogo", ciudad: "Loja", servicios: ["Limpieza", "Ortodoncia", "Blanqueamiento"], resenas: 48, estrellas: 4.8 };

test("cada rubro cae en su grupo", () => {
  assert.equal(grupoDeRubro("psicóloga"), "psicologia");
  assert.equal(grupoDeRubro("Odontólogo"), "odontologia");
  assert.equal(grupoDeRubro("spa facial"), "estetica");
  assert.equal(grupoDeRubro("estudio de pilates y yoga"), "movimiento");
  assert.equal(grupoDeRubro("taller mecánico"), "otro");
});

test("la base sale completa, con el nombre y los datos del negocio, y sin mostrarse al cliente", () => {
  const e = estrategiaBase(datos);
  assert.ok(estrategiaCompleta(e));
  assert.match(e.esencia, /Clínica Sol/);
  assert.equal(e.publico.length, 3);
  assert.equal(e.mensajes.length, 3);
  assert.match(e.canales[1]!.para, /48 reseñas y 4.8 estrellas/);
  assert.match(e.primeros[0]!, /Responder todas las reseñas/);
  assert.equal(e.origen, "base");
  assert.equal(e.visible, false);
  for (const g of ["psicóloga", "spa facial", "estudio de pilates y yoga", "abogado"]) assert.ok(estrategiaCompleta(estrategiaBase({ ...datos, rubro: g })), g);
});

test("sin reseñas, lo primero es conseguirlas; con turnos, la acción es pedir turno", () => {
  const e = estrategiaBase({ ...datos, resenas: 0, modulos: { turnos: { servicios: [{ nombre: "Limpieza", minutos: 30 }], cada: 30, dias: 7 } } });
  assert.match(e.primeros[0]!, /Pedir una reseña/);
  assert.match(e.canales[0]!.para, /pedir turno/);
  assert.match(e.canales[1]!.para, /Te faltan reseñas/);
});

test("armar, corregir y mostrar: se guarda, sube de versión y lo incompleto no se muestra", async () => {
  const id = "cliente-estrategia";
  mkdirSync(join(dir, id, "miweb"), { recursive: true });
  const ahora = new Date().toISOString();
  writeFileSync(join(dir, id, "miweb", "estado.json"), JSON.stringify({ base: 0, negocio: "Clínica Sol", activa: true, plan: "autonomo", paginas: {}, asistente: { activo: false, preguntas: [] }, historia: [], creado: ahora, actualizado: ahora, plantilla: { prospecto: "x", fotos: [], contenido: { ...datos, detalles: [], horario: [], plantilla: "sonrisa" } } }));
  await assert.rejects(() => armarEstrategia("no-existe", "jay"), /todavía no tiene su web/);
  const e1 = await armarEstrategia(id, "jay");
  assert.equal(e1.version, 1);
  assert.equal(e1.origen, "base");
  assert.equal(leerEstrategia(id)?.negocio, "Clínica Sol");

  mostrarEstrategia(id, true, "luna");
  assert.equal(leerEstrategia(id)?.visible, true);
  const e2 = editarEstrategia(id, { esencia: "Vende sonreír sin miedo.", mensajes: "Uno\nDos\nTres", publico: "Papás | Un lugar paciente | Por las fotos\nAdultos con miedo | Que no duela | Por las reseñas" }, "luna");
  assert.equal(e2.esencia, "Vende sonreír sin miedo.");
  assert.deepEqual(e2.mensajes, ["Uno", "Dos", "Tres"]);
  assert.deepEqual(e2.publico[0], { quien: "Papás", busca: "Un lugar paciente", decide: "Por las fotos" });
  assert.equal(e2.visible, true);
  assert.equal(camposEstrategia(e2).publico.split("\n").length, 2);

  // Volver a armarla conserva que el cliente ya la veía y sube la versión.
  const e3 = await armarEstrategia(id, "jay");
  assert.equal(e3.version, 2);
  assert.equal(e3.visible, true);

  // Si queda incompleta, deja de mostrarse y no se puede volver a mostrar hasta completarla.
  const e4 = editarEstrategia(id, { mensajes: "Solo uno" }, "jay");
  assert.equal(e4.visible, false);
  assert.throws(() => mostrarEstrategia(id, true, "jay"), /Le faltan partes/);
  assert.match(textoEstrategia(e3), /ESTRATEGIA DE CLÍNICA SOL[\s\S]*Primeros 30 días/);
});
