// El proyecto de contenido como ciclo (sistema/258). Una web tiene final; el contenido se repite cada mes:
// cada cuánto publica el cliente → cuántas piezas pide el mes → cuántos días hay ya listos por delante (el banco).
// No guarda nada: se calcula con los meses que ya existen. «Lista» quiere decir aprobada por el estudio.
import { DIAS_PUBLICACION, fechasDelMes, nombreMes, vecesPorSemana, type EstadoPieza, type MesContenido } from "./contenido.ts";

/** Con menos de estos días de banco, toca producir. */
export const META_BANCO = 7;
/** Hasta dónde se mira hacia adelante. */
const HORIZONTE = 62;

export const hoyCuencaISO = (ahora = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Guayaquil", year: "numeric", month: "2-digit", day: "2-digit" }).format(ahora);
const sumar = (fecha: string, dias: number) => new Date(Date.parse(`${fecha}T12:00:00Z`) + dias * 864e5).toISOString().slice(0, 10);
const entre = (a: string, b: string) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5);
const mesSiguiente = (mes: string) => { const [a, m] = mes.split("-").map(Number) as [number, number]; return m === 12 ? `${a + 1}-01` : `${a}-${String(m + 1).padStart(2, "0")}`; };

export type EstadoDia = EstadoPieza | "falta";
/** Un día de la tira: si se publica y cómo está su pieza. */
export interface DiaCiclo { fecha: string; publica: boolean; estado?: EstadoDia; mes?: string }

export interface PlanMes {
  mes: string;
  nombre: string;
  /** El id del mes armado, si existe. */
  id?: string;
  /** Cuántas piezas pide el mes con esta frecuencia. */
  necesarias: number;
  armadas: number;
  aprobadas: number;
  cambios: number;
  porRevisar: number;
}

export interface CicloContenido {
  cliente: string;
  nombre: string;
  canales: string;
  frecuencia: string;
  veces: number;
  /** Los días de la semana en que publica (0 = lunes). */
  dias: number[];
  hoy: string;
  /** Este mes y el que viene. */
  plan: [PlanMes, PlanMes];
  banco: {
    /** Días por delante con todo listo. */
    dias: number;
    /** Cuántas publicaciones listas hay por delante. */
    piezas: number;
    /** La última fecha cubierta. */
    hasta?: string;
    /** La primera publicación que no está lista: ahí se acaba el banco. */
    corte?: string;
  };
  nivel: "vacio" | "corto" | "bien";
  /** Las próximas tres semanas, día por día. */
  tira: DiaCiclo[];
  /** Lo que toca ahora, en una línea, y a dónde se va a hacerlo. */
  sigue: { que: "armar" | "revisar" | "nada"; texto: string; mes?: string; id?: string };
}

/**
 * El ciclo de un cliente. `meses` son sus meses armados (de cualquier fecha); `frecuencia` es la de su ficha
 * (si no hay, la del último mes armado).
 */
