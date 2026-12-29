// La muestra de cada prospecto (sistema/72): una idea de su web, armada sin IA con lo que ya se sabe del negocio.
// Se abre en /m/<id>. Cada vez que el negocio la abre, queda anotado y Jay recibe un aviso.
import type { Nota } from "./notas.ts";
import { hoySegun as hoySegunH } from "./horario.ts";
import { createHash } from "node:crypto";
import { slug } from "../solicitudes.ts";
import { grupoFotos } from "./fotos-rubro.ts";
import { GRUPOS_RUBRO, ORDEN_PLANTILLAS, plantillaRetirada, type PlantillaMuestra, type Prospecto } from "./tipos.ts";
import { COLOR_OFICIO, colorDe, paletaMuestra, type OrigenColor, type Paleta, type Tono } from "./paleta.ts";
export type { Tono } from "./paleta.ts";
import { nombreDe } from "./nombre.ts";
import { modulosDeMuestra, type Modulos } from "./modulos.ts";

/** El id de la muestra: el nombre y una huella del lugar. No hace falta guardarlo: siempre sale igual. */
export function idMuestra(p: Pick<Prospecto, "id" | "nombre">) {
  const base = slug(p.nombre).slice(0, 40).replace(/-+$/, "") || "negocio";
  return `${base}-${createHash("sha256").update(`muestra:${p.id}`).digest("hex").slice(0, 6)}`;
}

export const idMuestraValido = (id: string) => /^[a-z0-9][a-z0-9-]{2,60}$/.test(id);

export function buscarPorMuestra<T extends Pick<Prospecto, "id" | "nombre">>(prospectos: Record<string, T>, id: string) {
  return Object.values(prospectos).find((p) => idMuestra(p) === id);
}


export function tonoDe(rubro: string): Tono {
  const r = rubro.toLowerCase();
  for (const g of GRUPOS_RUBRO) if (g.busquedas.some((b) => r.includes(b.toLowerCase()))) return g.id as Tono;
  if (/odont|dent|m[eé]dic|cl[ií]nica|fisio|psic|derma|pediat|veterin|[oó]ptica/.test(r)) return "salud";
  if (/abogad|notar|contab|legal|jur[ií]d/.test(r)) return "legal";
  if (/spa|barber|est[eé]tic|belleza|sal[oó]n|gimnas|u[ñn]as|peluquer|yoga|pilates|facial|masaj/.test(r)) return "belleza";
  return "otro";
}

const SERVICIOS: Record<Tono, string[]> = {
  salud: ["Primera consulta", "Tratamientos", "Controles y seguimiento", "Agenda en línea"],
  legal: ["Asesoría inicial", "Trámites y contratos", "Acompañamiento en tu caso", "Agenda tu reunión"],
  belleza: ["Tratamientos", "Paquetes", "Promociones del mes", "Reserva tu turno"],
  otro: ["Lo que hacemos", "Cómo trabajamos", "Preguntas frecuentes", "Contacto"],
};

