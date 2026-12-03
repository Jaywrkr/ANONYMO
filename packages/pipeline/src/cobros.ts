// Los cobros de cada web (sistema/159): el equipo confirma cada pago con el monto que llegó a la cuenta.
// El trabajo empieza cuando el anticipo está completo; un pago menor queda como abono y el negocio sigue en «Cobrar».
// Todo por transferencia. Los montos van con IVA (15 %): lo que de verdad entra a la cuenta.
import { conIva } from "./mensualidad.ts";
import { OFERTA } from "./oferta.ts";
import { precioDe } from "./prospectos/muestra.ts";
import type { Prospecto } from "./prospectos/tipos.ts";

export type ConceptoCobro = "anticipo" | "saldo";
export interface CobroRecibido {
  /** Marca única de quien lo anotó (sistema/169): si el mismo pedido llega dos veces, no se anota dos veces. */
  ref?: string;
  id: string;
  concepto: ConceptoCobro;
  /** Con IVA: lo que llegó a la cuenta. */
  monto: number;
  /** El día de la transferencia, «2026-12-02». */
  fecha: string;
  /** Cuándo se anotó y quién. */
  anotado: string;
  por: string;
  /** Referencia o nota: «Pichincha, ref. 123456». */
  nota?: string;
  comprobante?: string;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Lo que cuesta la web de este negocio, con IVA, en dos mitades: 400 + IVA → 460 = 230 + 230. */
export function cuentaWeb(p: Pick<Prospecto, "precio" | "cobros">) {
  const precio = precioDe(p, OFERTA.web.precio);
  const total = conIva(precio);
  const anticipo = conIva(Math.round(precio / 2));
  const saldo = r2(total - anticipo);
  const suma = (c: ConceptoCobro) => r2((p.cobros ?? []).filter((x) => x.concepto === c).reduce((s, x) => s + x.monto, 0));
  const pagadoAnticipo = suma("anticipo"), pagadoSaldo = suma("saldo");
  return { precio, total, anticipo, saldo, pagadoAnticipo, pagadoSaldo, faltaAnticipo: Math.max(0, r2(anticipo - pagadoAnticipo)), faltaSaldo: Math.max(0, r2(saldo - pagadoSaldo)), pagado: r2(pagadoAnticipo + pagadoSaldo) };
}

/** Un monto válido: más de 0, hasta 20 000, con hasta 2 decimales. */
export function montoValido(x: unknown): x is number {
  return typeof x === "number" && Number.isFinite(x) && x > 0 && x <= 20_000 && Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
}
export const fechaValida = (x: unknown): x is string => typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(`${x}T12:00:00Z`));

/** Hoy en Ecuador, «2026-12-02». */
export const hoyEcuador = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Guayaquil", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

/** Anota un pago confirmado. Devuelve cuánto falta de ese concepto después de anotarlo. */
export function registrarCobro(p: Prospecto, c: { concepto: ConceptoCobro; monto: number; fecha?: string; nota?: string; ref?: string }, por: string): number {
  if (!montoValido(c.monto)) throw new Error("Escribe el monto que llegó, en dólares (por ejemplo 230 o 230,50).");
  if (c.fecha !== undefined && !fechaValida(c.fecha)) throw new Error("La fecha no es válida.");
  if (c.concepto === "saldo" && !p.pago) throw new Error("Primero confirma el anticipo.");
  const ref = typeof c.ref === "string" && /^[\w-]{8,64}$/.test(c.ref) ? c.ref : undefined;
  if (ref && p.cobros?.some((x) => x.ref === ref)) { const k = cuentaWeb(p); return c.concepto === "anticipo" ? k.faltaAnticipo : k.faltaSaldo; }
  const ahora = new Date().toISOString();
  const nota = c.nota?.trim().slice(0, 140) || undefined;
  const cobro: CobroRecibido = { id: `c${Date.now().toString(36)}`, concepto: c.concepto, monto: r2(c.monto), fecha: c.fecha ?? hoyEcuador(), anotado: ahora, por, ...(ref ? { ref } : {}), ...(nota ? { nota } : {}), ...(p.comprobante && c.concepto === "anticipo" && !p.pago ? { comprobante: p.comprobante.archivo } : {}) };
  (p.cobros ??= []).push(cobro);
  (p.historial ??= []).push({ cuando: ahora, que: `Pago recibido: USD ${cobro.monto.toFixed(2)} (${c.concepto})`, por });
  const k = cuentaWeb(p);
  return c.concepto === "anticipo" ? k.faltaAnticipo : k.faltaSaldo;
}
