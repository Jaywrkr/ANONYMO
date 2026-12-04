import "./preparar.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { contenidoMuestra, estadoAhora, franjas, hoySegun, type Prospecto } from "../src/index.ts";
import { diasConTurnos } from "../src/prospectos/modulos.ts";

// La tarjeta de horario, «abierto ahora» y los turnos salen del mismo horario (sistema/188): nunca se contradicen.
const p = (x: Partial<Prospecto> = {}) => ({ id: "ChIJ9", nombre: "Clínica Sol", rubro: "odontólogo", ciudad: "Cuenca", direccion: "Calle Larga", resenas: 40, estado: "nuevo", agregado: "", actualizado: "", ...x }) as Prospecto;
const hm = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;

test("la tarjeta de hoy, «cierra a las» y la última hora de turno dicen lo mismo, cualquier día y hora", () => {
  for (let d = 0; d < 7; d++) for (const h of [7, 10, 13, 17]) {
    const ahora = new Date(Date.UTC(2026, 11, 7 + d, h + 5, 0));
    const c = contenidoMuestra(p(), ahora);
    assert.equal(c.hoy, hoySegun(c.horario, ahora), `la tarjeta de hoy sale del horario (día ${d}, ${h}:00)`);
    const f = franjas(c.hoy);
    const e = estadoAhora(c.horario, ahora);
    if (e?.texto.startsWith("Abierto ahora · cierra a las")) assert.ok(e.texto.endsWith(hm(f.at(-1)![1])), `«${e.texto}» coincide con «${c.hoy}»`);
    const dias = diasConTurnos(c.horario, { cada: 30, dias: 6 } as never, 30, ahora);
    for (const x of dias) {
      const cierre = Math.max(...franjas(hoySegun(c.horario, (() => { const [y, m, dd] = x.clave.split("-").map(Number); return new Date(Date.UTC(y!, m! - 1, dd!, 17)); })())).map(([, b]) => b));
      for (const hh of x.horas) { const [a, b] = hh.split(":").map(Number); assert.ok(a! * 60 + b! + 30 <= cierre, `el turno de las ${hh} termina antes de cerrar (${x.clave})`); }
    }
  }
});