/** Servicios de ejemplo por oficio (sistema/84): «Ortodoncia» le dice más a un odontólogo que «Tratamientos». Cada uno con su línea. */
const OFICIOS: [RegExp, [string, string][]][] = [
  [/odont|dent|ortodon/, [["Limpieza y prevención", "Revisión, limpieza y un plan claro para tu boca."], ["Ortodoncia", "Brackets y alineadores, con controles cada mes."], ["Blanqueamiento", "Resultados que se notan desde la primera sesión."], ["Implantes y coronas", "Recupera tu sonrisa con piezas que duran."]]],
  [/psic|terap(eu|ia) (individual|de pareja)|psiqu/, [["Terapia individual", "Un espacio para ti, a tu ritmo."], ["Terapia de pareja", "Para volver a entenderse y decidir juntos."], ["Niños y adolescentes", "Acompañamos a tu hijo y a la familia."], ["Sesiones en línea", "Desde donde estés, con la misma atención."]]],
  [/pediat|neonat/, [["Control del niño sano", "Crecimiento, desarrollo y todas tus preguntas."], ["Vacunas", "El esquema al día, sin filas."], ["Recién nacidos", "Los primeros controles, con calma."], ["Consultas del día", "Si tu hijo amaneció mal, te vemos hoy."]]],
  [/fisio|rehabil|kinesi|quiropr/, [["Lesiones y esguinces", "Vuelve a moverte sin dolor, paso a paso."], ["Terapia deportiva", "Para entrenar y competir sin recaer."], ["Espalda y cuello", "Alivio y ejercicios para que no vuelva."], ["Después de una cirugía", "Rehabilitación guiada hasta el alta."]]],
  [/yoga|pilates|meditaci|mindful|barre|stretch/, [["Pilates reformer", "Fuerza y control, en grupos de máximo ocho."], ["Yoga", "Flow, suave y para empezar desde cero."], ["Mat pilates", "Centro fuerte y espalda sin dolor."], ["Clases privadas", "Una hora solo para ti, a tu ritmo."]]],
  [/\bspa\b|facial|masaj|cosmet|est[eé]tic/, [["Faciales", "Limpieza profunda, hidratación y luz para tu piel."], ["Masajes", "Relajantes o descontracturantes, a tu ritmo."], ["Cuidado de la piel", "Un plan para tu tipo de piel, por escrito."], ["Rituales", "Para ti o para dos, con tiempo de sobra."]]],
  [/derma|piel|l[aá]ser/, [["Consulta dermatológica", "Diagnóstico claro y tratamiento a tu medida."], ["Acné y manchas", "Planes que se sostienen en el tiempo."], ["Medicina estética", "Resultados naturales, sin exagerar."], ["Láser", "Tecnología segura para tu tipo de piel."]]],
  [/veterin/, [["Consulta general", "Revisión completa de tu mascota."], ["Vacunas y desparasitación", "Su carnet al día."], ["Cirugía", "Con anestesia segura y seguimiento."], ["Peluquería", "Baño y corte sin estrés."]]],
  [/[oó]ptica|optom|oftalm/, [["Examen visual", "Medimos tu vista con equipos actuales."], ["Lentes y monturas", "Te ayudamos a elegir los tuyos."], ["Lentes de contacto", "Adaptación y controles."], ["Niños", "Revisiones desde la edad escolar."]]],
  [/m[eé]dic|cl[ií]nica|ginec|cardi|traumat|nutri|gastro|urolog|otorrin|neum/, [["Consulta", "Te escuchamos y te explicamos tu diagnóstico."], ["Exámenes y controles", "Todo coordinado en un solo lugar."], ["Tratamientos", "Un plan claro, con seguimiento."], ["Citas por WhatsApp", "Elige día y hora desde tu celular."]]],
  [/notar/, [["Escrituras", "Compraventas, hipotecas y promesas."], ["Poderes", "Generales y especiales, el mismo día."], ["Declaraciones juramentadas", "Rápidas y sin vueltas."], ["Reconocimiento de firmas", "Con cita o al paso."]]],
  [/contab|contador|tribut|auditor/, [["Declaraciones al SRI", "Al día, sin multas ni sustos."], ["Contabilidad mensual", "Tus números claros cada mes."], ["Nómina e IESS", "Roles, aportes y contratos en orden."], ["Crear tu empresa", "Te acompañamos de principio a fin."]]],
  [/abogad|legal|jur[ií]d|bufete/, [["Familia", "Divorcios, alimentos y tenencia."], ["Contratos y empresas", "Documentos que te protegen."], ["Laboral", "Despidos, liquidaciones y reclamos."], ["Tránsito y penal", "Te defendemos desde el primer momento."]]],
  [/barber/, [["Corte", "Clásico o moderno, como lo pidas."], ["Barba", "Perfilado, navaja y toalla caliente."], ["Corte y barba", "El servicio completo."], ["Niños", "Con paciencia y buen pulso."]]],
  [/spa|masaj/, [["Masajes", "Relajantes, descontracturantes y deportivos."], ["Faciales", "Limpieza profunda e hidratación."], ["Rituales para dos", "Un regalo que se recuerda."], ["Tarjetas de regalo", "Para quien necesita una pausa."]]],
  [/u[ñn]as|manic/, [["Manicure", "Tradicional, semipermanente y acrílicas."], ["Pedicure", "Cuidado completo para tus pies."], ["Diseños", "A mano, a tu gusto."], ["Cejas y pestañas", "Perfilado, lifting y extensiones."]]],
  [/peluquer|sal[oó]n|belleza|estilis/, [["Corte y peinado", "Para todos los días o para tu evento."], ["Color", "Tintes, mechas y balayage."], ["Tratamientos", "Keratina, hidratación y reparación."], ["Maquillaje", "Social, novias y quinceañeras."]]],
  // sistema/133: los rubros de las plantillas nuevas.
  [/guarder|kinder|parvul|preescolar|estimulaci|infantil/, [["Guardería", "De lunes a viernes, con horarios que se acomodan a tu trabajo."], ["Estimulación temprana", "Juegos pensados para cada etapa."], ["Alimentación", "Comida casera y balanceada, todos los días."], ["Reportes a los papás", "Fotos y notas del día por WhatsApp."]]],
  [/hamburgues|burger|pizz|food ?truck|comida r[aá]pida|sanduch|alitas|hot ?dog|cervecer|tacos/, [["Hamburguesas", "Carne smash a la plancha, pan de la casa."], ["Papas y acompañantes", "Crocantes, con nuestras salsas."], ["Combos", "Para uno o para compartir."], ["A domicilio", "Pide por WhatsApp y llega caliente."]]],
  // sistema/251: quien da alojamiento y quien vende productos. Antes que restaurante («hotel») y que salón o spa.
  // sistema/254: inmobiliaria, cursos y arreglos a domicilio (veterinaria ya estaba).
  [/inmobili|bienes ra[ií]ces|arriendos/, [["Venta", "Casas, departamentos y terrenos, con precio y fotos reales."], ["Arriendo", "Opciones revisadas, con contrato claro."], ["Avalúo", "Te decimos cuánto vale tu propiedad hoy."], ["Vende con nosotros", "Fotos, publicación y visitas: nos encargamos de todo."]]],
  [/academia|\bcursos?\b|capacitaci|instituto|clases de|idiomas|ingl[eé]s|tutor[ií]/, [["Curso para empezar", "Desde cero, paso a paso."], ["Nivel intermedio", "Para quien ya tiene la base."], ["Clases personalizadas", "A tu ritmo y con tus horarios."], ["Talleres cortos", "Un tema, un fin de semana."]]],
  [/a domicilio|plomer|gasfit|electricista|cerrajer|fumig|jardiner|mudanza|limpieza|t[eé]cnico/, [["Plomería", "Fugas, llaves, calefones y desagües."], ["Electricidad", "Tomas, luces, tableros y cortos."], ["Arreglos de la casa", "Puertas, cerraduras, pintura y lo que haga falta."], ["Urgencias", "Vamos el mismo día."]]],
  [/hotel|hostal|hosped|hoster|caba[ñn]|alojamiento|glamping|posada|lodge/, [["Habitaciones", "Cómodas, limpias y con todo lo que necesitas."], ["Desayuno", "Hecho aquí, cada mañana."], ["Para grupos y familias", "Espacios para venir todos juntos."], ["Qué hacer cerca", "Te decimos a dónde ir y cómo llegar."]]],
  [/tienda|boutique|\bropa\b|zapat|calzado|joyer|bisuter|regalos|librer[ií]|papeler|ferreter|bazar|jugueter|floris/, [["Novedades", "Lo que acaba de llegar."], ["Lo más pedido", "Lo que se llevan todos."], ["Regalos", "Te ayudamos a elegir y lo envolvemos."], ["Envíos", "A domicilio, en la ciudad y a todo el país."]]],
  [/restaurant|bistr|vinoteca|vino|gourmet|marisquer|parrilla|catering/, [["Menú degustación", "Siete tiempos con producto de temporada."], ["Carta", "Platos de autor que cambian con el mercado."], ["Vinos", "Una selección pensada para cada plato."], ["Eventos privados", "Cenas para grupos y celebraciones."]]],
  [/tatu/, [["Tatuajes a medida", "Diseñamos contigo tu pieza."], ["Retoques", "Para que tu tatuaje se vea como el primer día."], ["Piercing", "Con material esterilizado."], ["Asesoría", "Te ayudamos a decidir tamaño y lugar."]]],
  [/mec[aá]nic|automotr|lubricad|llanter|enderez/, [["Mantenimiento", "Cambio de aceite, filtros y revisión completa."], ["Diagnóstico", "Escaneo y revisión con equipos actuales."], ["Frenos y suspensión", "Para que manejes tranquilo."], ["Reparaciones", "Presupuesto claro antes de empezar."]]],
  [/carpinter|muebl|ebanist/, [["Muebles a medida", "Diseñados para tu espacio."], ["Cocinas y closets", "Medimos, diseñamos e instalamos."], ["Restauración", "Le damos otra vida a tus muebles."], ["Puertas y pisos", "Madera bien trabajada que dura."]]],
  [/construc|remodel|arquitect|electric|plomer|gasfit|pintor|pintura|cerrajer|soldad|vidrier|limpieza/, [["Visita y presupuesto", "Vamos, medimos y te damos un precio claro."], ["Obra y remodelación", "Con plazos que se cumplen."], ["Instalaciones", "Eléctricas, sanitarias y acabados."], ["Mantenimiento", "Para que todo siga funcionando."]]],
  [/gimnas|gym|crossfit|pilates|yoga/, [["Clases", "Horarios desde temprano hasta la noche."], ["Entrenamiento personal", "Un plan hecho para ti."], ["Planes", "Mensual, trimestral y por clase."], ["Primera clase", "Ven a probar sin compromiso."]]],
];

