// Lo que toca para cuidar a cada cliente con su web en vivo (sistema/152): informe del mes, aviso de temporada y alertas.
// Se arma en el servidor para la pantalla Hoy; nada se manda solo (hasta tener la API de WhatsApp Business).
import { avisoDeTemporada, consejoDelMes, leerTurnos, leerVisitas, mensajeInforme, mesAnterior, mesDe, nombreDelMes, proximaFecha, resumenVisitas, vigentes, fechaBonita } from "@anonymo/pipeline";
import type { VistaProspecto } from "@/lib/clientes";
import { estadoWeb, whatsappDe } from "@/lib/web-unmake";

export interface TareaCuidado {
  tipo: "informe" | "temporada" | "preguntas" | "turnos";
  titulo: string;
  texto?: string;
  /** Lo que se le manda por WhatsApp, ya escrito. */
  mensaje?: string;
  /** El aviso sugerido para su web (temporada). */
  aviso?: string;
  /** Para «Ya lo mandé»: «informe:2026-11». */
  clave?: string;
  enlace?: string;
}
export interface ClienteCuidado { id: string; nombre: string; whatsapp?: string; tareas: TareaCuidado[] }

// Solo las pruebas fijan el día (CUIDADO_AHORA en scripts/pruebas/nube.sh): el informe y las fechas dependen de la fecha.
const hoyReal = () => (process.env.CUIDADO_AHORA ? new Date(process.env.CUIDADO_AHORA) : new Date());

export async function cuidadoDeHoy(prospectos: VistaProspecto[], ahora = hoyReal()): Promise<ClienteCuidado[]> {
  const mes = mesDe(ahora), pasado = mesAnterior(mes);
  const diaDelMes = Number(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Guayaquil", day: "2-digit" }).format(ahora));
  const fecha = proximaFecha(ahora);
  const conWeb = prospectos.filter((p) => p.pago && p.proyectoId);
  const out = await Promise.all(conWeb.map(async (p): Promise<ClienteCuidado | undefined> => {
    const id = p.proyectoId!;
    const e = await estadoWeb(id).catch(() => undefined);
    if (!e?.activa) return undefined;
    const c = e.plantilla?.contenido;
    const nombre = c?.nombre ?? e.negocio;
    const hecho = e.cuidado ?? {};
    const tareas: TareaCuidado[] = [];
    const [vPasado, vAntes, vAhora] = await Promise.all([leerVisitas(id, pasado), leerVisitas(id, mesAnterior(pasado)), leerVisitas(id, mes)]);
    const sinRespuesta = [...(vPasado.sinRespuesta ?? []), ...(vAhora.sinRespuesta ?? [])].length;
    // 1 · El informe del mes que terminó: los primeros 10 días del mes, hasta que se mande.
    if (diaDelMes <= 10 && !hecho[`informe:${pasado}`]) {
      const r = resumenVisitas(vPasado, Object.keys(vAntes.dias).length ? vAntes : undefined);
      const consejo = consejoDelMes(r, { fotosDeEjemplo: !!e.plantilla && !e.plantilla.fotos.some((f) => f.includes("/img/")), sinRespuesta, horarioDeEjemplo: !!c && !c.horarioReal });
      tareas.push({ tipo: "informe", titulo: `Su informe de ${nombreDelMes(pasado)}`, texto: `${r.visita} visitas · ${r.whatsapp + r.llamada} contactos`, mensaje: mensajeInforme(nombre, pasado, r, consejo), clave: `informe:${pasado}` });
    }
    // 2 · La próxima fecha fuerte (en 14 días o menos), hasta que se proponga.
    if (fecha && !hecho[`temporada:${fecha.clave}`]) {
      const a = avisoDeTemporada(fecha, nombre);
      tareas.push({ tipo: "temporada", titulo: `${fecha.nombre.replace(/^el /, "").replace(/^la /, "").replace(/^./, (x) => x.toUpperCase())} ${fecha.faltan === 0 ? "es hoy" : fecha.faltan === 1 ? "es mañana" : `en ${fecha.faltan} días`}`, texto: fechaBonita(fecha.dia), mensaje: a.mensaje, aviso: e.plantilla ? a.aviso : undefined, clave: `temporada:${fecha.clave}` });
    }
    // 3 · Lo que tiene pendiente en su web.
    if (sinRespuesta) tareas.push({ tipo: "preguntas", titulo: `${sinRespuesta} ${sinRespuesta === 1 ? "pregunta" : "preguntas"} sin responder en su asistente`, texto: "Ayúdale a responderlas: la próxima vez el asistente lo hace solo.", enlace: `/estudio/${id}/web` });
    if (c?.modulos?.turnos?.bloquear) {
      const n = vigentes(await leerTurnos(id), ahora).length;
      if (n) tareas.push({ tipo: "turnos", titulo: `${n} ${n === 1 ? "turno pedido" : "turnos pedidos"} desde su web`, enlace: `/estudio/${id}/web` });
    }
    return tareas.length ? { id, nombre, whatsapp: c ? whatsappDe(c) || undefined : undefined, tareas } : undefined;
  }));
  return out.filter((x): x is ClienteCuidado => !!x);
}
