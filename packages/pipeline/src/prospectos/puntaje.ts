// Cuánto vale la pena escribirle a un negocio (0 a 100) y qué decirle (sistema/66). Sin IA: reglas fijas.
import type { Prospecto } from "./tipos.ts";
import { nombreDe } from "./nombre.ts";
import { PLANTILLAS_MUESTRA, type PlantillaMuestra } from "./tipos.ts";
import { contenidoMuestra, idMuestra, precioDe } from "./muestra.ts";
import { OFERTA } from "../oferta.ts";

export interface Puntaje {
  puntaje: number;
  /** Lo que está mal en su web, en palabras simples. */
  motivos: string[];
  /** Buenas estrellas y muchas reseñas: factura y cuida su imagen. */
  buenaFama: boolean;
}

const anioViejo = (anio?: number, hoy = new Date()) => !!anio && anio <= hoy.getFullYear() - 2;

export function puntuar(p: Prospecto, hoy = new Date()): Puntaje {
  const r = p.revision;
  const motivos: string[] = [];
  let puntaje = 0;

  if (!p.web) {
    puntaje = 70;
    motivos.push("Sin web");
  } else if (!r) {
    puntaje = 0; // todavía no se revisó
  } else if (r.estado === "social") {
    puntaje = 75;
    motivos.push(`Solo ${r.red}`);
  } else if (r.estado === "rota") {
    puntaje = 85;
    motivos.push(r.motivo);
  } else {
    puntaje = 15;
    if (!r.celular) { puntaje += 30; motivos.push("No se ve bien en celular"); }
    if (!r.https) { puntaje += 15; motivos.push("Sin candado (https)"); }
    if (anioViejo(r.anio, hoy)) { puntaje += 15; motivos.push(`Sin actualizar desde ${r.anio}`); }
    if (r.ms > 4000) { puntaje += 10; motivos.push("Carga lenta"); }
    if (!r.titulo) { puntaje += 5; motivos.push("Sin título en Google"); }
    if (r.hechaCon && /joomla|frontpage|dreamweaver/i.test(r.hechaCon)) { puntaje += 10; motivos.push(`Hecha en ${r.hechaCon}`); }
    else if (r.hechaCon && /wix|weebly|jimdo|godaddy|site123/i.test(r.hechaCon)) { puntaje += 5; motivos.push(`Hecha en ${r.hechaCon}`); }
  }

  const e = p.estrellas ?? 0;
  const n = p.resenas ?? 0;
  const buenaFama = e >= 4.5 && n >= 20;
  if (buenaFama) puntaje += 15;
  else if (e >= 4.2 && n >= 10) puntaje += 8;
  if (n >= 80) puntaje += 5;
  if (e && e < 3.5) puntaje -= 10;

  return { puntaje: Math.max(0, Math.min(100, puntaje)), motivos, buenaFama };
}

const SALUD = /odont|dent|m[eé]dic|fisio|psic|derma|pediat|cl[ií]nica/i;

/** La versión del primer mensaje que sale hoy. Súbela cuando cambie el mensaje, la imagen de WhatsApp o la entrada de la muestra. */
export const VERSION_MENSAJE = "v2";

/**
 * El primer mensaje (sistema/145): menos de 300 letras sin contar enlaces, su nombre en las primeras palabras (es lo que
 * se ve en la pantalla bloqueada), un solo enlace (su muestra, con su nombre en la imagen de WhatsApp), lo que le falla
 * en una frase y una pregunta fácil de contestar al final. Lo largo baja las respuestas.
 */