/** Los servicios de ejemplo de este oficio, o undefined si no lo conocemos (entonces van los del rubro en general). */
export const serviciosDeOficio = (rubro: string) => OFICIOS.find(([re]) => re.test(rubro.toLowerCase()))?.[1];

const DETALLE_TONO: Record<Tono, string[]> = {
  salud: ["Revisión completa y plan claro desde el primer día.", "Explicados paso a paso.", "Te acompañamos después de cada sesión.", "Elige día y hora desde tu celular."],
  legal: ["Una primera reunión para entender tu caso.", "Documentos en orden y a tiempo.", "Te representamos con criterio y cercanía.", "Agenda en línea, sin llamadas."],
  belleza: ["Hechos a tu medida, con calma.", "Combinaciones pensadas para ti.", "Lo mejor del mes, con precio especial.", "Escoge tu turno en un minuto."],
  otro: ["Lo que mejor sabemos hacer.", "Simple, claro y a tiempo.", "Lo que siempre nos preguntan.", "Escríbenos y te respondemos hoy."],
};

const BAJADA: Record<Tono, (rubro: string, ciudad: string) => string> = {
  salud: (r, c) => `${r} en ${c}. Agenda tu cita en un minuto, sin llamar.`,
  legal: (r, c) => `${r} en ${c}. Te explicamos tu caso con claridad desde la primera reunión.`,
  belleza: (r, c) => `${r} en ${c}. Mira lo que hacemos y reserva tu turno por WhatsApp.`,
  otro: (r, c) => `${r} en ${c}. Todo lo que necesitas saber, en un solo lugar.`,
};

const GENERICAS = /^(inicio|home|contacto|cont[aá]ctanos|nosotros|qui[eé]nes somos|men[uú]|blog|galer[ií]a|ubicaci[oó]n|bienvenid)/i;
const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Qué plantillas se reparten solas en cada rubro (sistema/86; desde sistema/131, solo «Nítida»). */
export const PLANTILLAS_DE_RUBRO: Record<Tono, PlantillaMuestra[]> = {
  // Las que le sirven a cada rubro. Las pro (sistema/132 y 133) se eligen por su rubro exacto (PLANTILLA_PRO); el resto sale en «Nítida».
  salud: ["nitido", "sonrisa", "refugio", "brotes", "atelier", "pulso"],
  legal: ["nitido", "toga"],
  belleza: ["nitido", "atelier", "navaja"],
  otro: ["nitido", "brasa", "mantel", "taller", "pulso", "brotes"],
};

/** La plantilla pro de cada rubro (sistema/132). */
export const PLANTILLA_PRO: Partial<Record<string, PlantillaMuestra>> = {
  odontologia: "sonrisa", medicina: "sonrisa",
  psicologia: "refugio",
  guarderia: "brotes", pediatria: "brotes",
  comida: "brasa",
  restaurante: "mantel",
  dermatologia: "bruma", belleza: "atelier", spa: "rocio", yoga: "arcilla",
  barberia: "navaja",
  fisioterapia: "arcilla", gimnasio: "pulso",
  legal: "toga",
  taller: "taller",
};

