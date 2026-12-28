// Lo que toca para cuidar a cada cliente con su web en vivo (sistema/152): informe del mes, aviso de temporada y alertas.
// Se arma en el servidor para la pantalla Hoy; nada se manda solo (hasta tener la API de WhatsApp Business).
import { primerMes, recorridoDe, cobroDe, ETAPAS_COBRO, dolaresMes, conIva, diaBonito, mensajeMensualidad, PLANES, avisoDeTemporada, consejoDelMes, leerTurnos, leerVisitas, mensajeInforme, mesAnterior, mesDe, nombreDelMes, proximaFecha, resumenVisitas, vigentes, fechaBonita, tokenPortal } from "@anonymo/pipeline";
import { conNube } from "@/lib/nube";
import type { VistaProspecto } from "@/lib/clientes";
import { estadoWeb, urlWeb, whatsappDe } from "@/lib/web-unmake";
import { baseUrl } from "@/lib/base";

export interface TareaCuidado {
  /** «publicar» (sistema/243): un negocio que arma su web él mismo; con su comprobante, se aprueba y sale en vivo. */
  tipo: "mensualidad" | "informe" | "temporada" | "google" | "preguntas" | "turnos" | "publicar" | "enlace";
  titulo: string;
  /** Solo publicar: cuántos pasos de su guía lleva. */
  avance?: { hechos: number; total: number };
  texto?: string;
  /** Lo que se le manda por WhatsApp, ya escrito. */
  mensaje?: string;
  /** El aviso sugerido para su web (temporada). */
  aviso?: string;
  /** Para «Ya lo mandé»: «informe:2026-11». */
  clave?: string;
  enlace?: string;
  /** El enlace va a otro sitio (Search Console, Google Maps): se abre aparte (sistema/161). */
  externo?: boolean;
  /** Solo mensualidad: lo que tiene que pagar, con IVA. */
  monto?: number;
  /** Solo mensualidad: el comprobante que subió el cliente, para verlo antes de aprobar (sistema/159). */
  comprobante?: { url: string; cuando: string };
  /** Solo mensualidad: en qué punto del acuerdo está. */
  etapa?: "pronto" | "recordar" | "pausar" | "volvemos" | "termina";
}
export interface ClienteCuidado { id: string; nombre: string; whatsapp?: string; tareas: TareaCuidado[] }
/** Cómo van las mensualidades de todos los que tienen su web en vivo (sistema/159). */
export interface ResumenCobros { clientes: number; mensual: number; porCobrar: number; atrasados: number; deuda: number }

// Solo las pruebas fijan el día (CUIDADO_AHORA en scripts/pruebas/nube.sh): el informe y las fechas dependen de la fecha.
const hoyReal = () => (process.env.CUIDADO_AHORA ? new Date(process.env.CUIDADO_AHORA) : new Date());

/** Pidió el enlace de su panel desde /mi-panel (sistema/248): el mensaje sale armado y lo manda Jay o Luna. */
async function tareaEnlace(p: VistaProspecto, id: string, e: Awaited<ReturnType<typeof estadoWeb>>): Promise<TareaCuidado[]> {
  if (!p.pideEnlace || !e) return [];
  const base = await baseUrl();
  const panel = `${base}/portal/${id}/mi-web?t=${await conNube([id], () => tokenPortal(id))}`;
  return [{ tipo: "enlace", titulo: "Pidió el enlace de su panel", texto: "Lo pidió con el WhatsApp de su negocio. Mándaselo tú: no se le manda solo.", clave: "enlace",
    mensaje: e.activa ? `Hola, aquí está el enlace de tu panel, para cambiar tu web desde el celular:\n${panel}\n\nGuárdalo en tu pantalla de inicio para tenerlo a mano.` : `Hola, aquí está el enlace para seguir armando tu web donde la dejaste:\n${panel}` }];
}