export function mensajeInicial(p: Prospecto, firma: string, hoy = new Date(), muestra?: string) {
  const r = p.revision;
  const nota = p.estrellas && p.resenas ? `${String(p.estrellas).replace(".", ",")} estrellas y ${p.resenas} reseñas en Google` : "";
  let problema: string;
  if (!p.web) problema = nota ? `Tienen ${nota} y todavía no tienen web.` : "Vi que todavía no tienen web.";
  else if (r?.estado === "social") problema = `Su enlace en Google lleva a ${r.red}, no a una web propia.`;
  else if (r?.estado === "rota") problema = "El enlace a su web en Google no abre.";
  else if (r?.estado === "ok" && !r.celular) problema = "Su web no se ve bien en el celular, que es desde donde los buscan.";
  else if (r?.estado === "ok" && anioViejo(r.anio, hoy)) problema = `Su web parece no actualizarse desde ${r.anio}.`;
  else problema = `Su web puede verse más profesional y traerles más ${SALUD.test(p.rubro) ? "pacientes" : "clientes"}.`;
  // La IA (sistema/137), en una sola frase.
  const ia = !p.web || r?.estado === "social" || r?.estado === "rota"
    ? "Hoy la gente le pregunta a ChatGPT a quién ir, y sin web la IA no los recomienda."
    : "Hoy la gente le pregunta a ChatGPT a quién ir, y la IA recomienda lo que puede leer en una web clara.";
  // Quién escribe (sistema/90): una persona con nombre y trabajo detrás genera menos desconfianza que un enlace solo.
  const quien = muestra?.includes("/m/") ? `\nQuién soy: ${muestra.split("/m/")[0]}/jay` : "";
  if (!muestra) return `Hola, ¿hablo con ${nombreDe(p)}? ${problema} ${ia} Les preparé una idea de cómo podría verse su web. ¿Se la puedo enviar por aquí?\n\n${firma}`;
  return `Hola, ¿hablo con ${nombreDe(p)}? Les armé una idea de cómo podría verse su web, sin compromiso: ${muestra}\n\n${problema} ${ia} ¿Qué les parece?\n\n${firma}${quien}`;
}

/** Solo los dígitos, con el código de Ecuador: «099 123 4567» → «593991234567». */
export function numeroInternacional(telefono?: string) {
  if (!telefono) return undefined;
  let d = telefono.replace(/\D/g, "");
  if (d.startsWith("0")) d = `593${d.slice(1)}`;
  return d.length >= 9 ? d : undefined;
}

/** Celular de Ecuador (09…): el único que seguro tiene WhatsApp. */
export const esCelular = (telefono?: string) => /^5939\d{8}$/.test(numeroInternacional(telefono) ?? "");