/** La segunda opción de cada rubro (sistema/136): las dos se reparten mitad y mitad para saber cuál responde mejor. */
// La segunda opción de cada rubro de wellness (sistema/214): Imán reparte mitad y mitad y «Cuál funciona mejor» compara.
export const PLANTILLA_ALTERNA: Partial<Record<string, PlantillaMuestra>> = {
  // sistema/221: solo psicología y dermatología tienen segunda opción; Esmalte, Piedra y Pausa están ocultas.
  psicologia: "ocaso",
  dermatologia: "rocio",
};

const mitad = (id: string, n: number) => parseInt(createHash("sha256").update(`plantilla:${id}`).digest("hex").slice(0, 4), 16) % n;

/** Sin plantilla de su rubro, la más cercana de su tono que llega a 8 (sistema/192). Conviene revisarla antes de mandar. */
export const PLANTILLA_DE_TONO: Record<Tono, PlantillaMuestra> = { salud: "sonrisa", legal: "toga", belleza: "rocio", otro: "rocio" };

/** Las plantillas que le tocan a un rubro, la propia primero (sistema/136). Las retiradas no entran (sistema/192): mientras no
 *  haya una segunda opción que llegue a 8, a cada rubro le toca solo la suya. Sin rubro conocido, la de su tono. */
export function opcionesDe(rubro: string): PlantillaMuestra[] {
  const g = grupoFotos(rubro);
  const suyas = g && PLANTILLA_PRO[g] ? [PLANTILLA_PRO[g]!, ...(PLANTILLA_ALTERNA[g] ? [PLANTILLA_ALTERNA[g]!] : [])].filter((x) => !plantillaRetirada(x)) : [];
  // Si las de su rubro están retiradas (sistema/212), le toca la de su tono.
  if (suyas.length) return suyas;
  if (g && PLANTILLA_PRO[g]) return [PLANTILLA_DE_TONO[tonoDe(rubro)]];
  const pro = Object.values(PLANTILLA_PRO);
  const propias = PLANTILLAS_DE_RUBRO[tonoDe(rubro)].filter((x) => !pro.includes(x) && !plantillaRetirada(x));
  return propias.length ? propias : [PLANTILLA_DE_TONO[tonoDe(rubro)]];
}

/**
 * La plantilla de su muestra: la elegida a mano o, si nadie eligió, una de las dos de su rubro, fija por negocio (sistema/136).
 * A quien ya se le escribió sin plantilla guardada se le deja la que tenía (la propia de su rubro): su enlace no cambia de cara.
 * Desde sistema/136 la plantilla se guarda al escribirle, así que eso solo pasa con los de antes.
 */
export function plantillaDe(p: Pick<Prospecto, "id" | "plantilla" | "rubro"> & { estado?: Prospecto["estado"] }): PlantillaMuestra {
  if (p.plantilla) return p.plantilla;
  const g = grupoFotos(p.rubro);
  if (g && PLANTILLA_PRO[g] && p.estado && p.estado !== "nuevo") return PLANTILLA_PRO[g]!;
  const opciones = opcionesDe(p.rubro);
  return opciones[mitad(p.id, opciones.length)]!;
}

export interface ContenidoMuestra {
  plantilla: PlantillaMuestra;
  /** Sus colores: los del negocio si se conocen; si no, en blanco y negro (sistema/94). */
  paleta: Paleta;
  /** «rubro»: no se sabe su color y la muestra va neutra. */
  colorOrigen: OrigenColor;
  /** El color de marca con que se armó, si hay uno. */
  color?: string;
  /** Su color de acento elegido (sistema/216). Sin esto, `acentoDe` lo saca del principal. */
  color2?: string;
  nombre: string;
  rubro: string;
  ciudad: string;
  direccion: string;
  tono: Tono;
  bajada: string;
  /** El titular grande de la portada, escrito por el cliente (sistema/205). Sin esto va el de su rubro. */
  titular?: string;
  /** Lo que dicen de sí mismos en su web, si Sonda lo encontró. */
  propia: boolean;
  servicios: string[];
  /** Una línea por servicio, en el mismo orden («» si el servicio salió de su propia web). */
  detalles: string[];
  estrellas?: number;
  resenas: number;
  /** Dos o tres frases reales de sus reseñas en Google, con quién las escribió (sistema/171). */
  opiniones?: { texto: string; autor: string }[];
  telefono?: string;
  mapa?: string;
  /** El horario, ya agrupado («Lunes a viernes», «9:00 – 18:00»). Si no es el de Google, es de ejemplo y la muestra lo dice. */
  horario: [string, string][];
  horarioReal: boolean;
  /** Lo de hoy en Cuenca: «9:00 – 18:00» o «Cerrado». */
  hoy: string;
  /** Solo en la web en vivo (sistema/138): sus preguntas frecuentes, a la vista y para Google y la IA. */
  preguntas?: [string, string][];
  /** El orden de sus secciones y las que no se muestran (sistema/147). Sin esto, la plantilla va como se diseñó. */
  secciones?: { orden?: string[]; ocultas?: string[] };
  /** Turnos, Catálogo con pedido y Cotizador (sistema/150): los que tiene activos su web. */
  modulos?: Modulos;
  /** Sus partes propias (sistema/250): novedades, promociones, lo que quiera contar. Ver `notas.ts`. */
  notas?: Nota[];
  /** Sus casos reales de antes y después (sistema/190): [foto de antes, foto de después]. Sin esto, va la ilustración. */
  antesDespues?: [string, string][];
  /** Las secciones hechas de listas que el cliente ya escribió (sistema/194): precios, horario de clases, estilos, temas…
   *  Por id de sección (rubro-0, empezar…). Lo que no está aquí sale de su rubro, de ejemplo. */
  bloques?: Record<string, Bloque>;
}

