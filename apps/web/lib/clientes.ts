// Ayudas del escritorio de Imán, clientes nuevos (sistema/66).
import { PLANES, dolaresMes, conIva, planesDeRubro, planDeNacimiento, acentoDe, contenidoMuestra, variacionesDe, cuentaWeb, datosTransferencia, ESTADOS_PROSPECTO, etapaDe, marcadorSemana, META_SEMANA, contactadoEn, idFicha, idMuestra, colorDe, mensajeCobro, mensajePago, mensajeSeguimiento, nombreDe, OFERTA, precioDe, tonoDe, plantillaDe, opcionesDe, tocaSeguimiento, enlaceWhatsapp, esCelular, mensajeInicial, pedidoDesdeProspecto, puntuar, ORDEN_PLANTILLAS, PLANTILLAS_MUESTRA, plantillaRetirada, type ListaProspectos, type Prospecto } from "@anonymo/pipeline";
import { quienEsta } from "@/lib/estudio";

export const mal = (error: string, status = 400) => Response.json({ error }, { status, headers: { "cache-control": "no-store" } });

/** Solo Jay y Luna. */
export async function permiso() {
  const yo = await quienEsta();
  if (!yo) return { error: mal("Tu sesión terminó. Vuelve a entrar.", 403) };
  return { yo };
}

/** Lo que ve el navegador de cada negocio: ya puntuado, con su mensaje y su enlace de WhatsApp. */
/** Quién firma el mensaje de cobro (sistema/144): quien le escribe, Jay o Luna. */
export const firmaCobro = (yo?: string) => (yo === "luna" ? "Luna · Unmake" : "Jay · Unmake");

/** El plan que eligió, como va en el mensaje del pago (sistema/256). */
const planElegido = (p: Prospecto) => (p.plan ? { nombre: PLANES[p.plan].nombre, alMes: dolaresMes(conIva(PLANES[p.plan].precio)), meses: OFERTA.plan.mesesIncluidos } : undefined);
/** La respuesta a «La quiero» (sistema/256): qué cuesta, qué incluye y sus planes, para elegir uno conversando. */
function mensajePlanes(p: Prospecto) {
  const total = precioDe(p, OFERTA.web.precio), ps = planesDeRubro(p.rubro).filter((x) => x.disponible);
  return [
    `¡Hola! Qué bueno que te gustó la web de ${nombreDe(p)}.`,
    `Te cuento cómo funciona: la dejamos lista con tus datos, tus fotos y tus colores, la ponemos en línea y te enseñamos a cambiarla tú. Cuesta USD ${total}${OFERTA.iva ? " + IVA" : ""}, una sola vez, e incluye ${OFERTA.plan.mesesIncluidos} meses de plan.`,
    "Después eliges cómo seguir cada mes:",
    ...ps.map((x) => `• ${x.nombre} · USD ${x.precio} al mes, con IVA. ${x.paraTi}`),
    "¿Cuál te sirve más? Si quieres lo vemos en una llamada corta.",
  ].join("\n\n");
}

