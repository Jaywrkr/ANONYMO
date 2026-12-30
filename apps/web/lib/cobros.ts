// Cobros (sistema/159): todo lo que entró a la cuenta y todo lo que falta cobrar, de todos los clientes.
// Sale de lo que ya se guarda: los cobros de cada negocio (anticipo y saldo) y las mensualidades de cada web.
import { cobroDe, conIva, PLANES, type EstadoMiWeb } from "@anonymo/pipeline";
import type { VistaProspecto } from "@/lib/clientes";
import { calientes } from "@/lib/tanda";
import { estadoWeb } from "@/lib/web-unmake";

export type Concepto = "anticipo" | "saldo" | "mensualidad";
export const NOMBRE_CONCEPTO: Record<Concepto, string> = { anticipo: "Anticipo de la web", saldo: "Saldo de la web", mensualidad: "Mensualidad" };
export interface Recibido { fecha: string; cliente: string; concepto: Concepto; detalle: string; monto: number; por: string; nota?: string; comprobante?: string }
export interface PorCobrar { cliente: string; concepto: Concepto; detalle: string; monto: number; desde?: string; atraso?: number; ir: string }
export interface Cobros { recibidos: Recibido[]; porCobrar: PorCobrar[]; mensual: number; clientesConPlan: number; planes: { cliente: string; monto: number }[] }

const r2 = (n: number) => Math.round(n * 100) / 100;
const quien = (s: string) => (s === "luna" ? "Luna" : s === "jay" ? "Jay" : s);
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const mesCorto = (k: string) => { const [a, m] = k.split("-").map(Number); return `${MESES[m! - 1]} ${a}`; };
const hoyReal = () => (process.env.CUIDADO_AHORA ? new Date(process.env.CUIDADO_AHORA) : new Date());

export async function leerCobros(lista: VistaProspecto[], crudos: Record<string, { cobros?: { concepto: "anticipo" | "saldo"; monto: number; fecha: string; por: string; nota?: string; comprobante?: string }[] }>, ahora = hoyReal()): Promise<Cobros> {
  const recibidos: Recibido[] = [], porCobrar: PorCobrar[] = [];
  let mensual = 0, clientesConPlan = 0;
  /** Lo que paga al mes cada web en vivo (sistema/260): para ver el dinero por proyecto. */
  const planes: { cliente: string; monto: number }[] = [];
  // La web: anticipo y saldo.
  for (const p of lista) {
    for (const c of crudos[p.id]?.cobros ?? []) recibidos.push({ fecha: c.fecha, cliente: p.nombreMuestra, concepto: c.concepto, detalle: c.concepto === "anticipo" ? "50 % para empezar" : "50 % al publicar", monto: c.monto, por: quien(c.por), nota: c.nota, comprobante: c.comprobante ? `/estudio/comprobante?r=${encodeURIComponent(c.comprobante)}` : undefined });
  }
  for (const p of calientes(lista).filter((x) => !x.pago)) porCobrar.push({ cliente: p.nombreMuestra, concepto: "anticipo", detalle: p.comprobante ? "Subió su comprobante" : p.cuenta.pagadoAnticipo ? `Abonó USD ${p.cuenta.pagadoAnticipo.toFixed(2).replace(".", ",")}` : p.acepto ? "Aceptó la propuesta" : "Tocó «La quiero»", monto: p.cuenta.faltaAnticipo, ir: "/estudio/clientes/hoy?paso=cobrar" });
  for (const p of lista.filter((x) => x.pago && x.cuenta.faltaSaldo > 0.009)) porCobrar.push({ cliente: p.nombreMuestra, concepto: "saldo", detalle: "50 % al publicar", monto: p.cuenta.faltaSaldo, ir: "/estudio/clientes/hoy?paso=publicar" });
  // Las mensualidades de cada web en vivo.
  const webs = await Promise.all(lista.filter((p) => p.pago && p.proyectoId).map(async (p) => ({ p, e: (await estadoWeb(p.proyectoId!).catch(() => undefined)) as EstadoMiWeb | undefined })));
  for (const { p, e } of webs) {
    if (!e) continue;
    for (const [mes, x] of Object.entries(e.pagos ?? {})) recibidos.push({ fecha: x.fecha ?? x.cuando.slice(0, 10), cliente: p.nombreMuestra, concepto: "mensualidad", detalle: `${PLANES[e.plan].nombre} · ${mesCorto(mes)}`, monto: x.monto, por: quien(x.quien), nota: x.nota });
    if (!e.activa) continue;
    clientesConPlan++;
    mensual += conIva(PLANES[e.plan].precio);
    planes.push({ cliente: p.nombreMuestra, monto: r2(conIva(PLANES[e.plan].precio)) });
    const c = cobroDe(e, ahora, 0);
    if (c) porCobrar.push({ cliente: p.nombreMuestra, concepto: "mensualidad", detalle: `${PLANES[e.plan].nombre} · ${c.meses.map(mesCorto).join(", ")}${e.comprobante ? " · subió su comprobante" : ""}`, monto: c.total, desde: c.vence, atraso: c.atraso, ir: "/estudio/clientes/hoy?paso=cuidar" });
  }
  recibidos.sort((a, b) => b.fecha.localeCompare(a.fecha));
  porCobrar.sort((a, b) => (b.atraso ?? 0) - (a.atraso ?? 0));
  return { recibidos, porCobrar, mensual: r2(mensual), clientesConPlan, planes };
}

/** Para el contador o la factura: CSV con punto y coma (abre bien en Excel en español). */
export function csvCobros(filas: Recibido[]) {
  const esc = (x: string) => /[;"\n]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x;
  const cab = ["Fecha", "Cliente", "Concepto", "Detalle", "Monto con IVA", "Base sin IVA", "IVA 15 %", "Confirmó", "Referencia"];
  const lineas = filas.map((f) => { const base = r2(f.monto / 1.15); return [f.fecha, f.cliente, NOMBRE_CONCEPTO[f.concepto], f.detalle, f.monto.toFixed(2).replace(".", ","), base.toFixed(2).replace(".", ","), r2(f.monto - base).toFixed(2).replace(".", ","), f.por, f.nota ?? ""].map(esc).join(";"); });
  return "﻿" + [cab.join(";"), ...lineas].join("\r\n");
}