export { SECCIONES_FIJAS, seccionFija } from "./secciones.ts";
import type { Bloque } from "./bloques.ts";

export const HORARIO_EJEMPLO: [string, string][] = [["Lunes a viernes", "9:00 – 18:00"], ["Sábado", "9:00 – 13:00"]];
const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

/** «lunes: 9:00–13:00, 15:00–19:00» → «9:00 – 13:00 y 15:00 – 19:00». */
const horasDe = (linea: string) => {
  const h = linea.slice(linea.indexOf(":") + 1).trim().replace(/[\u2009\u202f]/g, " ").replace(/\s*[–-]\s*/g, " – ").replace(/,\s*/g, " y ");
  return /cerrado|closed/i.test(h) || !h ? "Cerrado" : /24 horas|open 24/i.test(h) ? "Abierto 24 horas" : h;
};

/** Agrupa los días seguidos con las mismas horas: 7 líneas de Google quedan en 2 o 3. Los días cerrados no se listan. */
export function agruparHorario(dias?: string[]): [string, string][] | undefined {
  if (!dias || dias.length !== 7) return undefined;
  const horas = dias.map(horasDe);
  const grupos: [string, string][] = [];
  for (let i = 0; i < 7; ) {
    let j = i;
    while (j + 1 < 7 && horas[j + 1] === horas[i]) j++;
    if (horas[i] !== "Cerrado") grupos.push([j === i ? DIAS[i]! : j === i + 1 ? `${DIAS[i]} y ${DIAS[j]!.toLowerCase()}` : `${DIAS[i]} a ${DIAS[j]!.toLowerCase()}`, horas[i]!]);
    i = j + 1;
  }
  return grupos.length ? grupos : undefined;
}

import { diaCuenca } from "./horario.ts";
export { estadoAhora, franjas, hoySegun } from "./horario.ts";

/** Lo que muestra la página: nada inventado sobre el negocio salvo textos de ejemplo, que se dicen como tales. */
export function contenidoMuestra(p: Prospecto, ahora = new Date()): ContenidoMuestra {
  const tono = tonoDe(p.rubro);
  const real = agruparHorario(p.horario);
  const sonda = p.revision?.estado === "ok" ? p.revision.sonda : undefined;
  const propias = (sonda?.secciones ?? [])
    .map((s) => s.trim())
    .filter((s) => s.length >= 3 && s.length <= 40 && !GENERICAS.test(s) && s.toLowerCase() !== p.nombre.toLowerCase());
  const oficio = serviciosDeOficio(p.rubro) ?? SERVICIOS[tono].map((s, i): [string, string] => [s, DETALLE_TONO[tono][i] ?? ""]);
  const pares: [string, string][] = [...propias.map((s): [string, string] => [s, ""]), ...oficio.filter(([s]) => !propias.includes(s))].slice(0, 4);
  const servicios = pares.map(([s]) => s);
  const descripcion = sonda?.descripcion?.trim();
  const plantilla = plantillaDe(p);
  const { color: suyo, origen } = colorDe(p, tono);
  // Sin color propio (sistema/171): la plantilla propia de su oficio ya trae sus colores; cualquier otra va con el color
  // típico del oficio (una barbería en latón, nunca en rosa). Si no conocemos el oficio, en blanco y negro.
  const g = grupoFotos(p.rubro);
  const color = origen !== "rubro" ? suyo : g && PLANTILLA_PRO[g] !== plantilla ? COLOR_OFICIO[g] : undefined;
  return {
    plantilla,
    paleta: paletaMuestra(plantilla, tono, color),
    colorOrigen: origen,
    ...(color ? { color } : {}),
    ...(p.color2 ? { color2: p.color2 } : {}),
    nombre: nombreDe(p),
    rubro: mayuscula(rubroPara(nombreDe(p), p.rubro)),
    ciudad: p.ciudad,
    direccion: limpiarDireccion(p.direccion),
    tono,
    bajada: descripcion && descripcion.length <= 180 ? descripcion : BAJADA[tono](mayuscula(rubroPara(nombreDe(p), p.rubro)), p.ciudad),
    propia: !!descripcion,
    servicios,
    detalles: pares.map(([, d]) => d),
    estrellas: p.estrellas,
    resenas: p.resenas ?? 0,
    ...(p.opiniones?.frases.length ? { opiniones: p.opiniones.frases.map(({ texto, autor }) => ({ texto, autor })) } : {}),
    telefono: p.telefono,
    mapa: p.mapa,
    horario: real ?? HORARIO_EJEMPLO,
    horarioReal: !!real,
    // Lo de hoy sale siempre del mismo horario que muestra la web (sistema/188): así la tarjeta, «abierto ahora» y los turnos dicen lo mismo.
    hoy: real ? horasDe(p.horario![diaCuenca(ahora)]!) : hoySegunH(HORARIO_EJEMPLO, ahora),
    // La web completa (sistema/151): su muestra ya trae el módulo que más le sirve a su rubro.
    modulos: modulosDeMuestra(grupoFotos(p.rubro), { servicios, detalles: pares.map(([, d]) => d) }),
  };
}

/** Cada cuánto una vista nueva cuenta como otra visita (y vuelve a avisar). */
export const PAUSA_VISITA_MS = 30 * 60 * 1000;

