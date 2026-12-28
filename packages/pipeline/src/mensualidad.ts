// Mensualidades (sistema/159): quién tiene que pagar su plan, desde cuándo y qué dice el acuerdo según el atraso.
// Nada se cobra ni se pausa solo: el estudio muestra el mensaje listo para WhatsApp y Jay o Luna tocan «Ya pagó».
// El acuerdo de servicio (Docs «Acuerdo de servicio — Web Unmake»): la web trae 3 meses de plan incluidos; después se paga el
// mismo día de cada mes en que se publicó; 1–15 días recordatorio, 16–30 se pausan cambios y asistente, 31–89 «Volvemos pronto», 90+ termina.
import { leerMiWeb, guardarEstadoMiWeb, type EstadoMiWeb } from "./miweb.ts";
import { OFERTA, PLANES } from "./oferta.ts";

export const IVA = 0.15;
/** Lo que paga al mes, con IVA: 19 → 21,85. */
export const conIva = (n: number) => Math.round(n * (1 + IVA) * 100) / 100;
/** «21,85». */
export const dolaresMes = (n: number) => n.toFixed(2).replace(".", ",");

export type EtapaCobro = "pronto" | "recordar" | "pausar" | "volvemos" | "termina";
export const ETAPAS_COBRO: Record<EtapaCobro, { nombre: string; acuerdo: string }> = {
  pronto: { nombre: "Le toca pagar", acuerdo: "Todo normal." },
  recordar: { nombre: "Atrasado", acuerdo: "Del día 1 al 15: solo un recordatorio. Todo sigue funcionando." },
  pausar: { nombre: "Atrasado", acuerdo: "Del día 16 al 30: se pausan los cambios y el asistente. La web sigue en línea." },
  volvemos: { nombre: "Atrasado", acuerdo: "Del día 31 al 89: su web muestra «Volvemos pronto»." },
  termina: { nombre: "Atrasado", acuerdo: "Desde el día 90 el acuerdo termina: se le entregan sus datos." },
};

export interface CobroMensual {
  /** Los meses que debe, «2027-01», del más viejo al más nuevo. */
  meses: string[];
  /** El día que vence el más viejo, «2027-01-10». */
  vence: string;
  /** Días de atraso del más viejo (negativo: faltan días). */
  atraso: number;
  etapa: EtapaCobro;
  /** Con IVA, por mes y en total. */
  mensual: number;
  total: number;
}

const ZONA = "America/Guayaquil";
const diaLocal = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
const diasDelMes = (a: number, m: number) => new Date(Date.UTC(a, m + 1, 0)).getUTCDate();
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
/** «10 de enero». */
export const diaBonito = (f: string) => { const [, m, d] = f.split("-").map(Number); return `${d} de ${MESES[m! - 1]}`; };
/** «enero 2027». */
export const mesBonito = (k: string) => { const [a, m] = k.split("-").map(Number); return `${MESES[m! - 1]} ${a}`; };

/** Desde cuándo está en vivo. Las webs anteriores a sistema/159 no lo tienen anotado: se busca en su historia. */
export function fechaPublicada(e: EstadoMiWeb): string {
  if (e.publicada) return e.publicada;
  return e.historia.find((h) => /en vivo/i.test(h.que))?.cuando ?? e.creado;
}

/**
 * Los meses que no se cobran desde que salió en vivo: 3 si la web la hicimos nosotros (vienen con ella); 1 si la armó el
 * propio negocio (sistema/243), que es el primer mes que pagó para publicarla.
 */
export const mesesSinCobro = (e: Pick<EstadoMiWeb, "autoservicio">) => (e.autoservicio ? 1 : OFERTA.plan.mesesIncluidos);