export function cicloContenido(o: { cliente: string; nombre: string; meses: MesContenido[]; frecuencia?: string; canales?: string; hoy?: string }): CicloContenido {
  const hoy = o.hoy ?? hoyCuencaISO();
  const meses = [...o.meses].sort((a, b) => b.mes.localeCompare(a.mes));
  const frecuencia = (o.frecuencia?.trim() || meses[0]?.frecuencia || "").trim();
  const veces = vecesPorSemana(frecuencia);
  const mesHoy = hoy.slice(0, 7);
  const porMes = new Map(meses.map((m) => [m.mes, m]));

  const planDe = (mes: string): PlanMes => {
    const m = porMes.get(mes);
    const r = { aprobadas: 0, cambios: 0, porRevisar: 0 };
    for (const p of m?.piezas ?? []) { if (p.estado === "aprobada") r.aprobadas++; else if (p.estado === "cambio") r.cambios++; else r.porRevisar++; }
    return { mes, nombre: nombreMes(mes), id: m?.id, necesarias: fechasDelMes(mes, frecuencia).length, armadas: m?.piezas.length ?? 0, ...r };
  };
  const plan: [PlanMes, PlanMes] = [planDe(mesHoy), planDe(mesSiguiente(mesHoy))];

  // Las publicaciones desde hoy: en un mes armado mandan sus piezas; en uno sin armar, las fechas que tocarían.
  const fin = sumar(hoy, HORIZONTE);
  const agenda: { fecha: string; estado: EstadoDia; mes: string }[] = [];
  for (let mes = mesHoy; mes <= fin.slice(0, 7); mes = mesSiguiente(mes)) {
    const m = porMes.get(mes);
    if (m) for (const p of m.piezas) agenda.push({ fecha: p.fecha, estado: p.estado, mes });
    else for (const f of fechasDelMes(mes, frecuencia)) agenda.push({ fecha: f, estado: "falta", mes });
  }
  const futuras = agenda.filter((x) => x.fecha >= hoy && x.fecha <= fin).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const i = futuras.findIndex((x) => x.estado !== "aprobada");
  const corte = i < 0 ? undefined : futuras[i]!.fecha;
  const listas = i < 0 ? futuras : futuras.slice(0, i);
  const dias = corte ? Math.max(0, entre(hoy, corte)) : HORIZONTE;
  // Sin nada listo, los días que faltan para la primera publicación no son banco.
  const banco = { dias: listas.length ? dias : 0, piezas: listas.length, hasta: listas.at(-1)?.fecha, corte };
  const nivel: CicloContenido["nivel"] = banco.piezas === 0 ? "vacio" : banco.dias < META_BANCO ? "corto" : "bien";

  const porFecha = new Map<string, { estado: EstadoDia; mes: string }>();
  for (const x of futuras) { const y = porFecha.get(x.fecha); if (!y || (y.estado === "aprobada" && x.estado !== "aprobada")) porFecha.set(x.fecha, x); }
  const tira: DiaCiclo[] = Array.from({ length: 21 }, (_, k) => { const fecha = sumar(hoy, k); const x = porFecha.get(fecha); return { fecha, publica: !!x, estado: x?.estado, mes: x?.mes }; });

  // Lo que toca: primero que exista el mes, después revisar lo que falta, después adelantar el que viene.
  const [este, viene] = plan;
  const quedanEsteMes = fechasDelMes(este.mes, frecuencia).some((f) => f >= hoy);
  const pendientes = (p: PlanMes) => p.cambios + p.porRevisar;
  let sigue: CicloContenido["sigue"];
  if (!este.id && quedanEsteMes) sigue = { que: "armar", texto: `Armar ${este.nombre}`, mes: este.mes };
  else if (este.id && pendientes(este)) sigue = { que: "revisar", texto: `Revisar ${pendientes(este)} ${pendientes(este) === 1 ? "pieza" : "piezas"} de ${este.nombre}`, mes: este.mes, id: este.id };
  else if (!viene.id) sigue = { que: "armar", texto: `Armar ${viene.nombre}`, mes: viene.mes };
  else if (pendientes(viene)) sigue = { que: "revisar", texto: `Revisar ${pendientes(viene)} ${pendientes(viene) === 1 ? "pieza" : "piezas"} de ${viene.nombre}`, mes: viene.mes, id: viene.id };
  else sigue = { que: "nada", texto: "Todo listo hasta fin del mes que viene" };

  return { cliente: o.cliente, nombre: o.nombre, canales: (o.canales?.trim() || meses[0]?.canales || "Instagram").trim(), frecuencia, veces, dias: DIAS_PUBLICACION[veces]!, hoy, plan, banco, nivel, tira, sigue };
}

/** El banco en una línea: «Banco para 9 días», «Sin banco: toca producir». */
export function textoBanco(c: Pick<CicloContenido, "banco" | "nivel">) {
  if (c.nivel === "vacio") return "Sin banco: toca producir";
  return `Banco para ${c.banco.dias} ${c.banco.dias === 1 ? "día" : "días"}${c.nivel === "corto" ? ": toca producir" : ""}`;
}

/** La frecuencia como se escribe en la ficha. */
export const textoFrecuencia = (veces: number) => (veces >= 7 ? "Todos los días" : `${veces} ${veces === 1 ? "vez" : "veces"} por semana`);