/** Anota que el negocio abrió su muestra. Devuelve si hay que avisar (primera vez o vuelve después de un rato). */
export function anotarVista(p: Prospecto, ahora = new Date()) {
  const m = (p.muestra ??= { vistas: 0 });
  const antes = m.ultima ? Date.parse(m.ultima) : 0;
  const nueva = !antes || ahora.getTime() - antes > PAUSA_VISITA_MS;
  const primera = !m.primera;
  m.vistas += 1;
  // La portada que vio la primera vez (sistema/149): para comparar la versión nueva con la anterior.
  if (primera) m.portada = VERSION_PORTADA;
  m.primera ??= ahora.toISOString();
  m.ultima = ahora.toISOString();
  if (nueva) (p.historial ??= []).push({ cuando: ahora.toISOString(), que: primera ? "Abrió su muestra" : "Volvió a ver su muestra" });
  return { avisar: nueva, primera };
}

/** Abrió el adelanto de su estrategia (sistema/233), o tocó «Quiero la estrategia completa». Avisa una vez por visita. */
export function anotarAdelanto(p: Prospecto, quiere = false, ahora = new Date()) {
  const a = (p.adelanto ??= { vistas: 0 });
  if (quiere) {
    const primera = !a.quiere;
    a.quiere ??= ahora.toISOString();
    if (primera) (p.historial ??= []).push({ cuando: ahora.toISOString(), que: "Pidió la estrategia completa" });
    return { avisar: primera, primera };
  }
  const antes = a.ultima ? Date.parse(a.ultima) : 0;
  const nueva = !antes || ahora.getTime() - antes > PAUSA_VISITA_MS;
  const primera = !a.primera;
  a.vistas += 1;
  a.primera ??= ahora.toISOString();
  a.ultima = ahora.toISOString();
  if (nueva) (p.historial ??= []).push({ cuando: ahora.toISOString(), que: primera ? "Abrió el adelanto de su estrategia" : "Volvió a ver el adelanto de su estrategia" });
  return { avisar: nueva, primera };
}

/** La versión de la portada de las plantillas (sistema/149: «v2», la portada viva). Las muestras abiertas antes son «v1». */
export const VERSION_PORTADA = "v2";

/** Pasó de la portada («bajo») o jugó con ella («toco») en su muestra (sistema/149). Solo la primera vez; no avisa. */
export function anotarRecorrido(p: Prospecto, que: "bajo" | "toco", ahora = new Date()) {
  const m = (p.muestra ??= { vistas: 0 });
  if (m[que]) return false;
  m[que] = ahora.toISOString();
  return true;
}

/** Tocó «Quiero esta web» en la muestra: la señal más fuerte. */
export function anotarQuiere(p: Prospecto, ahora = new Date()) {
  const m = (p.muestra ??= { vistas: 0 });
  const ya = !!m.quiere;
  m.quiere = ahora.toISOString();
  if (!ya) (p.historial ??= []).push({ cuando: ahora.toISOString(), que: "Tocó «Quiero esta web» en su muestra" });
  return { avisar: !ya };
}

/** Probó el asistente de demostración de su muestra (sistema/87): le interesa más que una web. Se anota una sola vez. */
export function anotarChat(p: Prospecto, ahora = new Date()) {
  const m = (p.muestra ??= { vistas: 0 });
  const ya = !!m.chat;
  m.chat ??= ahora.toISOString();
  if (!ya) (p.historial ??= []).push({ cuando: ahora.toISOString(), que: "Probó el asistente en su muestra" });
  return { primera: !ya };
}

/** El negocio eligió su color en la muestra (sistema/94). Avisa solo la primera vez; las demás quedan en su historial. */
export function anotarColor(p: Prospecto, color: string | null, ahora = new Date()) {
  const antes = p.colorCliente;
  const nuevo = color?.toUpperCase();
  if (nuevo === antes) return { avisar: false };
  if (nuevo) p.colorCliente = nuevo; else delete p.colorCliente;
  (p.historial ??= []).push({ cuando: ahora.toISOString(), que: nuevo ? `Eligió su color en la muestra: ${nuevo}` : "Volvió su muestra a blanco y negro" });
  return { avisar: !antes && !!nuevo };
}

// Seguimiento y propuesta (sistema/80).

/** Días sin respuesta antes del único recordatorio. */
export const DIAS_SEGUIMIENTO = 3;

/** Cuándo se le escribió por primera vez. */
export const contactadoEn = (p: Pick<Prospecto, "historial">) => p.historial?.find((h) => h.que === "Pasó a «Contactado»")?.cuando;

/** Le toca el recordatorio: se le escribió hace 3 días o más, no respondió, no pidió la web y no se le recordó todavía. */
export function tocaSeguimiento(p: Prospecto, ahora = new Date()) {
  const desde = contactadoEn(p);
  if (p.estado !== "contactado" || p.seguimiento || p.muestra?.quiere || p.propuesta?.acepto || !desde) return false;
  return ahora.getTime() - Date.parse(desde) >= DIAS_SEGUIMIENTO * 24 * 60 * 60 * 1000;
}

/** El recordatorio: corto, sin presión, con la muestra y la propuesta. */
export function mensajeSeguimiento(p: Pick<Prospecto, "nombre" | "alias" | "muestra">, firma: string, muestra: string, propuesta: string, adelanto?: string) {
  // Corto (sistema/145): si la vio, se le recuerda que existe; si no, el enlace otra vez. La propuesta, para quien ya está pensando.
  const vio = p.muestra?.vistas ? `Vi que alcanzaron a abrir la idea de web para ${nombreDe(p)}.` : `Hace unos días les mandé una idea de web para ${nombreDe(p)}: ${muestra}`;
  // El seguimiento lleva algo nuevo (sistema/233): el adelanto de su estrategia. Volver a escribir con algo útil en la mano
  // responde mejor que repetir el mismo enlace.
  const nuevo = adelanto ? `\n\nAdemás les preparé un adelanto de su estrategia: qué decir y a quién, con lo que ya muestran en Google. ${adelanto}` : "";
  return `Hola de nuevo. ${vio} Si les interesa, aquí está el precio y lo que incluye: ${propuesta}${nuevo}\n\nSi no es el momento, no hay problema.\n\n${firma}`;
}