/** Lo que debe hoy, o lo que vence en los próximos días. Sin nada que cobrar: undefined. */
export function cobroDe(e: EstadoMiWeb, ahora = new Date(), aviso = 3): CobroMensual | undefined {
  if (!e.activa) return undefined;
  const [a, m, d] = diaLocal(new Date(fechaPublicada(e))).split("-").map(Number) as [number, number, number];
  const hoy = diaLocal(ahora);
  const tope = diaLocal(new Date(ahora.getTime() + aviso * 86_400_000));
  const pagados = e.pagos ?? {};
  const meses: { k: string; f: string }[] = [];
  // Los meses incluidos no se cobran (3 con la web hecha por nosotros; el primero, ya pagado, si la armó él). Después, el mismo día (o el último del mes si no existe).
  for (let k = mesesSinCobro(e); k < 600; k++) {
    const am = a * 12 + (m - 1) + k, ya = Math.floor(am / 12), mm = am % 12;
    const f = `${ya}-${String(mm + 1).padStart(2, "0")}-${String(Math.min(d, diasDelMes(ya, mm))).padStart(2, "0")}`;
    if (f > tope) break;
    const clave = f.slice(0, 7);
    if (!pagados[clave]) meses.push({ k: clave, f });
  }
  if (!meses.length) return undefined;
  const vence = meses[0]!.f;
  const atraso = Math.round((Date.parse(`${hoy}T00:00:00Z`) - Date.parse(`${vence}T00:00:00Z`)) / 86_400_000);
  const etapa: EtapaCobro = atraso <= 0 ? "pronto" : atraso <= 15 ? "recordar" : atraso <= 30 ? "pausar" : atraso < 90 ? "volvemos" : "termina";
  const mensual = conIva(PLANES[e.plan].precio);
  return { meses: meses.map((x) => x.k), vence, atraso, etapa, mensual, total: Math.round(mensual * meses.length * 100) / 100 };
}

/** El mensaje para WhatsApp, en el tono de Unmake y según lo que dice el acuerdo. */
export function mensajeMensualidad(negocio: string, plan: string, c: CobroMensual) {
  const varios = c.meses.length > 1;
  const cuanto = varios ? `${c.meses.length} meses (${c.meses.map(mesBonito).join(", ")}): USD ${dolaresMes(c.total)} con IVA` : `USD ${dolaresMes(c.mensual)} con IVA`;
  const pagar = "Se paga por transferencia. Cuando la haga, suba la foto del comprobante en su panel (Inicio) y se lo confirmamos.";
  const lineas = c.etapa === "pronto"
    ? [`Hola ${negocio}, le escribe Unmake.`, `${c.atraso === 0 ? "Hoy" : `El ${diaBonito(c.vence)}`} toca la mensualidad de su web (plan ${plan}): ${cuanto}.`, pagar, "¡Gracias!"]
    : [
        `Hola ${negocio}, le escribe Unmake.`,
        `Está pendiente la mensualidad de su web desde el ${diaBonito(c.vence)}: ${cuanto}.`,
        c.etapa === "recordar" ? "Su web sigue funcionando normal." :
        c.etapa === "pausar" ? "Como dice el acuerdo, desde el día 16 de atraso se pausan los cambios y el asistente. Su web sigue en línea." :
        c.etapa === "volvemos" ? "Como dice el acuerdo, desde el día 31 de atraso su web muestra «Volvemos pronto». Sus datos están guardados." :
        "Como dice el acuerdo, con 90 días de atraso el servicio termina. Escríbanos para ponerse al día o para entregarle sus datos.",
        pagar,
        "Apenas pague, todo vuelve a funcionar en máximo 24 horas.",
      ];
  return lineas.join("\n");
}

/** «Ya pagó»: anota los meses pagados. La web la llama dentro de conNube, como los demás cambios de una web. */
export function marcarPagos(id: string, meses: string[], quien: "jay" | "luna", recibido?: { monto?: number; fecha?: string; nota?: string }): EstadoMiWeb {
  if (!meses.length || meses.some((k) => !/^\d{4}-(0[1-9]|1[0-2])$/.test(k))) throw new Error("No se reconoce qué mes marcar.");
  const e = leerMiWeb(id);
  if (!e) throw new Error("Esta web no existe.");
  // El monto que llegó (si se escribió), repartido entre los meses; si no, el precio del plan.
  if (recibido?.monto !== undefined && !(recibido.monto > 0 && recibido.monto <= 20_000)) throw new Error("Escribe el monto que llegó, en dólares.");
  const monto = recibido?.monto !== undefined ? Math.round((recibido.monto / meses.length) * 100) / 100 : conIva(PLANES[e.plan].precio);
  const cuando = new Date().toISOString();
  const nota = recibido?.nota?.trim().slice(0, 140) || undefined;
  const pagos = { ...(e.pagos ?? {}) };
  for (const k of meses) pagos[k] = { cuando, quien, monto, ...(recibido?.fecha ? { fecha: recibido.fecha } : {}), ...(nota ? { nota } : {}) };
  delete e.comprobante;
  // Los últimos 36 meses: suficiente para ver el historial, sin crecer sin fin.
  e.pagos = Object.fromEntries(Object.entries(pagos).sort((x, y) => y[0].localeCompare(x[0])).slice(0, 36));
  e.historia.push({ cuando, quien, que: `Pagó su mensualidad de ${meses.map(mesBonito).join(", ")}` });
  guardarEstadoMiWeb(id, e);
  return e;
}
