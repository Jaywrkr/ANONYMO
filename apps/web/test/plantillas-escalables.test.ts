// Guardián de la web del cliente (sistema/194): que nada vuelva a quedar escrito a mano en una plantilla sin poder editarse.
// Lee los archivos (no los importa): así corre igual sin compilar la web.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const pro = new URL("../components/muestra/pro/", import.meta.url);
const leer = (f: string) => readFileSync(new URL(f, pro), "utf8");
const plantillas = readdirSync(pro).filter((f) => /^[A-Z]\w+\.tsx$/.test(f)).map((f) => [f, leer(f)] as const);
const secciones = readFileSync(new URL("../lib/secciones.ts", import.meta.url), "utf8");
const bloques = leer("bloques.ts");
const nombres = new Set([...secciones.matchAll(/^\s+"?([\w-]+)"?: "/gm)].map((m) => m[1]!));
const ideas = [...bloques.slice(bloques.indexOf("export const IDEAS")).matchAll(/^  (\w+): \{/gm)].map((m) => m[1]!);
const editablesBloque = [...secciones.matchAll(/(\w+): "bloque"/g)].map((m) => m[1]!);

test("cada sección de cada plantilla tiene nombre en el editor", () => {
  for (const [f, s] of plantillas) for (const [, id] of s.matchAll(/<Sec id="([\w-]+)"/g)) assert.ok(nombres.has(id!), `${f}: la sección «${id}» no tiene nombre en lib/secciones.ts`);
});

test("cada sección de listas se puede editar: está en IDEAS (bloques.ts) y en EDITABLE como «bloque»", () => {
  for (const id of editablesBloque) if (id !== "rubro") assert.ok(ideas.includes(id), `«${id}» es «bloque» pero no está en IDEAS`);
  for (const id of ideas) {
    assert.ok(editablesBloque.includes(id), `«${id}» está en IDEAS pero el editor no la edita (EDITABLE)`);
    assert.ok(nombres.has(id), `«${id}» no tiene nombre`);
    assert.ok(plantillas.some(([, s]) => s.includes(`<Sec id="${id}"`)), `«${id}» no la usa ninguna plantilla`);
  }
});

test("las secciones propias leen sus opciones del bloque, no de una lista fija en el código", () => {
  for (const f of ["PrimerMensaje", "ArmaTuVisita", "MesaReserva", "OrdenTrabajo", "TicketCorte", "CreceConmigo", "TuSemana", "PrimeraReunion"]) {
    const s = leer(`${f}.tsx`);
    assert.match(s, /bloque: Bloque/, `${f} no recibe su bloque`);
    // Solo se permiten listas de la interfaz, iguales para todo negocio (días, meses, números romanos, urgencias). Las opciones
    // del negocio van en IDEAS (bloques.ts), para que el cliente las cambie.
    const INTERFAZ = new Set(["DIA", "MES", "ROMANOS", "EDADES", "CUANDO", "URGENCIAS"]);
    for (const [, nombre] of s.matchAll(/^const ([A-Z_]+)(?:: [^=]+)? = \[/gm)) assert.ok(INTERFAZ.has(nombre!), `${f} tiene la lista fija «${nombre}»: si es del negocio, va en IDEAS (bloques.ts); si es de la interfaz, agrégala a INTERFAZ aquí`);
  }
});

test("la sección del rubro es un grupo: cada bloque se esconde y se edita por separado", () => {
  for (const [f, s] of plantillas) if (s.includes('id="rubro"')) assert.match(s, /<Sec id="rubro" grupo c=\{c\}>/, `${f}: la sección del rubro tiene que ser un grupo`);
  assert.match(leer("Extras.tsx"), /<Sec key=\{id\} id=\{id\}/, "Extras pone cada bloque en su propia sección");
});