export function vistaProspecto(p: Prospecto, firma: string, base: string, cobra?: string) {
  const { puntaje, motivos, buenaFama } = puntuar(p);
  // La muestra (sistema/72): su idea de web, en /m/<id>. El enlace va dentro del primer mensaje.
  const muestra = `${base}/m/${idMuestra(p)}`;
  // La propuesta (sistema/80): precio, plazos y «Aceptar», en /p/<id>. Va en el seguimiento.
  const propuesta = `${base}/p/${idMuestra(p)}`;
  // El adelanto de su estrategia (sistema/232): las tres primeras partes, con la marca de Unmake, en /e/<id>.
  const adelanto = `${base}/e/${idMuestra(p)}`;
  const seguir = mensajeSeguimiento(p, firma, muestra, propuesta, adelanto);
  const mensaje = p.mensaje ?? mensajeInicial(p, firma, new Date(), muestra);
  const ficha = idFicha(p.nombre);
  const q = new URLSearchParams({ q: pedidoDesdeProspecto(p, new Date(), base), cliente: nombreDe(p).slice(0, 80), ficha, prospecto: p.id });
  // Tiene ficha cuando ya hay relación o se volvió pedido (sistema/70).
  const conFicha = !!p.proyecto || ["respondio", "reunion", "cliente"].includes(p.estado);
  return {
    id: p.id,
    nombre: p.nombre,
    rubro: p.rubro,
    ciudad: p.ciudad,
    direccion: p.direccion,
    estrellas: p.estrellas,
    resenas: p.resenas,
    web: p.web,
    telefono: p.telefono,
    mapa: p.mapa,
    revisada: !p.web || !!p.revision,
    tipoWeb: !p.web ? "sin" : !p.revision ? "pendiente" : p.revision.estado,
    detalleWeb: p.revision?.estado === "ok" ? [p.revision.hechaCon ?? "web propia", `${(p.revision.ms / 1000).toFixed(1)} s`].join(" · ") : undefined,
    estado: p.estado,
    /** En qué paso del embudo está (sistema/89). Sin etapa: descartado. */
    etapa: etapaDe(p),
    notas: p.notas ?? "",
    mensaje,
    mensajePropio: p.mensaje !== undefined,
    whatsapp: enlaceWhatsapp(p.telefono, mensaje),
    celular: esCelular(p.telefono),
    puntaje,
    motivos,
    buenaFama,
    pedido: `/estudio/nuevo?${q}`,
    ficha: conFicha ? `/estudio/cliente/${ficha}` : undefined,
    proyecto: p.proyecto ? `/estudio/${p.proyecto}` : undefined,
    actualizado: p.actualizado,
    /** Cuándo se le escribió por primera vez (sistema/71): cuenta para la tanda del día. */
    contactado: contactadoEn(p),
    /** Lo que Sonda leyó en su web. */
    sonda: p.revision?.estado === "ok" ? p.revision.sonda : undefined,
    muestra,
    adelanto,
    /** Cuántas veces abrió el adelanto de su estrategia y si pidió la completa (sistema/233). */
    adelantoVistas: p.adelanto?.vistas ?? 0,
    quiereEstrategia: !!p.adelanto?.quiere,
    vistas: p.muestra?.vistas ?? 0,
    ultimaVista: p.muestra?.ultima,
    quiere: p.muestra?.quiere,
    /** Su plantilla (sistema/79) y si alguien la eligió a mano. */
    plantilla: plantillaDe(p),
    plantillaElegida: !!p.plantilla,
    /** Las dos plantillas de su rubro, la propia primero (sistema/136). */
    opciones: opcionesDe(p.rubro),
    /** Quién revisó su muestra y cuándo (sistema/136): solo las aprobadas entran a la tanda. */
    aprobada: p.aprobada?.cuando,
    aprobadaPor: p.aprobada?.por,
    /** Negocio de prueba (sistema/142). */
    prueba: !!p.prueba,
    /** El color de su muestra y de dónde salió (sistema/85): a mano, de su web o de su rubro. */
    color: colorDe(p, tonoDe(p.rubro)).color,
    colorOrigen: colorDe(p, tonoDe(p.rubro)).origen,
    /** Su color de acento (sistema/216): el elegido, el que se ve y las variaciones que se ofrecen. */
    ...(() => { const k = contenidoMuestra(p).paleta; return { color2: p.color2, acento: acentoDe(k, p.color2).vivo, variaciones: variacionesDe(k) }; })(),
    /** Cómo se le llama en su muestra y en los mensajes (sistema/83). */
    nombreMuestra: nombreDe(p),
    alias: p.alias ?? "",
    /** Su precio (sistema/82): el que se puso a mano o el de la oferta. */
    precio: precioDe(p, OFERTA.web.precio),
    precioPropio: p.precio !== undefined,
    precioOferta: OFERTA.web.precio,
    fotos: p.fotos ?? 0,
    /** Las fotos las puso el estudio (sistema/87), no el negocio. */
    fotosEstudio: !!p.fotosEstudio && !!p.fotos,
    /** Probó el asistente de demostración de su muestra (sistema/87). */
    proboAsistente: !!p.muestra?.chat,
    /** Seguimiento y propuesta (sistema/80). */
    propuesta,
    tocaSeguimiento: tocaSeguimiento(p),
    seguimiento: p.seguimiento,
    mensajeSeguimiento: seguir,
    whatsappSeguimiento: enlaceWhatsapp(p.telefono, seguir),
    vistasPropuesta: p.propuesta?.vistas ?? 0,
    acepto: p.propuesta?.acepto,
    /** Para quien aceptó (sistema/81): el WhatsApp con el pedido del primer pago. */
    whatsappCobro: p.propuesta?.acepto ? enlaceWhatsapp(p.telefono, mensajeCobro(nombreDe(p), firma, precioDe(p, OFERTA.web.precio), OFERTA.iva)) : undefined,
    /** Cobro directo (sistema/144): el WhatsApp para pedir la transferencia, firmado por quien cobra; si le escribió y si pagó. */
    whatsappPago: p.propuesta?.acepto
      ? enlaceWhatsapp(p.telefono, mensajeCobro(nombreDe(p), firmaCobro(cobra), precioDe(p, OFERTA.web.precio), OFERTA.iva, { datos: datosTransferencia(), subir: `${base}/pagar/${idMuestra(p)}` }))
      : enlaceWhatsapp(p.telefono, mensajePago(nombreDe(p), firmaCobro(cobra), precioDe(p, OFERTA.web.precio), OFERTA.iva, propuesta, datosTransferencia(), `${base}/pagar/${idMuestra(p)}`, planElegido(p))),
    /** Conversar y elegir su plan (sistema/256): los planes dichos para su rubro, el elegido y el sugerido. */
    plan: p.plan,
    planes: planesDeRubro(p.rubro).filter((x) => x.disponible).map((x) => ({ id: x.id, nombre: x.nombre, precio: x.precio, paraTi: x.paraTi, hace: x.hace })),
    planSugerido: planDeNacimiento(contenidoMuestra(p)),
    mesesIncluidos: OFERTA.plan.mesesIncluidos,
    whatsappPlanes: enlaceWhatsapp(p.telefono, mensajePlanes(p)),
    mensajePlanes: mensajePlanes(p),
    /** El chat con el negocio, sin mensaje armado (para mandarle su web y su panel). */
    chat: enlaceWhatsapp(p.telefono, "")?.replace(/\?text=$/, ""),
    cobro: p.cobro?.cuando,
    cobroPor: p.cobro?.por,
    pago: p.pago?.cuando,
    /** El comprobante que subió desde su propuesta (sistema/159): se ve en Cobrar para aprobar el pago. */
    comprobante: p.comprobante?.cuando,
    comprobanteUrl: p.comprobante ? `/estudio/comprobante?r=${encodeURIComponent(p.comprobante.archivo)}` : undefined,
    /** Su cuenta (sistema/159): total con IVA, anticipo, saldo, lo pagado y lo que falta. */
    cuenta: cuentaWeb(p),
    proyectoId: p.proyecto,
    /** Arma su web por su cuenta (sistema/243): desde cuándo. */
    sola: p.sola,
    /** Pidió que le reenvíen su enlace (sistema/248). */
    pideEnlace: p.pideEnlace,
    propio: p.propio,
  };
}
export type VistaProspecto = ReturnType<typeof vistaProspecto>;

