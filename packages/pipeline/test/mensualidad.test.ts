// Mensualidades (sistema/159): primer mes gratis, mismo día de cada mes, etapas del acuerdo y «Ya pagó».
import "./preparar.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { cobroDe, conIva, dolaresMes, mensajeMensualidad, type EstadoMiWeb } from "../src/index.ts";

const web = (publicada: string, extra: Partial<EstadoMiWeb> = {}): EstadoMiWeb => ({
  base: 0, negocio: "Barbería Sol", activa: true, plan: "autonomo", paginas: {}, asistente: { activo: false, preguntas: [] },
  historia: [], creado: publicada, actualizado: publicada, publicada, ...extra,
});
const el = (dia: string) => new Date(`${dia}T15:00:00Z`);

test("el IVA del 15 %: 19 → 21,85; 29 → 33,35; 49 → 56,35", () => {
  assert.equal(dolaresMes(conIva(19)), "21,85");
  assert.equal(dolaresMes(conIva(29)), "33,35");
  assert.equal(dolaresMes(conIva(49)), "56,35");
});

test("el primer mes es gratis: nada que cobrar hasta 3 días antes del mismo día del mes siguiente", () => {
  const e = web("2027-01-10T15:00:00Z");
  assert.equal(cobroDe(e, el("2027-01-20")), undefined);
  assert.equal(cobroDe(e, el("2027-02-06")), undefined);
  const c = cobroDe(e, el("2027-02-07"))!;
  assert.deepEqual(c.meses, ["2027-02"]);
  assert.equal(c.atraso, -3);
  assert.equal(c.etapa, "pronto");
  assert.equal(c.total, 33.35);
});

test("si publicó el 31, en febrero paga el último día del mes", () => {
  const c = cobroDe(web("2027-01-31T15:00:00Z"), el("2027-02-28"))!;
  assert.equal(c.vence, "2027-02-28");
  assert.equal(c.atraso, 0);
});

test("las etapas siguen el acuerdo: 1–15, 16–30, 31–89 y 90+", () => {
  const e = web("2027-01-10T15:00:00Z");
  assert.equal(cobroDe(e, el("2027-02-20"))!.etapa, "recordar");
  assert.equal(cobroDe(e, el("2027-02-28"))!.etapa, "pausar");
  assert.equal(cobroDe(e, el("2027-03-20"))!.etapa, "volvemos");
  const c = cobroDe(e, el("2027-05-12"))!;
  assert.equal(c.etapa, "termina");
  assert.deepEqual(c.meses, ["2027-02", "2027-03", "2027-04", "2027-05"]);
  assert.equal(c.total, 133.4);
  assert.match(mensajeMensualidad("Barbería Sol", "Autónomo", c), /4 meses .* USD 133,40 con IVA[\s\S]*90 días/);
});

test("lo pagado no vuelve a salir, y una web apagada no cobra", () => {
  const e = web("2027-01-10T15:00:00Z", { pagos: { "2027-02": { cuando: "2027-02-10T15:00:00Z", quien: "luna", monto: 33.35 } } });
  assert.equal(cobroDe(e, el("2027-03-01")), undefined);
  assert.deepEqual(cobroDe(e, el("2027-03-12"))!.meses, ["2027-03"]);
  assert.equal(cobroDe({ ...e, activa: false }, el("2027-06-01")), undefined);
});

test("las webs de antes sin fecha de publicación la toman de su historia", () => {
  const e = web("2026-11-01T15:00:00Z", { publicada: undefined, historia: [{ cuando: "2026-12-05T15:00:00Z", quien: "jay", que: "Puso su web en vivo (plan Autónomo)" }] });
  assert.equal(cobroDe(e, el("2027-01-05"))!.vence, "2027-01-05");
});