// Fotos del negocio (sistema/82): las sube el propio negocio desde su muestra, y la muestra se rehace con ellas.
export const FOTOS_MAX = 3;
export const FOTO_BYTES_MAX = 1_500_000;
/** Dónde vive cada foto en la nube privada. `n` va de 1 a FOTOS_MAX. */
export const rutaFoto = (idDeMuestra: string, n: number) => `_fotos/${idDeMuestra}/${n}.jpg`;
/** Un JPEG de verdad (empieza con FF D8 FF) y de tamaño razonable. El navegador ya la achica antes de subirla. */
export const fotoValida = (b: Uint8Array) => b.length > 1000 && b.length <= FOTO_BYTES_MAX && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;

/** El negocio subió la foto `n`. Devuelve si hay que avisar (solo la primera vez). */
export function anotarFoto(p: Prospecto, n: number, total?: number, ahora = new Date(), delEstudio = "") {
  const primera = !p.fotos;
  // La última de una tanda fija cuántas quedan: si antes había 3 y ahora sube 1, se ve solo la nueva.
  p.fotos = Math.min(FOTOS_MAX, total && n === total ? total : Math.max(p.fotos ?? 0, n));
  // Si las pone el estudio (sistema/87: fotos de su Instagram para una muestra más cuidada), no es una señal del negocio.
  if (delEstudio) { if (!total || n === total) (p.historial ??= []).push({ cuando: ahora.toISOString(), que: "El estudio le puso fotos a su muestra", por: delEstudio }); }
  else if (primera) (p.historial ??= []).push({ cuando: ahora.toISOString(), que: "Subió fotos a su muestra" });
  if (delEstudio) p.fotosEstudio = true; else delete p.fotosEstudio;
  p.actualizado = ahora.toISOString();
  return { avisar: primera && !delEstudio };
}

/** Lo que cuesta la web de este negocio: su precio a mano o el de la oferta (sistema/82). */
export const precioDe = (p: Pick<Prospecto, "precio">, deOferta: number) => p.precio ?? deOferta;

/** El mensaje para cobrar el primer pago a quien aceptó (sistema/81). No lleva datos bancarios: los pasa Jay en el chat. */
export function mensajeCobro(nombre: string, firma: string, total: number, conIva: boolean, pagar?: { datos?: string; subir?: string }) {
  const mitad = Math.round(total / 2);
  return `¡Gracias por aceptar la propuesta! Para empezar la web de ${nombre}, el primer pago es USD ${mitad}${conIva ? " + IVA" : ""} (50 %), por transferencia.${comoPagar(pagar)}\n\n${firma}`;
}

/** Transferencia (sistema/159): los datos de la cuenta y dónde subir el comprobante. Sin datos, se ofrecen por el chat. */
function comoPagar(pagar?: { datos?: string; subir?: string }) {
  const datos = pagar?.datos ? `\n\n${pagar.datos}` : "\n\n¿Te paso los datos para la transferencia?";
  const subir = pagar?.subir ? `\n\nCuando transfieras, sube la foto del comprobante aquí y te confirmamos: ${pagar.subir}` : "";
  return datos + subir;
}

/**
 * El mensaje para cobrar a quien tocó «La quiero» y todavía no aceptó la propuesta (sistema/144). Pago directo por
 * transferencia: 50 % para empezar y 50 % al entregar. Lo manda Luna; la propuesta va para que vea qué incluye.
 */
export function mensajePago(nombre: string, firma: string, total: number, conIva: boolean, propuesta: string, datos?: string, pagar?: string, plan?: { nombre: string; alMes: string; meses: number }) {
  const mitad = Math.round(total / 2);
  // Con el plan ya elegido (sistema/256), se le dice cuál lleva y cuánto paga después de los meses incluidos.
  const delPlan = plan ? ` Incluye dejártela lista con tus datos, enseñarte a cambiarla y ${plan.meses} meses del plan ${plan.nombre}; después son USD ${plan.alMes} al mes, con IVA.` : "";
  return `¡Hola! Qué bueno que te gustó la web de ${nombre}. Te cuento cómo seguimos: el valor es USD ${total}${conIva ? " + IVA" : ""} y se paga por transferencia, la mitad (USD ${mitad}) para empezar y la otra mitad al entregarla.${delPlan} Aquí ves todo lo que incluye: ${propuesta}${datos ? `\n\n${datos}` : "\n\n¿Te paso los datos para la transferencia?"}${pagar ? `\n\nPara pagar y subir el comprobante: ${pagar}` : ""}\n\n${firma}`;
}

/** Cómo le va a cada plantilla (sistema/81): de las muestras enviadas, cuántas se abrieron, pidieron la web y aceptaron. */
export function resultadosPlantillas(prospectos: Prospecto[]) {
  const fila = () => ({ enviadas: 0, abiertas: 0, bajaron: 0, quieren: 0, aceptaron: 0 });
  const r = Object.fromEntries(ORDEN_PLANTILLAS.map((x) => [x, fila()])) as Record<PlantillaMuestra, ReturnType<typeof fila>>;
  for (const p of prospectos) {
    if (!contactadoEn(p)) continue;
    const f = r[plantillaDe(p)];
    f.enviadas++;
    if (p.muestra?.vistas) f.abiertas++;
    if (p.muestra?.bajo) f.bajaron++;
    if (p.muestra?.quiere) f.quieren++;
    if (p.propuesta?.acepto) f.aceptaron++;
  }
  return r;
}

