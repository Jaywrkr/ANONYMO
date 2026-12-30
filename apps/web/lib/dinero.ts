// El dinero de Unmake (sistema/239): todo lo que entró y lo que falta cobrar, de las webs (anticipo, saldo y
// mensualidades, que ya llevaba «Cobros») y de los servicios vendidos en Ventas; más lo fijo de cada mes y el gasto en IA.
import { debeVenta, hoyEcuador, leerMes, leerProspectos, leerVentas, totalesVenta, type Socio } from "@anonymo/pipeline";
import { baseUrl } from "@/lib/base";
import { vistaLista } from "@/lib/clientes";
import { leerCobros, NOMBRE_CONCEPTO } from "@/lib/cobros";

export type Linea = "web" | "mensualidad" | "servicio";
export const NOMBRE_LINEA: Record<Linea, string> = { web: "Webs", mensualidad: "Mensualidades de webs", servicio: "Servicios" };
export const COLOR_LINEA: Record<Linea, string> = { web: "#1a1816", mensualidad: "#17714a", servicio: "#2f4bd8" };
/** De qué tipo de proyecto es el dinero (sistema/260): los mismos tres de Proyectos. */
export type TipoDinero = "web" | "contenido" | "otro";
export const NOMBRE_TIPO_DINERO: Record<TipoDinero, string> = { web: "Web", contenido: "Contenido", otro: "Otros" };
export interface Entro { fecha: string; cliente: string; linea: Linea; tipo: TipoDinero; concepto: string; monto: number; por: string; nota?: string }
export interface Falta { cliente: string; linea: Linea; tipo: TipoDinero; concepto: string; monto: number; atraso?: number; ir: string }
export interface Fijo { cliente: string; tipo: TipoDinero; monto: number }
export interface Dinero { entro: Entro[]; falta: Falta[]; fijoWebs: number; fijoServicios: number; clientesFijos: number; fijos: Fijo[]; ia: Record<string, number>; avisos: string[] }

const r2 = (n: number) => Math.round(n * 100) / 100;
const quien = (s: string) => (s === "luna" ? "Luna" : s === "jay" ? "Jay" : s);
export const moverMes = (k: string, n: number) => { const [a, m] = k.split("-").map(Number); const t = a! * 12 + m! - 1 + n; return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, "0")}`; };

export async function leerDinero(yo: Socio, meses: string[]): Promise<Dinero> {
  const d: Dinero = { entro: [], falta: [], fijoWebs: 0, fijoServicios: 0, clientesFijos: 0, fijos: [], ia: {}, avisos: [] };
  const hoy = hoyEcuador();
  // Las webs.
  try {
    const l = await leerProspectos();
    const c = await leerCobros(vistaLista(l, await baseUrl(), yo).prospectos, l.prospectos);
    for (const r of c.recibidos) d.entro.push({ fecha: r.fecha, cliente: r.cliente, linea: r.concepto === "mensualidad" ? "mensualidad" : "web", tipo: "web", concepto: `${NOMBRE_CONCEPTO[r.concepto]}${r.concepto === "mensualidad" ? ` · ${r.detalle}` : ""}`, monto: r.monto, por: r.por, nota: r.nota });
    for (const r of c.porCobrar) d.falta.push({ cliente: r.cliente, linea: r.concepto === "mensualidad" ? "mensualidad" : "web", tipo: "web", concepto: NOMBRE_CONCEPTO[r.concepto], monto: r.monto, atraso: r.atraso, ir: r.ir });
    d.fijoWebs = c.mensual; d.clientesFijos += c.clientesConPlan;
    for (const x of c.planes) d.fijos.push({ cliente: x.cliente, tipo: "web", monto: x.monto });
  } catch (e) { d.avisos.push(`No se pudieron leer los cobros de las webs: ${(e as Error).message}`); }
  // Los servicios.
  try {
    for (const v of Object.values((await leerVentas()).ventas)) {
      const que = v.lineas.map((x) => x.nombre).join(", ");
      const tipo: TipoDinero = v.lineas.some((x) => x.servicio === "contenido" || x.servicio === "estrategia") ? "contenido" : v.lineas.every((x) => x.servicio === "web") ? "web" : "otro";
      for (const c of v.cobros) d.entro.push({ fecha: c.fecha, cliente: v.cliente, linea: "servicio", tipo, concepto: que, monto: c.monto, por: quien(c.por), nota: c.nota });
      const debe = debeVenta(v, hoy), t = totalesVenta(v);
      if (debe.debe > 0.009) d.falta.push({ cliente: v.cliente, linea: "servicio", tipo, concepto: `${!t.anticipoListo ? "Anticipo" : v.estado === "entregada" ? "Saldo" : t.alMes ? "Mensualidad" : "Anticipo"} · ${que}`, monto: debe.debe, ir: `/estudio/ventas/${v.id}` });
      if (v.estado === "aceptada" && t.alMes > 0) { d.fijoServicios = r2(d.fijoServicios + t.alMesConIva); d.clientesFijos++; d.fijos.push({ cliente: v.cliente, tipo, monto: r2(t.alMesConIva) }); }
    }
  } catch (e) { d.avisos.push(`No se pudieron leer las ventas: ${(e as Error).message}`); }
  // Lo que cuesta la IA, mes por mes.
  await Promise.all(meses.map(async (k) => { try { d.ia[k] = r2((await leerMes(k)).llamadas.reduce((s, x) => s + x.usd, 0)); } catch { d.ia[k] = 0; } }));
  d.entro.sort((a, b) => b.fecha.localeCompare(a.fecha));
  d.falta.sort((a, b) => (b.atraso ?? 0) - (a.atraso ?? 0) || b.monto - a.monto);
  return d;
}

/** Para el contador: CSV con punto y coma (abre bien en Excel en español). */
export function csvDinero(filas: Entro[]) {
  const esc = (x: string) => (/[;"\n]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x);
  const n = (x: number) => x.toFixed(2).replace(".", ",");
  const cab = ["Fecha", "Cliente", "Línea", "Concepto", "Monto con IVA", "Base sin IVA", "IVA 15 %", "Confirmó", "Referencia"];
  return "\uFEFF" + [cab.join(";"), ...filas.map((f) => { const base = r2(f.monto / 1.15); return [f.fecha, f.cliente, NOMBRE_LINEA[f.linea], f.concepto, n(f.monto), n(base), n(r2(f.monto - base)), f.por, f.nota ?? ""].map(esc).join(";"); })].join("\r\n");
}
