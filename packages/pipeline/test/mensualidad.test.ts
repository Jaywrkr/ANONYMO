// Mensualidades (sistema/159): 3 meses incluidos con la web, mismo día de cada mes, etapas del acuerdo y «Ya pagó».
import "./preparar.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { cobroDe, conIva, dolaresMes, extensionComprobante, mensajeMensualidad, rutaComprobante, rutaComprobanteValida, validarComprobante, type EstadoMiWeb } from "../src/index.ts";

const web = (publicada: string, extra: Partial<EstadoMiWeb> = {}): EstadoMiWeb => ({
  base: 0, negocio: "Barbería Sol", activa: true, plan: "autonomo", paginas: {}, asistente: { activo: false, preguntas: [] },
  historia: [], creado: publicada, actualizado: publicada, publicada, ...extra,
});
const el = (dia: string) => new Date(`${dia}T15:00:00Z`);

test("el IVA del 15 %: 20 → 23,00; 30 → 34,50; 50 → 57,50", () => {
  assert.equal(dolaresMes(conIva(20)), "23,00");
  assert.equal(dolaresMes(conIva(30)), "34,50");
  assert.equal(dolaresMes(conIva(50)), "57,50");
});

test("los 3 meses van incluidos: nada que cobrar hasta 3 días antes del mismo día, 3 meses después", () => {
  const e = web("2027-01-10T15:00:00Z");
  assert.equal(cobroDe(e, el("2027-02-20")), undefined);
  assert.equal(cobroDe(e, el("2027-04-06")), undefined);
  const c = cobroDe(e, el("2027-04-07"))!;
  assert.deepEqual(c.meses, ["2027-04"]);
  assert.equal(c.atraso, -3);
  assert.equal(c.etapa, "pronto");
  assert.equal(c.total, 34.5);
});

test("si publicó el 30 de noviembre, en febrero paga el último día del mes", () => {
  const c = cobroDe(web("2026-11-30T15:00:00Z"), el("2027-02-28"))!;
  assert.equal(c.vence, "2027-02-28");
  assert.equal(c.atraso, 0);
});

test("las etapas siguen el acuerdo: 1–15, 16–30, 31–89 y 90+", () => {
  const e = web("2027-01-10T15:00:00Z");
  assert.equal(cobroDe(e, el("2027-04-20"))!.etapa, "recordar");
  assert.equal(cobroDe(e, el("2027-04-30"))!.etapa, "pausar");
  assert.equal(cobroDe(e, el("2027-05-20"))!.etapa, "volvemos");
  const c = cobroDe(e, el("2027-07-12"))!;
  assert.equal(c.etapa, "termina");
  assert.deepEqual(c.meses, ["2027-04", "2027-05", "2027-06", "2027-07"]);
  assert.equal(c.total, 138);
  assert.match(mensajeMensualidad("Barbería Sol", "Autónomo", c), /4 meses .* USD 138,00 con IVA[\s\S]*90 días[\s\S]*transferencia[\s\S]*comprobante/);
});

test("lo pagado no vuelve a salir, y una web apagada no cobra", () => {
  const e = web("2027-01-10T15:00:00Z", { pagos: { "2027-04": { cuando: "2027-04-10T15:00:00Z", quien: "luna", monto: 34.5 } } });
  assert.equal(cobroDe(e, el("2027-05-01")), undefined);
  assert.deepEqual(cobroDe(e, el("2027-05-12"))!.meses, ["2027-05"]);
  assert.equal(cobroDe({ ...e, activa: false }, el("2027-08-01")), undefined);
});

test("las webs de antes sin fecha de publicación la toman de su historia", () => {
  const e = web("2026-11-01T15:00:00Z", { publicada: undefined, historia: [{ cuando: "2026-12-05T15:00:00Z", quien: "jay", que: "Puso su web en vivo (plan Autónomo)" }] });
  assert.equal(cobroDe(e, el("2027-03-05"))!.vence, "2027-03-05");
});

test("el comprobante: foto o PDF, hasta 8 MB, con una ruta que el almacén acepta", () => {
  assert.equal(extensionComprobante("image/jpeg"), "jpg");
  assert.equal(extensionComprobante("application/pdf; x=1"), "pdf");
  assert.equal(extensionComprobante("text/html"), undefined);
  assert.throws(() => validarComprobante(new Uint8Array(10), "text/plain"), /foto/);
  assert.throws(() => validarComprobante(new Uint8Array(9_000_000), "image/png"), /8 MB/);
  const r = rutaComprobante("barberia-sol-ab12", "jpg", new Date("2027-01-10T15:00:00.000Z"));
  assert.equal(r, "_comprobantes/barberia-sol-ab12/2027-01-10t15-00-00-000z.jpg");
  assert.ok(rutaComprobanteValida(r));
  assert.ok(!rutaComprobanteValida("_comprobantes/../x.jpg"));
});

test("la cuenta de la web: 400 + IVA en dos mitades de 230, abonos y saldo", async () => {
  const { cuentaWeb, registrarCobro, montoValido } = await import("../src/index.ts");
  const p = { id: "x", nombre: "Barbería Sol", historial: [] } as unknown as import("../src/index.ts").Prospecto;
  let k = cuentaWeb(p);
  assert.deepEqual([k.total, k.anticipo, k.saldo], [460, 230, 230]);
  assert.equal(registrarCobro(p, { concepto: "anticipo", monto: 100, fecha: "2026-12-02", nota: "ref 1", ref: "pedido-0001" }, "luna"), 130);
  // El mismo pedido dos veces (doble toque o reintento) no se anota dos veces.
  assert.equal(registrarCobro(p, { concepto: "anticipo", monto: 100, ref: "pedido-0001" }, "luna"), 130);
  assert.equal((p as { cobros?: unknown[] }).cobros?.length, 1);
  assert.equal(registrarCobro(p, { concepto: "anticipo", monto: 130 }, "jay"), 0);
  assert.throws(() => registrarCobro(p, { concepto: "saldo", monto: 230 }, "jay"), /anticipo/);
  (p as { pago?: unknown }).pago = { cuando: "x", por: "jay" };
  assert.equal(registrarCobro(p, { concepto: "saldo", monto: 230 }, "jay"), 0);
  k = cuentaWeb(p);
  assert.equal(k.pagado, 460);
  assert.ok(montoValido(230.5) && !montoValido(0) && !montoValido(1.234) && !montoValido(50000));
});
