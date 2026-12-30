// Todo lo que Unmake está haciendo, en una sola lista (sistema/257). Hasta aquí vivía en tres lugares: los proyectos de
// web, las ventas en trabajo (contenido, fotos, video) y los meses de contenido. Cada fila dice de qué tipo es, en qué
// va y a dónde se entra a trabajarla. No guarda nada: junta lo que ya existe.
import { avanceVenta, leerVentas, responsable, textoBanco, textoFrecuencia, type CicloContenido, type Proyecto } from "@anonymo/pipeline";
import { ciclos } from "./ciclo";
import { pendientes } from "./pendientes";
import { momento } from "./camino";
import { espacio } from "./espacio";

export type TipoTrabajo = "web" | "contenido" | "otro";
export const NOMBRE_TIPO: Record<TipoTrabajo, string> = { web: "Web", contenido: "Contenido", otro: "Otros" };
export interface Trabajo {
  clave: string;
  tipo: TipoTrabajo;
  cliente: string;
  /** Qué es: «Web», «Contenido de enero», «Sesión de fotos». */
  que: string;
  /** En qué va, en una línea. */
  etapa: string;
  /** toca = espera a alguien del estudio · marcha = avanza solo · listo = entregado o al día. */
  tono: "toca" | "marcha" | "listo";
  href: string;
  punto?: string;
  /** Avance de 0 a 1, cuando se puede medir. */
  avance?: number;
}

const ORDEN: Record<Trabajo["tono"], number> = { toca: 0, marcha: 1, listo: 2 };
const NOMBRE_PEDIDO: Record<string, string> = { web: "Web", marca: "Marca", lanzamiento: "Lanzamiento", todo: "Marca, web y lanzamiento" };

/** De qué tipo es un proyecto del estudio: una web, o lo demás. */
export const tipoDeProyecto = (p: Proyecto): TipoTrabajo => (p.pedido.tipo === "web" ? "web" : "otro");

export async function trabajos(yo: "jay" | "luna"): Promise<Trabajo[]> {
  const [{ vivos }, ventas, cuentas] = await Promise.all([
    pendientes(yo).catch(() => ({ vivos: [] as Proyecto[] })),
    leerVentas().then((v) => Object.values(v.ventas)).catch(() => []),
    ciclos().catch(() => [] as CicloContenido[]),
  ]);
  const filas: Trabajo[] = [];
  for (const p of vivos) {
    if (p.pedido.id.startsWith("_")) continue;
    const m = momento(p, yo, responsable(p, p.faseActual));
    filas.push({
      clave: `p-${p.pedido.id}`, tipo: tipoDeProyecto(p), cliente: p.pedido.cliente, que: NOMBRE_PEDIDO[p.pedido.tipo] ?? "Proyecto",
      etapa: m.ahora, tono: m.tono === "toca" || m.tono === "otro" || m.tono === "cortado" ? "toca" : m.tono === "vivo" || m.tono === "pausa" ? "marcha" : "listo",
      href: `/estudio/${p.pedido.id}`, punto: espacio(p.pedido.id, p.marca).punto,
    });
  }
  // Las ventas en trabajo: cada una es un encargo que alguien está haciendo. La web ya sale arriba como proyecto.
  for (const v of ventas) {
    if (v.estado !== "aceptada") continue;
    const lineas = v.lineas.filter((l) => l.servicio !== "web");
    if (!lineas.length) continue;
    const a = avanceVenta(v);
    filas.push({
      clave: `v-${v.id}`, tipo: lineas.some((l) => l.servicio === "contenido" || l.servicio === "estrategia") ? "contenido" : "otro",
      cliente: v.cliente, que: lineas.map((l) => l.nombre).join(" · "),
      etapa: a.sigue ? `Sigue: ${a.sigue.texto}` : "Todos los pasos hechos: falta entregar", tono: "toca",
      href: `/estudio/ventas/${v.id}`, avance: a.total ? a.hechos / a.total : undefined,
    });
  }
  // El contenido de cada cliente es un ciclo (sistema/258): manda cuánto banco tiene y qué toca ahora.
  for (const c of cuentas) {
    const p = c.plan.find((x) => x.id) ?? c.plan[0];
    filas.push({
      clave: `c-${c.cliente}`, tipo: "contenido", cliente: c.nombre, que: `Contenido · ${textoFrecuencia(c.veces).toLowerCase()}`,
      etapa: `${textoBanco(c)}${c.sigue.que === "nada" ? "" : ` · ${c.sigue.texto}`}`,
      tono: c.sigue.que === "nada" && c.nivel === "bien" ? "listo" : "toca", href: `/estudio/contenido/cuenta/${c.cliente}`, avance: p.armadas ? p.aprobadas / p.armadas : 0,
    });
  }
  return filas.sort((a, b) => ORDEN[a.tono] - ORDEN[b.tono] || a.cliente.localeCompare(b.cliente, "es"));
}