export async function cuidadoYCobros(prospectos: VistaProspecto[], ahora = hoyReal()): Promise<{ clientes: ClienteCuidado[]; cobros: ResumenCobros }> {
  const cobros: ResumenCobros = { clientes: 0, mensual: 0, porCobrar: 0, atrasados: 0, deuda: 0 };
  const mes = mesDe(ahora), pasado = mesAnterior(mes);
  const diaDelMes = Number(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Guayaquil", day: "2-digit" }).format(ahora));
  const fecha = proximaFecha(ahora);
  const conWeb = prospectos.filter((p) => p.pago && p.proyectoId);
  // Los que arman su web por su cuenta y todavía no publican (sistema/243): cómo van y, si ya pagaron, aprobar y publicar.
  const armando = await Promise.all(prospectos.filter((p) => p.sola && p.proyectoId && !p.pago).map(async (p): Promise<ClienteCuidado | undefined> => {
    const id = p.proyectoId!;
    const e = await estadoWeb(id).catch(() => undefined);
    if (!e?.autoservicio || !e.plantilla || e.activa) return undefined;
    const r = recorridoDe(e);
    const plan = PLANES[e.plan];
    const { monto } = primerMes(e, ahora);
    const c = e.plantilla.contenido;
    const falta = r.pasos.filter((x) => !x.listo && x.id !== "plan").map((x) => x.nombre.toLowerCase());
    return {
      id, nombre: c.nombre || e.negocio, whatsapp: whatsappDe(c) || undefined,
      tareas: [...(await tareaEnlace(p, id, e)), {
        tipo: "publicar",
        titulo: e.comprobante ? `Armó su web y pagó su primer mes · USD ${dolaresMes(monto)}` : r.puedePagar ? "Terminó su guía: le falta pagar su primer mes" : "Está armando su web",
        texto: e.comprobante ? `Plan ${plan.nombre}. Revisa que llegó la transferencia: al aprobar, su web sale en vivo.` : r.puedePagar ? `Eligió el plan ${plan.nombre} (USD ${dolaresMes(monto)} con IVA). Todavía no sube su comprobante.` : `Le falta: ${falta.join(", ")}.`,
        avance: { hechos: r.hechos, total: r.total },
        monto,
        enlace: `/estudio/${id}/web`,
        ...(e.comprobante ? { clave: "publicar", comprobante: { url: `/estudio/comprobante?r=${encodeURIComponent(e.comprobante.archivo)}`, cuando: e.comprobante.cuando } } : {}),
      }],
    };
  }));
  const out = await Promise.all(conWeb.map(async (p): Promise<ClienteCuidado | undefined> => {
    const id = p.proyectoId!;
    const e = await estadoWeb(id).catch(() => undefined);
    if (!e?.activa) return undefined;
    const c = e.plantilla?.contenido;
    const nombre = c?.nombre ?? e.negocio;
    const hecho = e.cuidado ?? {};
    const tareas: TareaCuidado[] = await tareaEnlace(p, id, e);
    // 0 · La mensualidad (sistema/159): primero, porque es lo que sostiene todo. Sale 3 días antes y queda hasta «Ya pagó».
    cobros.clientes++;
    cobros.mensual += conIva(PLANES[e.plan].precio);
    const cobro = cobroDe(e, ahora) ?? (e.comprobante ? cobroDe(e, ahora, 40) : undefined);
    if (cobro) {
      cobros.porCobrar++;
      if (cobro.atraso > 0) { cobros.atrasados++; cobros.deuda += cobro.total; }
      const plan = PLANES[e.plan].nombre;
      const cuando = cobro.atraso < 0 ? `vence en ${-cobro.atraso} ${cobro.atraso === -1 ? "día" : "días"}` : cobro.atraso === 0 ? "vence hoy" : `${cobro.atraso} ${cobro.atraso === 1 ? "día" : "días"} de atraso`;
      tareas.push({
        tipo: "mensualidad",
        titulo: cobro.meses.length > 1 ? `Debe ${cobro.meses.length} mensualidades · USD ${dolaresMes(cobro.total)}` : `Mensualidad · USD ${dolaresMes(cobro.mensual)}`,
        texto: `Plan ${plan} · desde el ${diaBonito(cobro.vence)}, ${cuando}. ${ETAPAS_COBRO[cobro.etapa].acuerdo}`,
        mensaje: mensajeMensualidad(nombre, plan, cobro),
        clave: `pago:${cobro.meses.join(",")}`,
        etapa: cobro.etapa,
        monto: cobro.total,
        ...(e.comprobante ? { comprobante: { url: `/estudio/comprobante?r=${encodeURIComponent(e.comprobante.archivo)}`, cuando: e.comprobante.cuando } } : {}),
      });
    }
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
    // 2b · Google (sistema/161): se hace una vez por web, apenas sale en vivo. Es lo que más ayuda a que la encuentren.
    const url = urlWeb(e, id, await baseUrl());
    if (!hecho["google:consola"]) tareas.push(e.dominio
      ? { tipo: "google", titulo: "Avisar a Google de su web", texto: `En Search Console agrega «${url}» como propiedad. Si pide verificar, elige «Etiqueta HTML» y pega el código en su web (estudio → Su web → Google). Después, en Sitemaps, envía «sitemap.xml».`, enlace: "https://search.google.com/search-console/welcome", externo: true, clave: "google:consola" }
      : { tipo: "google", titulo: "Avisar a Google de su web", texto: `En Search Console (propiedad unmake.studio) → Sitemaps, envía: ${url}/sitemap.xml`, enlace: "https://search.google.com/search-console/sitemaps?resource_id=sc-domain%3Aunmake.studio", externo: true, clave: "google:consola" });
    if (!hecho["google:perfil"]) tareas.push({ tipo: "google", titulo: "Su web en su perfil de Google", texto: "Lo que más ayuda a salir en «… cerca de mí». Lo hace el cliente desde su cuenta.", mensaje: `Hola ${nombre}, un paso que ayuda mucho a que te encuentren en Google: pon tu web en tu perfil de Google.\n\n1. Abre Google Maps y busca tu negocio.\n2. Toca «Editar perfil» → «Sitio web».\n3. Pega: ${url}\n\nSi quieres, lo hacemos juntos en una llamada de 5 minutos.`, ...(c?.mapa ? { enlace: c.mapa, externo: true } : {}), clave: "google:perfil" });
    // 3 · Lo que tiene pendiente en su web.
    if (sinRespuesta) tareas.push({ tipo: "preguntas", titulo: `${sinRespuesta} ${sinRespuesta === 1 ? "pregunta" : "preguntas"} sin responder en su asistente`, texto: "Ayúdale a responderlas: la próxima vez el asistente lo hace solo.", enlace: `/estudio/${id}/web` });
    if (c?.modulos?.turnos?.bloquear) {
      const n = vigentes(await leerTurnos(id), ahora).length;
      if (n) tareas.push({ tipo: "turnos", titulo: `${n} ${n === 1 ? "turno pedido" : "turnos pedidos"} desde su web`, enlace: `/estudio/${id}/web` });
    }
    return tareas.length ? { id, nombre, whatsapp: c ? whatsappDe(c) || undefined : undefined, tareas } : undefined;
  }));
  cobros.mensual = Math.round(cobros.mensual * 100) / 100;
  cobros.deuda = Math.round(cobros.deuda * 100) / 100;
  // Los que deben, primero; dentro de eso, el más atrasado arriba.
  const clientes = out.filter((x): x is ClienteCuidado => !!x);
  // Primero los que ya pagaron y esperan salir en vivo; los que siguen armando, al final.
  const listos = armando.filter((x): x is ClienteCuidado => !!x);
  const porPublicar = listos.filter((c) => c.tareas[0]!.clave), enCamino = listos.filter((c) => !c.tareas[0]!.clave);
  const peso = (c: ClienteCuidado) => { const t = c.tareas.find((x) => x.tipo === "mensualidad"); return t ? ["termina", "volvemos", "pausar", "recordar", "pronto"].indexOf(t.etapa!) : 9; };
  return { clientes: [...porPublicar, ...clientes.sort((a, b) => peso(a) - peso(b)), ...enCamino], cobros };
}
