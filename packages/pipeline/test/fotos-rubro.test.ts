// Las fotos elegidas por rubro (sistema/131): cada rubro de la tanda tiene diez, se enlazan a Unsplash y llevan crédito.
import { test } from "node:test";
import assert from "node:assert/strict";
import { FOTOS_RUBRO, fotosDeRubro, grupoFotos } from "../src/prospectos/fotos-rubro.ts";
import { aplicarCambio, contenidoMuestra, opcionesDe, plantillaDe, type Prospecto } from "../src/index.ts";

test("cada rubro de la tanda cae en su grupo de fotos", () => {
  assert.equal(grupoFotos("Odontólogo"), "odontologia");
  assert.equal(grupoFotos("Clínica dental"), "odontologia");
  assert.equal(grupoFotos("Dermatóloga"), "dermatologia");
  assert.equal(grupoFotos("Psicóloga"), "psicologia");
  assert.equal(grupoFotos("Pediatra"), "pediatria");
  assert.equal(grupoFotos("Fisioterapia"), "fisioterapia");
  assert.equal(grupoFotos("Médico especialista"), "medicina");
  assert.equal(grupoFotos("Barbería"), "barberia");
  assert.equal(grupoFotos("Psicóloga infantil"), "guarderia");
  assert.equal(grupoFotos("Hamburguesas"), "comida");
  assert.equal(grupoFotos("Restaurante"), "restaurante");
  assert.equal(grupoFotos("Salón de belleza"), "belleza");
  assert.equal(grupoFotos("Gimnasio"), "gimnasio");
  assert.equal(grupoFotos("Abogados"), "legal");
  assert.equal(grupoFotos("Mecánica automotriz"), "taller");
  assert.equal(grupoFotos("Floristería"), undefined);
});

test("diez fotos por rubro, sin repetir, enlazadas a Unsplash y con crédito", () => {
  for (const [g, xs] of Object.entries(FOTOS_RUBRO)) {
    assert.equal(xs.length, 10, g);
    assert.equal(new Set(xs.map(([id]) => id)).size, 10, g);
  }
  const f = fotosDeRubro("odontólogo");
  assert.ok(f.length === 10 && f.every((x) => x.url.startsWith("https://images.unsplash.com/photo-") && x.autor && x.fuente === "Unsplash"));
});

test("cada rubro reparte sus dos plantillas mitad y mitad (sistema/136); a quien ya se le escribió le queda la suya", () => {
  const esperado: [string, string, string][] = [["odontólogo", "sonrisa", "nitido"], ["psicóloga", "refugio", "sereno"], ["pediatra", "brotes", "grafico"], ["hamburguesas", "brasa", "revista"], ["restaurante", "mantel", "mosaico"], ["salón de belleza", "atelier", "grafico"], ["barbería", "navaja", "noche"], ["gimnasio", "pulso", "noche"], ["abogado", "toga", "nitido"], ["carpintería", "taller", "nitido"]];
  for (const [rubro, a, b] of esperado) {
    assert.deepEqual(opcionesDe(rubro), [a, b], rubro);
    const salen = new Set(Array.from({ length: 40 }, (_, i) => plantillaDe({ id: `x-${rubro}-${i}`, rubro })));
    assert.deepEqual([...salen].sort(), [a, b].sort(), `a ${rubro} le tocan las dos`);
    assert.equal(plantillaDe({ id: "y", rubro, estado: "contactado" }), a, "su enlace ya mandado no cambia de cara");
  }
  assert.equal(plantillaDe({ id: "z", rubro: "floristería" }), "nitido");
  assert.equal(plantillaDe({ id: "c", rubro: "Odontólogo", plantilla: "noche" }), "noche", "lo que elige Jay manda");
  const c = contenidoMuestra({ id: "a", nombre: "Dra. Ana", rubro: "floristería", ciudad: "Cuenca", direccion: "", resenas: 0, estado: "nuevo", agregado: "", actualizado: "" });
  assert.equal(c.plantilla, "nitido");
  assert.equal(c.paleta.fondo, "#F2F0EB");
});

test("solo se manda lo aprobado: aprobar, y si la muestra cambia vuelve a revisión (sistema/136)", () => {
  const p: Prospecto = { id: "q", nombre: "Barbería El Filo", rubro: "barbería", ciudad: "Cuenca", direccion: "", resenas: 10, estado: "nuevo", agregado: "", actualizado: "" };
  aplicarCambio(p, { aprobar: true }, "luna");
  assert.equal(p.aprobada?.por, "luna");
  aplicarCambio(p, { notas: "llamar en la tarde" }, "jay");
  assert.ok(p.aprobada, "una nota no cambia la muestra");
  aplicarCambio(p, { plantilla: p.plantilla === "noche" ? "navaja" : "noche" }, "jay");
  assert.equal(p.aprobada, undefined, "otra plantilla vuelve a revisión");
  aplicarCambio(p, { plantilla: "noche", aprobar: true }, "jay");
  assert.equal((p as Prospecto).aprobada?.por, "jay", "cambiar y aprobar a la vez queda aprobada");
  aplicarCambio(p, { mensaje: "Hola" }, "jay");
  assert.equal(p.aprobada, undefined, "otro mensaje vuelve a revisión");
  const q: Prospecto = { ...p, id: "w", plantilla: undefined, aprobada: undefined };
  const antes = plantillaDe(q);
  aplicarCambio(q, { estado: "contactado" }, "jay");
  assert.equal(q.plantilla, antes, "al escribirle se guarda su plantilla");
});
