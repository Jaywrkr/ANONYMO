// Lo que vale celebrar en el panel del cliente (sistema/172). Sin dependencias: se prueba solo.
/**
 * Lo que vale celebrar este mes (sistema/172): solo lo que pasó por primera vez en este mes, con datos reales.
 * `meses` va del más viejo al actual (el último es este mes).
 */
export function hitosDelMes(meses: { visita: number; contactos: number }[], recienEnGoogle = false): string[] {
  if (!meses.length) return [];
  const actual = meses[meses.length - 1]!;
  const antes = meses.slice(0, -1).reduce((a, m) => ({ visita: a.visita + m.visita, contactos: a.contactos + m.contactos }), { visita: 0, contactos: 0 });
  const ahora = { visita: antes.visita + actual.visita, contactos: antes.contactos + actual.contactos };
  const cruzo = (k: "visita" | "contactos", n: number) => antes[k] < n && ahora[k] >= n;
  const out: string[] = [];
  if (recienEnGoogle) out.push("Ya apareces en Google: tu web quedó registrada.");
  if (cruzo("contactos", 1)) out.push("Tu primer cliente te escribió desde tu web.");
  else for (const n of [100, 50, 10]) if (cruzo("contactos", n)) { out.push(`Ya van ${n} clientes que te escribieron desde tu web.`); break; }
  for (const n of [1000, 500, 100]) if (cruzo("visita", n)) { out.push(`Tu web ya la vieron ${n.toLocaleString("es-EC")} personas.`); break; }
  return out;
}
