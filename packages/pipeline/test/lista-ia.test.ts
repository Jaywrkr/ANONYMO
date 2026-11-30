// La web lista para Google y para la IA (sistema/137).
import { test } from "node:test";
import assert from "node:assert/strict";
import { faltaParaIA, mensajeInicial, sitioSimulado, type Pedido, type Prospecto } from "../src/index.ts";

test("la web de prueba sale lista para la IA; a una web pelada le falta todo", () => {
  const pedido = { id: "x", cliente: "Clínica Sol", idioma: "es" } as unknown as Pedido;
  assert.deepEqual(faltaParaIA(sitioSimulado(pedido)), []);
  const pelada = { "index.html": "<html><head><title>Hola mundo</title></head><body>hola</body></html>" };
  const falta = faltaParaIA(pelada);
  for (const x of ["una descripción en cada página", "los datos del negocio para buscadores (nombre, dirección, horario)", "el resumen para la IA (llms.txt)", "robots.txt", "sitemap.xml"]) assert.ok(falta.includes(x), x);
  assert.ok(faltaParaIA({ ...sitioSimulado(pedido), "robots.txt": "User-agent: GPTBot\nDisallow: /\n" }).includes("robots.txt bloquea a la IA"));
});

test("el primer mensaje cuenta por qué importa la IA, distinto si tiene web o no", () => {
  const base: Prospecto = { id: "p", nombre: "Barbería El Filo", rubro: "barbería", ciudad: "Cuenca", direccion: "", resenas: 40, estrellas: 4.8, estado: "nuevo", agregado: "", actualizado: "" };
  assert.match(mensajeInicial(base, "Jay"), /ChatGPT o a Gemini a quién ir, y sin web a la IA le cuesta recomendarlos/);
  assert.match(mensajeInicial({ ...base, web: "https://x.ec", revision: { estado: "ok", https: true, celular: false, titulo: "", ms: 900 } }, "Jay"), /la IA recomienda lo que puede leer en una web clara/);
});