export function enlaceWhatsapp(telefono: string | undefined, texto: string) {
  const n = numeroInternacional(telefono);
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(texto)}` : undefined;
}

/** Lo que se le cuenta a Atlas al convertir un prospecto en pedido. */
/** Cómo está armada cada plantilla, para que quien haga la web final parta de lo que el cliente ya vio (sistema/85). */
const ESTRUCTURA: Record<PlantillaMuestra, string> = {
  brotes: "juguetona en crema con colores primarios suaves; Fredoka redonda con Nunito; titular que rebota palabra por palabra en colores; foto en tarjeta inclinada con stickers que giran; cinta de pastillas de colores; tarjetas de servicios que se deslizan de lado; caminito punteado que se dibuja; fotos tipo polaroid; nota de Google dentro de una estrella que gira; botones gorditos con sombra dura",
  brasa: "callejera en negro carbón con mostaza y rojo kétchup; Anton condensada gigante en mayúsculas con Space Grotesk; foto metida dentro del titular; sello circular que gira; cintas que corren con letra hueca; carta en filas grandes con foto redonda; paneles que se llenan de color; galería que pasa de lado; botones con sombra dura",
  mantel: "alta cocina en verde casi negro, marfil y dorado; Cormorant Garamond fina en cursiva con Jost; portada a pantalla completa con acercamiento lento; fotos que se abren desde el centro; filas que alternan con números romanos; menú enmarcado con doble filete; columnas de fotos a distinta velocidad; reserva eligiendo día y personas",
  atelier: "editorial de moda en rosa empolvado y tinta café; Bodoni Moda con Albert Sans; portada de revista con el titular alrededor de un óvalo; cinta en cursiva; servicios que muestran su foto en óvalo al pasar; galería tipo revista; botones finos con borde",
  navaja: "oscura en negro, hueso y bronce con grano de película; Oswald condensada con Space Mono; foto en blanco y negro con marco de bronce corrido; sello circular que gira; poste de barbero animado; servicios como pizarra con puntitos; trabajos que toman color al pasar",
  pulso: "deportiva en negro con verde neón o el color de la marca; Archivo de ancho variable: el titular se comprime al bajar; fotos en duotono con cortes en diagonal; números que suben; cinta inclinada; programas que muestran su foto al pasar; barra de avance del plan",
  toga: "revista jurídica en marfil, azul tinta y vino; Libre Caslon con Hanken Grotesk; titular con letra capital; sello que gira despacio; tres compromisos; áreas con el signo § que se abren; cita grande que se enciende; línea de tiempo que se dibuja",
  taller: "industrial en gris concreto, negro y naranja de seguridad; Familjen Grotesk con JetBrains Mono; fondo de cuadrícula de plano con cotas; franjas de seguridad que corren; fichas de servicios con código; antes y después que se arrastra; proceso con barra de avance",
  ocaso: "psicología como Haumind; Newsreader liviana con Figtree; portada en la noche de la marca con el retrato en una ventana en arco y, al lado, «¿Qué te trae por aquí?» con temas que arman el primer mensaje; tarjetas que se apilan; respiración",
  esmalte: "odontología con cara de marca como The Ordinary; Figtree gruesa con Libre Caslon; blanco puro, gotas de foto entre las letras y un mosaico de fotos en duotono de color atrevido",
  piedra: "spa de lujo como Mineral; Work Sans chica; cuadrícula de fotos grandes con líneas finas y texto en las esquinas, gris piedra y negro",
  arcilla: "yoga como OOMA; Gloock con DM Sans e IBM Plex Mono; la persona dentro de un arco sobre el estudio, arena y arcilla, tarjetas redondeadas",
  bruma: "dermatología estética como Synora; Archivo; foto grande con bruma pastel, titular enorme en mayúsculas, números de Google y carril de tarjetas con foto",
  pausa: "estudio de yoga y pilates como Momentus; Albert Sans; titular grande a la izquierda y la clase en una foto alta con quien la guía; tarjeta de color para la primera clase; cada clase con su foto; horario de la semana y una sección que propone la clase",
  rocio: "marca de cuidado de la piel; Italiana fina con Jost; un solo color de la marca en toda la página; portada con la promesa en dos tonos y la visita en tres fotos escalonadas unidas por una línea fina; líneas finas y fotos con el mismo tono cálido",
  sonrisa: "clínica dental que explica todo, como Orthosense; Outfit en dos pesos; portada en mosaico con el titular de pesos mezclados y «tu plan, por escrito»: una hoja con los pasos y el sello «sin sorpresas» sobre la foto; tratamientos que se abren con su foto; antes y después; recorrido paso a paso",
  refugio: "arena y salvia; Newsreader liviana y enorme con Figtree; foto dentro de una forma orgánica que se mueve; motivos como palabras sueltas; tarjetas de servicios que se apilan al bajar; bordes ondulados entre secciones; frase que se enciende palabra por palabra; ejercicio de respiración interactivo; preguntas; mapa y horario; cierre en el color de la marca",
  nitido: "póster suizo en papel gris cálido, negro y bloques del color de la marca; Schibsted Grotesk; la inicial del negocio gigante en un bloque de color; índice de servicios numerado que se pinta al pasar; números grandes en grilla; fotos que se abren de lado; texto vertical en el borde",
  grafico: "gradientes vivos que se mueven de fondo; tarjetas de vidrio; Bricolage Grotesque gruesa con DM Sans; titular con el degradado corriendo adentro; foto que se inclina hacia el cursor; fichas que flotan; banda de degradado con los números",
  sereno: "japandi en piedra y blanco; Italiana finísima con Karla; foto alta con una columna de texto vertical; servicios en filas anchas sin cajas; fotos que bajan como cortinas de papel; mucho silencio y movimientos lentos",
  mosaico: "collage artesanal sobre papel kraft; Gloock con Caveat a mano y Work Sans; fotos pegadas con cinta, inclinadas; bordes de papel rasgado; flechas y notas escritas a mano; lista en hoja de cuaderno",
  revista: "retro de los 70 en crema, café, naranja y mostaza con grano; Fraunces gruesa y suave con Outfit; sol de franjas que gira detrás de una foto redonda; titular que ondula; sellos redondos; fotos en arcos y círculos",
  noche: "vida nocturna casi negra con neón del color de la marca; Syne ancha con Sora; luz que sigue al cursor; titular que se enciende titilando; cintas de letra hueca; fotos con líneas de pantalla",
};

/**
 * El pedido que arranca de un prospecto. Lleva lo que Imán encontró y, desde sistema/85, la muestra que el cliente ya vio:
 * su plantilla, sus colores, sus servicios, su horario, sus fotos y lo acordado. La web final parte de ahí, no de cero.
 * `base` es la dirección del estudio (para los enlaces a la muestra y a las fotos).
 */
export function pedidoDesdeProspecto(p: Prospecto, hoy = new Date(), base = "") {
  const { motivos } = puntuar(p, hoy);
  const c = contenidoMuestra(p, hoy);
  const fama = p.estrellas ? `${p.estrellas} estrellas con ${p.resenas} reseñas en Google` : "sin reseñas en Google";
  const web = p.web ? `Su web actual es ${p.web} (${motivos.join(", ").toLowerCase() || "se puede mejorar"}).` : "No tiene web.";
  const id = idMuestra(p);
  const k = c.paleta;
  const deDonde = c.colorOrigen === "cliente" ? "lo eligió el propio negocio en su muestra" : c.colorOrigen === "mano" ? "el color de su marca" : c.colorOrigen === "logo" ? "sacado de su logo" : c.colorOrigen === "web" ? "sacado de su web actual" : "todavía no sabemos su color: su muestra va con el color típico de su oficio; pregúntale cuál es el suyo";
  const lineas = [
    `Una web para ${c.nombre}, ${p.rubro} en ${p.ciudad} (${fama}). ${web} Lo encontró Imán en clientes nuevos.`,
    c.nombre !== p.nombre ? `En Google se llama «${p.nombre}».` : "",
    "",
    "PARTE DE SU MUESTRA. El cliente ya vio esta idea y le gustó: la web final debe reconocerse como la misma, mejorada con sus datos reales.",
    base ? `- Muestra: ${base}/m/${id}` : "",
    `- Plantilla «${PLANTILLAS_MUESTRA[c.plantilla].nombre}»: ${ESTRUCTURA[c.plantilla]}.`,
    `- Colores (${deDonde}): marca ${k.bloque}, fondo ${k.fondo}, texto ${k.tinta}, botones ${k.acento}.`,
    `- Servicios que vio (${c.propia ? "algunos salen de su web" : "son de ejemplo: confírmalos con el cliente"}): ${c.servicios.join(", ")}.`,
    `- Horario${c.horarioReal ? " (el de Google)" : " (de ejemplo: pídeselo)"}: ${c.horario.map(([d, h]) => `${d} ${h}`).join("; ")}.`,
    c.direccion ? `- Dirección: ${c.direccion}.` : "",
    p.telefono ? `- WhatsApp y teléfono: ${p.telefono}.` : "",
    p.mapa ? `- Google Maps: ${p.mapa}` : "",
    p.fotos && base ? `- Fotos que subió el cliente (úsalas): ${Array.from({ length: p.fotos }, (_, i) => `${base}/m/${id}/fotos/${i + 1}`).join(" , ")}` : "- Todavía no subió fotos: pídele 3 (fachada o local, él o su equipo, un detalle de su trabajo).",
    `- Acordado: ${precioDe(p, OFERTA.web.precio)} dólares + IVA, una página, ${OFERTA.web.dias} días, ${OFERTA.web.rondas} rondas de cambios.${p.propuesta?.acepto ? " Ya aceptó la propuesta." : ""}`,
    p.notas ? `Notas: ${p.notas}` : "",
  ];
  return lineas.filter((l, i) => l || i === 2).join("\n");
}
