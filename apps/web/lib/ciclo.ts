// Los proyectos de contenido del estudio (sistema/258): un ciclo por cliente, armado con sus meses y su ficha.
import { cicloContenido, leerFichas, listarMeses, type CicloContenido, type MesContenido } from "@anonymo/pipeline";

export async function ciclos(hoy?: string): Promise<CicloContenido[]> {
  const [meses, fichas] = await Promise.all([listarMeses(), leerFichas().then((l) => l.fichas).catch(() => ({}) as Record<string, { nombre: string; saber?: Record<string, string> }>)]);
  const porCliente = new Map<string, MesContenido[]>();
  for (const m of meses) porCliente.set(m.cliente, [...(porCliente.get(m.cliente) ?? []), m]);
  const orden = { vacio: 0, corto: 1, bien: 2 } as const;
  return [...porCliente].map(([cliente, ms]) => {
    const f = fichas[cliente];
    return cicloContenido({ cliente, nombre: ms[0]!.nombre, meses: ms, frecuencia: f?.saber?.frecuencia, canales: f?.saber?.canales, hoy });
  }).sort((a, b) => orden[a.nivel] - orden[b.nivel] || a.banco.dias - b.banco.dias || a.nombre.localeCompare(b.nombre, "es"));
}

export const cicloDe = async (cliente: string) => (await ciclos()).find((c) => c.cliente === cliente);

/** A dónde se va a hacer lo que toca. */
export const hrefSigue = (c: CicloContenido) =>
  c.sigue.que === "revisar" && c.sigue.id ? `/estudio/contenido/${c.sigue.id}` : c.sigue.que === "armar" ? `/estudio/contenido?cliente=${c.cliente}&mes=${c.sigue.mes}#armar` : `/estudio/contenido/cuenta/${c.cliente}`;
