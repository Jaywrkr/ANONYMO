// Cobro directo (sistema/144): escribirle para el pago, deshacerlo y confirmar que pagó.
import { test } from "node:test";
import assert from "node:assert/strict";
import { aplicarCambio, mensajePago, negocioDePrueba } from "../src/index.ts";

test("cobro y pago quedan anotados, y el cobro se puede deshacer mientras no pague", () => {
  const p = negocioDePrueba({ nombre: "Barbería Cobro", rubro: "spa facial", telefono: "099 555 0001" }, "luna");
  aplicarCambio(p, { cobro: true }, "luna");
  assert.equal(p.cobro?.por, "luna");
  aplicarCambio(p, { cobro: false }, "luna");
  assert.equal(p.cobro, undefined);
  aplicarCambio(p, { estado: "cliente", proyecto: "barberia-cobro", pago: true }, "jay");
  assert.ok(p.pago && p.cobro, "pagar también deja anotado el cobro");
  aplicarCambio(p, { cobro: false }, "luna");
  assert.ok(p.cobro, "pagado, el cobro ya no se deshace");
  assert.ok(p.historial?.some((h) => h.que === "Pagó"));
});

test("mensajePago: precio, mitades, transferencia, propuesta y firma", () => {
  const m = mensajePago("Barbería Cobro", "Luna · Unmake", 390, true, "https://unmake.studio/p/x");
  assert.match(m, /USD 390 \+ IVA/);
  assert.match(m, /USD 195/);
  assert.match(m, /transferencia/);
  assert.match(m, /unmake\.studio\/p\/x/);
  assert.match(m, /Luna · Unmake$/);
});

test("al escribirle se anota la versión del mensaje, y se cuenta por versión (sistema/145)", async () => {
  const { resultadosMensaje, VERSION_MENSAJE } = await import("../src/index.ts");
  const a = { ...negocioDePrueba({ nombre: "Uno Real", rubro: "spa facial", telefono: "099 555 0002" }, "jay"), prueba: false };
  aplicarCambio(a, { estado: "contactado" }, "jay");
  assert.equal(a.versionMensaje, VERSION_MENSAJE);
  const r = Object.fromEntries(resultadosMensaje([a]));
  assert.equal(r[VERSION_MENSAJE]?.enviadas, 1);
});