export const vistaLista = (l: ListaProspectos, base: string, cobra?: string) => ({
  firma: l.firma,
  numero: l.numero ?? "",
  /** El marcador de la semana y su meta de mensajes (sistema/89). */
  // Los negocios de prueba (sistema/142) no cuentan en el marcador.
  semana: marcadorSemana(Object.values(l.prospectos).filter((p) => !p.prueba), OFERTA.web.precio),
  meta: l.meta ?? META_SEMANA,
  prospectos: Object.values(l.prospectos).map((p) => vistaProspecto(p, l.firma, base, cobra)),
  /** Las 16 plantillas por su nombre (sistema/136), para elegir sin importar el pipeline en el navegador. */
  plantillas: NOMBRES_PLANTILLA,
});
// Las retiradas (sistema/192) se pueden elegir a mano, pero lo dicen.
const NOMBRES_PLANTILLA: [string, string][] = ORDEN_PLANTILLAS.map((k) => [k, `${PLANTILLAS_MUESTRA[k].nombre}${plantillaRetirada(k) ? " · retirada" : ""}`]);
export type VistaLista = ReturnType<typeof vistaLista>;
/** La lista cuando no se pudo leer o todavía no hay nada. */
export const listaVacia = (): VistaLista => ({ firma: "", numero: "", semana: marcadorSemana([], OFERTA.web.precio), meta: META_SEMANA, prospectos: [], plantillas: NOMBRES_PLANTILLA });

export const ESTADOS = Object.entries(ESTADOS_PROSPECTO) as [Prospecto["estado"], string][];
