// Los datos del Inicio del panel del cliente (sistema/158): sus meses, qué tan completa está su web, cómo lo ve Google,
// lo que se hizo en su web y lo que se viene. Todo sale de lo que ya guardamos; nada inventado.
import { hitosDelMes } from "@anonymo/pipeline";
import { leerProspectos, numeroInternacional, cobroDe, diaBonito, dolaresMes, avisoDeTemporada, consejoDelMes, fechaBonita, leerVisitas, mesAnterior, nombreDelMes, proximaFecha, resumenVisitas, type EstadoMiWeb, type MesVisitas, type PLANES, type ResumenVisitas, type WebPlantilla } from "@anonymo/pipeline";
import type { MesCorto, PasoHecho, PuntoSalud } from "@/components/portal/InicioPanel";

const CORTO = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const fechaCorta = (iso: string) => { const d = new Date(iso); return `${d.toLocaleDateString("es-EC", { day: "numeric", timeZone: "America/Guayaquil" })} ${CORTO[Number(d.toLocaleDateString("en-CA", { month: "2-digit", timeZone: "America/Guayaquil" })) - 1]}`; };
/** El registro está escrito para el estudio («Puso su web en vivo»): aquí se le habla al cliente. */
function aTi(que: string, suyo: boolean) {
  let x = que.replace(/ \(plantilla «[^»]*»\)/, "").replace(/ \(versión \d+, /, " (").replace(/\bsu web\b/g, "tu web").replace(/\bsu dominio\b/g, "tu dominio");
  if (suyo) return x.replace(/^Cambió /, "Cambiaste ").replace(/^Deshizo/, "Deshiciste");
  return x.replace(/^Puso /, "Pusimos ").replace(/^Creó /, "Creamos ").replace(/^Cambió /, "Cambiamos ").replace(/^Sacó /, "Sacamos ").replace(/^Pasó a /, "Pasamos a ").replace(/^Deshizo/, "Deshicimos");
}
const ahora = () => (process.env.CUIDADO_AHORA ? new Date(process.env.CUIDADO_AHORA) : new Date());

export async function datosInicio({ id, t, e, w, plan, datos, informe, mes, sinRespuesta, turnos, direccion, ir }: {
  id: string; t: string; e: EstadoMiWeb; w: WebPlantilla; plan: (typeof PLANES)[keyof typeof PLANES]; datos: MesVisitas; informe: ResumenVisitas; mes: string;
  sinRespuesta: number; turnos: number; direccion: string; ir: { editar: string; asistente?: string; resenas?: string; plan?: string; pedir?: string };
}) {
  const c = w.contenido;
  // El WhatsApp de Unmake (sistema/167), para que pida su dominio con un toque.
  const numeroUnmake = await leerProspectos().then((l) => numeroInternacional(l.numero), () => undefined);
  // Los últimos 6 meses (desde que existe su web), para ver la tendencia.
  const lista: string[] = [mes];
  while (lista.length < 6) lista.unshift(mesAnterior(lista[0]!));
  const creado = e.creado.slice(0, 7);
  const usados = lista.filter((m) => m >= creado);
  const meses: MesCorto[] = await Promise.all((usados.length ? usados : [mes]).map(async (m) => {
    const v = m === mes ? datos : await leerVisitas(id, m);
    const r = resumenVisitas(v);
    return { mes: m, corto: CORTO[Number(m.slice(5, 7)) - 1]!, visita: r.visita, contactos: r.whatsapp + r.llamada };
  }));

  const fotosPropias = w.fotos.some((f) => f.includes("/fotos/") || f.includes("/img/"));
  const salud: PuntoSalud[] = [
    { id: "linea", ok: !!e.activa, titulo: "En línea, las 24 horas", detalle: "Con candado de seguridad (https), rápida en el celular y con copia de respaldo." },
    // En Google (sistema/161): registrada en Search Console y puesta en su perfil de Google Maps.
    ...(e.activa ? [{ id: "en-google", ok: !!(e.cuidado?.["google:consola"] && e.cuidado?.["google:perfil"]), titulo: e.cuidado?.["google:consola"] && e.cuidado?.["google:perfil"] ? "Registrada en Google y en tu perfil de Maps" : "Tu web en tu perfil de Google", detalle: e.cuidado?.["google:perfil"] ? (e.cuidado?.["google:consola"] ? "Google ya conoce tu web y la muestra en tu perfil: así te encuentran en «… cerca de mí»." : "Ya está en tu perfil. Nosotros la estamos registrando en Google.") : `Abre tu perfil en Google Maps, toca «Editar perfil» → «Sitio web» y pega: ${direccion.replace(/^https?:\/\//, "")}. Es lo que más ayuda a que te encuentren.`, ...(e.cuidado?.["google:perfil"] ? {} : { accion: { texto: "Abrir mi perfil en Google Maps", href: c.mapa || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${c.nombre} ${c.ciudad}`)}`, externo: true } }) }] : []),
    { id: "google", ok: true, titulo: "Lista para Google y la IA", detalle: "Tu nombre, rubro, horario, dirección y preguntas, escritos como los leen Google y ChatGPT." },
    { id: "fotos", ok: fotosPropias, titulo: fotosPropias ? "Con fotos de tu negocio" : "Fotos de tu negocio", detalle: fotosPropias ? "Las fotos propias generan más confianza que las de ejemplo." : "Ahora tiene fotos de ejemplo. Las webs con fotos propias reciben más mensajes.", accion: { texto: "Subir mis fotos", href: ir.editar } },
    { id: "horario", ok: !!c.horarioReal, titulo: c.horarioReal ? "Tu horario, confirmado" : "Tu horario", detalle: c.horarioReal ? "Tu web dice si estás abierto en este momento." : "Confírmalo para que tu web diga si estás abierto ahora.", accion: { texto: "Revisar mi horario", href: ir.editar } },
    { id: "servicios", ok: !!c.propia, titulo: c.propia ? "Tus servicios, con tus palabras" : "Tus servicios", detalle: c.propia ? "Lo que ofreces y sus precios, como lo dices tú." : "Son de ejemplo para tu rubro. Pon los tuyos y, si quieres, sus precios.", accion: { texto: "Poner mis servicios", href: ir.editar } },
    { id: "whatsapp", ok: !!c.telefono, titulo: "Tu WhatsApp en cada botón", detalle: c.telefono ? "Quien quiere algo te escribe con un toque." : "Sin tu número, los botones no llevan a ningún lado.", accion: { texto: "Poner mi WhatsApp", href: ir.editar } },
    ...(plan.asistente ? [{ id: "asistente", ok: e.asistente.activo && !sinRespuesta, titulo: "Tu asistente, respondiendo", detalle: !e.asistente.activo ? "Apagado: enciéndelo y responde a tus clientes a cualquier hora." : sinRespuesta ? `Tiene ${sinRespuesta} ${sinRespuesta === 1 ? "pregunta" : "preguntas"} que no supo responder.` : "Responde solo con tu horario, ubicación y servicios.", accion: ir.asistente ? { texto: e.asistente.activo ? "Responderlas" : "Encenderlo", href: ir.asistente } : undefined }] : []),
    // Su plan (sistema/159): cuándo es el próximo pago, o desde cuándo está pendiente. Sin cobrarle nada desde aquí.
    ...(e.activa ? (() => {
      // Lo que ya venció (hasta hoy) y, si está al día, el próximo pago (en los próximos 40 días).
      const vencido = cobroDe(e, ahora(), 0), c40 = cobroDe(e, ahora(), 40);
      const debe = vencido && vencido.atraso > 0;
      return [{ id: "plan", ok: !debe, titulo: debe ? `Tu plan ${plan.nombre}, pendiente` : `Tu plan ${plan.nombre}, al día`, detalle: !c40 ? "Todo pagado." : debe ? `Pendiente desde el ${diaBonito(vencido.vence)}: USD ${dolaresMes(vencido.total)} con IVA. Arriba tienes los datos para transferir y subir tu comprobante.` : `Próximo pago: ${c40.atraso === 0 ? "hoy" : `el ${diaBonito(c40.vence)}`}, USD ${dolaresMes(c40.mensual)} con IVA.` , ...(ir.plan ? { accion: { texto: "Ver los planes", href: ir.plan } } : {}) }];
    })() : []),
    { id: "dominio", ok: !!e.dominio, titulo: e.dominio ? `Con tu dominio: ${e.dominio}` : "Tu propio dominio", detalle: e.dominio ? "Tu dirección propia, más fácil de recordar." : "Con tunegocio.com te ves más serio y es más fácil de recordar. Pídenoslo y lo conectamos." , ...(e.dominio || !numeroUnmake ? {} : { accion: { texto: "Pedirlo por WhatsApp", href: `https://wa.me/${numeroUnmake}?text=${encodeURIComponent(`Hola, quiero un dominio propio para mi web de ${c.nombre}.`)}`, externo: true } }) },
  ];

  const titulo = `${c.nombre} · ${c.rubro.charAt(0).toUpperCase() + c.rubro.slice(1)} en ${c.ciudad}`;
  const google = {
    titulo, url: direccion.replace(/^https?:\/\//, "").replace(/\/$/, ""), descripcion: c.bajada,
    datos: [c.rubro && "Rubro", c.direccion && "Dirección", c.horario?.length && "Horario", c.telefono && "WhatsApp", c.servicios?.length && "Servicios", c.preguntas?.length && "Preguntas frecuentes", "Mapa"].filter(Boolean) as string[],
  };

  // Lo que se hizo: sus cambios y los nuestros, lo más nuevo primero.
  const pasos: PasoHecho[] = [
    ...e.historia.filter((h) => h.que && !h.que.startsWith("Pagó su mensualidad")).map((h) => ({ cuando: h.cuando, quien: (h.quien === "cliente" ? "tú" : "Unmake") as PasoHecho["quien"], que: aTi(h.que, h.quien === "cliente") })),
    ...Object.entries(e.cuidado ?? {}).map(([k, v]) => ({ cuando: v.cuando, quien: "Unmake" as const, que: k.startsWith("informe:") ? `Te mandamos tu informe de ${nombreDelMes(k.slice(8))}` : "Te propusimos un aviso para la temporada" })),
    ...(e.historia.some((h) => h.que.startsWith("Creó su web")) ? [] : [{ cuando: e.creado, quien: "Unmake" as const, que: "Creamos tu web" }]),
  ].sort((a, b) => b.cuando.localeCompare(a.cuando)).slice(0, 7).map((p) => ({ ...p, cuando: fechaCorta(p.cuando) }));

  const f = proximaFecha(ahora(), 21);
  const proxima = f ? { nombre: f.nombre, cuando: fechaBonita(f.dia), faltan: f.faltan, aviso: avisoDeTemporada(f, c.nombre).aviso } : undefined;
  const consejo = consejoDelMes(informe, { fotosDeEjemplo: !fotosPropias, sinRespuesta, horarioDeEjemplo: !c.horarioReal });

  // Los primeros días (sistema/172): mientras no hay visitas, en vez de ceros, cómo buscarse y su web como la ven.
  const totalVisitas = meses.reduce((n, m) => n + m.visita, 0);
  const diasEnLinea = e.publicada ? Math.floor((Date.now() - Date.parse(e.publicada)) / 86_400_000) : 0;
  const primeros = e.activa && (totalVisitas === 0 || diasEnLinea < 14) ? { busqueda: `${c.nombre} ${c.ciudad}`, web: direccion } : undefined;
  const consola = e.cuidado?.["google:consola"]?.cuando;
  const hitos = hitosDelMes(meses, !!consola && consola.slice(0, 7) === mes);

  return { negocio: c.nombre, mesNombre: nombreDelMes(mes), r: informe, datos, meses, turnosMes: turnos, sinRespuesta, salud, google, pasos, proxima, consejo, aviso: w.aviso, ir, id, t, primeros, hitos };
}

