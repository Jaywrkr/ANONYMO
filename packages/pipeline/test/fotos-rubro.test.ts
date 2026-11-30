// Las fotos elegidas por rubro (sistema/131): cada rubro de la tanda tiene diez, se enlazan a Unsplash y llevan crédito.
import { test } from "node:test";
import assert from "node:assert/strict";
import { FOTOS_RUBRO, fotosDeRubro, grupoFotos } from "../src/prospectos/fotos-rubro.ts";
import { contenidoMuestra, plantillaDe } from "../src/index.ts";

test("cada rubro de la tanda cae en su grupo de fotos", () => {
  assert.equal(grupoFotos("Odontólogo"), "odontologia");
  assert.equal(grupoFotos("Clínica dental"), "odontologia");
  assert.equal(grupoFotos("Dermatóloga"), "dermatologia");
  assert.equal(grupoFotos("Psicóloga"), "psicologia");
  assert.equal(grupoFotos("Pediatra"), "pediatria");
  assert.equal(grupoFotos("Fisioterapia"), "fisioterapia");
  assert.equal(grupoFotos("Médico especialista"), "medicina");
  assert.equal(grupoFotos("Barbería"), undefined);
});

test("diez fotos por rubro, sin repetir, enlazadas a Unsplash y con crédito", () => {
  for (const [g, xs] of Object.entries(FOTOS_RUBRO)) {
    assert.equal(xs.length, 10, g);
    assert.equal(new Set(xs.map(([id]) => id)).size, 10, g);
  }
  const f = fotosDeRubro("odontólogo");
  assert.ok(f.length === 10 && f.every((x) => x.url.startsWith("https://images.unsplash.com/photo-") && x.autor && x.fuente === "Unsplash"));
});

test("cada rubro con plantilla pro sale en la suya; los demás, en «Nítida»", () => {
  assert.equal(plantillaDe({ id: "a", rubro: "Odontólogo" }), "sonrisa");
  assert.equal(plantillaDe({ id: "b", rubro: "Psicóloga" }), "refugio");
  for (const rubro of ["abogado", "barbería", "taller", "pediatra"]) assert.equal(plantillaDe({ id: `x-${rubro}`, rubro }), "nitido");
  assert.equal(plantillaDe({ id: "c", rubro: "Odontólogo", plantilla: "noche" }), "noche", "lo que elige Jay manda");
  const c = contenidoMuestra({ id: "a", nombre: "Dra. Ana", rubro: "abogada", ciudad: "Cuenca", direccion: "", resenas: 0, estado: "nuevo", agregado: "", actualizado: "" });
  assert.equal(c.plantilla, "nitido");
  assert.equal(c.paleta.fondo, "#FFFFFF");
});
