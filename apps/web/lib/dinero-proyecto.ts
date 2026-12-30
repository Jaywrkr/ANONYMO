// El dinero visto por proyecto (sistema/260). Dinero ya decía cuánto entró y cuánto falta, movimiento por movimiento;
// aquí se junta por cliente y tipo de proyecto (web, contenido, otros), igual que en Proyectos. No guarda nada.
import type { Dinero, TipoDinero } from "./dinero";

const r2 = (n: number) => Math.round(n * 100) / 100;

/** El dinero de un cliente en un tipo de proyecto (sistema/260): lo que ya pagó, lo que debe y lo que paga al mes. */
export interface DineroProyecto { clave: string; cliente: string; tipo: TipoDinero; cobrado: number; cobradoMes: number; falta: number; atraso: number; alMes: number; ultimo?: string; ir?: string }

/** El mismo dinero, por proyecto: una fila por cliente y tipo. Primero quien debe, después quien más ha pagado. */
export function porProyecto(d: Pick<Dinero, "entro" | "falta" | "fijos">, mes: string): DineroProyecto[] {
  const m = new Map<string, DineroProyecto>();
  const de = (cliente: string, tipo: TipoDinero) => {
    const clave = `${tipo}:${cliente.trim().toLowerCase()}`;
    let x = m.get(clave);
    if (!x) { x = { clave, cliente: cliente.trim(), tipo, cobrado: 0, cobradoMes: 0, falta: 0, atraso: 0, alMes: 0 }; m.set(clave, x); }
    return x;
  };
  for (const r of d.entro) { const x = de(r.cliente, r.tipo); x.cobrado = r2(x.cobrado + r.monto); if (r.fecha.startsWith(mes)) x.cobradoMes = r2(x.cobradoMes + r.monto); if (!x.ultimo || r.fecha > x.ultimo) x.ultimo = r.fecha; }
  for (const r of d.falta) { const x = de(r.cliente, r.tipo); x.falta = r2(x.falta + r.monto); x.atraso = Math.max(x.atraso, r.atraso ?? 0); x.ir ??= r.ir; }
  for (const r of d.fijos) { const x = de(r.cliente, r.tipo); x.alMes = r2(x.alMes + r.monto); }
  return [...m.values()].sort((a, b) => b.atraso - a.atraso || b.falta - a.falta || b.cobrado - a.cobrado || a.cliente.localeCompare(b.cliente, "es"));
}