/** Cómo le va a cada versión de la portada (sistema/149), sobre las muestras abiertas: cuántos pasaron de la portada,
 *  cuántos jugaron con ella y cuántos tocaron «Quiero esta web». Las abiertas antes de anotar la versión van como «v1». */
export function resultadosPortada(prospectos: Prospecto[]) {
  const r: Record<string, { abiertas: number; bajaron: number; tocaron: number; quieren: number }> = {};
  for (const p of prospectos) {
    if (!contactadoEn(p) || p.prueba || !p.muestra?.vistas) continue;
    const f = (r[p.muestra.portada ?? "v1"] ??= { abiertas: 0, bajaron: 0, tocaron: 0, quieren: 0 });
    f.abiertas++;
    if (p.muestra.bajo) f.bajaron++;
    if (p.muestra.toco) f.tocaron++;
    if (p.muestra.quiere) f.quieren++;
  }
  return Object.entries(r).sort(([a], [b]) => b.localeCompare(a));
}

/** Cómo le va a cada versión del primer mensaje (sistema/145). Los enviados antes de anotar la versión van como «v1». */
export function resultadosMensaje(prospectos: Prospecto[]) {
  const r: Record<string, { enviadas: number; abiertas: number; quieren: number; aceptaron: number }> = {};
  for (const p of prospectos) {
    if (!contactadoEn(p) || p.prueba) continue;
    const f = (r[p.versionMensaje ?? "v1"] ??= { enviadas: 0, abiertas: 0, quieren: 0, aceptaron: 0 });
    f.enviadas++;
    if (p.muestra?.vistas) f.abiertas++;
    if (p.muestra?.quiere) f.quieren++;
    if (p.propuesta?.acepto) f.aceptaron++;
  }
  return Object.entries(r).sort(([a], [b]) => b.localeCompare(a));
}

/** Abrió su propuesta o tocó «Aceptar». Devuelve si hay que avisar. */
export function anotarPropuesta(p: Prospecto, accion: "vista" | "acepto", ahora = new Date()) {
  const pr = (p.propuesta ??= { vistas: 0 });
  if (accion === "acepto") {
    const ya = !!pr.acepto;
    pr.acepto ??= ahora.toISOString();
    if (!ya) {
      (p.historial ??= []).push({ cuando: ahora.toISOString(), que: "Aceptó la propuesta" });
      if (p.estado === "nuevo" || p.estado === "contactado") p.estado = "respondio";
    }
    return { avisar: !ya };
  }
  const antes = pr.ultima ? Date.parse(pr.ultima) : 0;
  const nueva = !antes || ahora.getTime() - antes > PAUSA_VISITA_MS;
  pr.vistas += 1;
  pr.ultima = ahora.toISOString();
  if (nueva) (p.historial ??= []).push({ cuando: ahora.toISOString(), que: "Abrió su propuesta" });
  return { avisar: nueva };
}

/**
 * La dirección como se lee (sistema/129). Google a veces la corta a medias («Tarqui 8-21 y, Cuenca»): se quita la «y»
 * suelta, el código postal y el país, que no hacen falta en una web de Cuenca.
 */
export function limpiarDireccion(d: string | undefined): string {
  let x = (d ?? "").replace(/\s+/g, " ");
  x = x.replace(/\b(y|e)(\s+\1\b)+/gi, "$1");        // «y y» → «y»
  x = x.replace(/,\s*(y|e)\s+(?=\S)/gi, " $1 ");        // «Huayna Cápac, y Alfonso» → «Huayna Cápac y Alfonso»
  x = x.replace(/\s+(y|e)\s*,/gi, ",");                 // «8-21 y, Cuenca» → «8-21, Cuenca»
  x = x.replace(/\s+(y|e)\s*$/i, "");
  x = x.replace(/\b\d{6}\b\s*/g, "");                  // código postal
  x = x.replace(/,\s*Ecuador\s*$/i, "");
  x = x.replace(/\s*,\s*,/g, ",").replace(/^\s*,|,\s*$/g, "");
  return x.replace(/\s{2,}/g, " ").replace(/\s+,/g, ",").trim();
}

/** Las profesiones que cambian si quien atiende es mujer (sistema/129). */
const FEMENINO: [RegExp, string][] = [
  [/^dermat[oó]logo/i, "Dermatóloga"], [/^psic[oó]logo/i, "Psicóloga"], [/^odont[oó]logo/i, "Odontóloga"],
  [/^m[eé]dico/i, "Médica"], [/^abogado/i, "Abogada"], [/^nutricionista/i, "Nutricionista"], [/^ginec[oó]logo/i, "Ginecóloga"],
  [/^oftalm[oó]logo/i, "Oftalmóloga"], [/^cardi[oó]logo/i, "Cardióloga"], [/^nutri[oó]logo/i, "Nutrióloga"], [/^psiquiatra/i, "Psiquiatra"],
];

/**
 * El rubro con el género de quien atiende (sistema/129): Google da «Dermatólogo» aunque el negocio sea «Dra. Karina».
 * Solo cambia si el nombre lo dice claro (Dra., Doctora, Psicóloga, Lcda., Odontóloga…).
 */
export function rubroPara(nombre: string, rubro: string): string {
  const mujer = /^(dra\b\.?|doctora|psic[oó]loga|lcda\b\.?|licenciada|odont[oó]loga|abogada|ing\.?\s+\S+a\b|m[eé]dica)/i.test(nombre.trim())
    || /\b(psic[oó]loga|odont[oó]loga|dermat[oó]loga|m[eé]dica|doctora)\b/i.test(nombre);
  if (!mujer) return rubro;
  for (const [r, f] of FEMENINO) if (r.test(rubro.trim())) return rubro.trim().replace(/^\S+/, f.split(" ")[0]!);
  return rubro;
}
