// Lo que vende Unmake a los negocios que encuentra Imán (sistema/72). Una sola oferta clara; los extras van en la propuesta.
// Decidido por Jay el 11 nov 2026; precios del 2 dic 2026: web 400 con 3 meses de plan incluidos, luego desde 20 al mes. Si cambia, se cambia aquí y en docs/oferta.md.

export const OFERTA = {
  web: {
    nombre: "Web Unmake",
    precio: 400,
    dias: 7,
    rondas: 2,
    incluye: [
      "Una página completa: inicio, servicios, quiénes son, horarios, ubicación con mapa y botón de WhatsApp",
      "Parte de la muestra que ya vio el cliente",
      "Los textos los escribimos nosotros; el cliente solo revisa",
      "Se ve bien en celular y carga rápido",
      // sistema/137: la gente ya le pregunta a la IA a quién ir; la web sale ordenada para que la IA y Google la entiendan.
      "Lista para Google y para la IA: tus servicios, horario, ubicación y reseñas, ordenados para que Google, ChatGPT, Gemini y Claude los entiendan",
      "Dominio .com el primer año",
      "3 meses de plan incluidos (valen USD 60)",
    ],
    pago: "50 % al aceptar y 50 % al publicar",
  },
  plan: {
    nombre: "Plan mensual",
    precio: 20,
    /** Los meses de plan que ya van en el precio de la web (sistema/159). Después se paga el plan. */
    mesesIncluidos: 3,
    incluye: ["Hosting, dominio, seguridad y copias", "Un cambio pequeño al mes", "Informe mensual de visitas y clics a WhatsApp", "Cada mes le preguntamos a la IA por tu rubro en tu ciudad y te contamos si te nombra"],
  },
  extras: [
    { nombre: "Sesión de fotos con Luna", precio: 150 },
    { nombre: "Página extra (un servicio con su propia página)", precio: 60 },
  ],
  /** Los precios se dicen «+ IVA». */
  iva: true,
} as const;

/** Los planes mensuales de la web (sistema/98). Decididos por Jay el 21 nov 2026. Cuidado es el plan de siempre. */
export type PlanMensual = "cuidado" | "autonomo" | "pro";
export const PLANES: Record<PlanMensual, { nombre: string; precio: number; editaCliente: boolean; asistente: false | "respuestas" | "ia"; cambiosNuestros: number; incluye: string[] }> = {
  cuidado: { nombre: "Cuidado", precio: 20, editaCliente: false, asistente: false, cambiosNuestros: 1, incluye: ["Hosting, dominio, seguridad y copias", "Un cambio pequeño al mes, lo hacemos nosotros", "Informe mensual de visitas y clics a WhatsApp"] },
  autonomo: { nombre: "Autónomo", precio: 30, editaCliente: true, asistente: "respuestas", cambiosNuestros: 1, incluye: ["Todo lo de Cuidado", "Cambias tú mismo textos, fotos, horario y precios, cuando quieras", "Asistente en tu web que responde con tus propias respuestas"] },
  pro: { nombre: "Pro", precio: 50, editaCliente: true, asistente: "ia", cambiosNuestros: 2, incluye: ["Todo lo de Autónomo", "Un módulo para tu negocio: Turnos, Catálogo con pedido o Cotizador", "La IA te propone las respuestas a lo que tus clientes preguntan; tú las apruebas con un toque", "Dos cambios al mes hechos por nosotros"] },
};
export const ORDEN_PLANES = Object.keys(PLANES) as PlanMensual[];
export const esPlan = (x: unknown): x is PlanMensual => typeof x === "string" && x in PLANES;

/** «USD 400 + IVA». */
export const precio = (n: number) => `USD ${n}${OFERTA.iva ? " + IVA" : ""}`;

// ── La oferta completa de Unmake (sistema/229) ────────────────────────────────────────────────────────
// Hasta aquí Unmake solo tenía precio para la web. Esto es todo lo que la agencia vende, con alcance, precio y
// tiempo, para poder cotizar cualquier cosa sin inventar cada vez. Los precios son la propuesta de partida
// (25 dic 2026): Jay y Luna los corrigen aquí y en docs/oferta.md. Unmake no maneja redes: entrega qué publicar.
export type IdServicioOferta = "estrategia" | "web" | "marca" | "contenido" | "fotos" | "video" | "evento" | "medida";
export interface ServicioOferta {
  id: IdServicioOferta;
  nombre: string;
  /** En una línea, qué problema le resuelve al negocio. */
  para: string;
  /** Precio en USD sin IVA. Sin precio: se cotiza por horas. */
  precio?: number;
  /** «único», «al mes» o «por pieza». */
  cobro: "único" | "al mes" | "por pieza" | "a medida";
  /** Días hábiles desde que el cliente manda lo que se le pide. */
  dias?: number;
  rondas?: number;
  entrega: string[];
  /** Lo que tiene que poner el cliente para empezar. */
  necesita: string[];
  /** Lo que no entra, para que nadie lo dé por hecho. */
  noIncluye: string[];
  /** Quién lleva la relación con el cliente en este servicio. */
  responsable: "jay" | "luna";
}

export const SERVICIOS_OFERTA: ServicioOferta[] = [
  {
    id: "estrategia", nombre: "Estrategia", para: "Saber qué decir, a quién y dónde, antes de gastar en publicar.", precio: 180, cobro: "único", dias: 5, rondas: 1, responsable: "luna",
    entrega: ["El documento de estrategia: qué vendes de verdad, a quién le hablas, tus tres mensajes, cómo hablas, dónde estar y de qué publicar", "El plan de los primeros 30 días y cómo medir si funciona", "Un banco de 18 piezas listas para publicar, con tus colores y tu letra", "Una reunión de 45 minutos para repasarla"],
    necesita: ["Media hora de conversación", "Acceso de lectura a sus redes y a su ficha de Google"],
    noIncluye: ["Publicar ni responder mensajes por el cliente", "Pauta pagada"],
  },
  {
    id: "web", nombre: OFERTA.web.nombre, para: "Que te encuentren en Google y en la IA, y que escribirte tome un toque.", precio: OFERTA.web.precio, cobro: "único", dias: OFERTA.web.dias, rondas: OFERTA.web.rondas, responsable: "jay",
    entrega: [...OFERTA.web.incluye],
    necesita: ["Sus servicios y precios", "Fotos reales del lugar y del equipo, o la sesión de fotos", "Horario, dirección y WhatsApp"],
    noIncluye: ["Tienda con pagos en línea", `El plan mensual después del mes ${OFERTA.plan.mesesIncluidos} (desde USD ${OFERTA.plan.precio})`],
  },
  {
    id: "marca", nombre: "Marca", para: "Verse como un negocio serio en todo lo que el cliente toca.", precio: 450, cobro: "único", dias: 10, rondas: 2, responsable: "jay",
    entrega: ["Logo en vector, con sus versiones (color, una tinta, ícono)", "Colores y letras, con reglas de uso", "Seis aplicaciones reales: perfil de redes, tarjeta, rótulo, firma de correo, portada y una pieza de su rubro", "La guía de marca en PDF"],
    necesita: ["El nombre definido", "Tres marcas que le gusten y tres que no"],
    noIncluye: ["Buscar el nombre (se cotiza aparte: USD 150)", "Registro de marca", "Imprimir"],
  },
  {
    id: "contenido", nombre: "Contenido del mes", para: "Tener qué publicar todo el mes sin pensar cada día.", precio: 120, cobro: "al mes", dias: 5, rondas: 1, responsable: "luna",
    entrega: ["12 piezas al mes con su marca: imágenes y carruseles", "El texto de cada publicación", "El calendario: qué va cada día", "Un informe corto de qué funcionó, para armar el mes siguiente"],
    necesita: ["Su estrategia (la nuestra o una propia)", "Fotos reales del mes, o la sesión de fotos"],
    noIncluye: ["Publicar ni responder mensajes por el cliente", "Video (va aparte)"],
  },
  {
    id: "fotos", nombre: "Sesión de fotos", para: "Tener fotos reales y bien hechas para la web y las redes.", precio: OFERTA.extras[0].precio, cobro: "único", dias: 5, responsable: "luna",
    entrega: ["Una sesión de hasta dos horas en el local", "25 fotos editadas: lugar, equipo, servicio y detalles", "Los archivos en tamaño web y en alta"],
    necesita: ["El local listo y las personas que van a salir", "Permiso firmado de quien aparezca"],
    noIncluye: ["Video", "Traslados fuera de la ciudad"],
  },
  {
    id: "video", nombre: "Video corto", para: "Mostrar el negocio en movimiento, que es lo que más se comparte.", precio: 90, cobro: "por pieza", dias: 4, rondas: 1, responsable: "luna",
    entrega: ["Un video vertical de hasta 45 segundos, con cortes, textos y música con licencia", "Versión con y sin subtítulos", "La portada para el perfil"],
    necesita: ["El material grabado (o se graba en la sesión de fotos)", "Qué quiere contar, en dos líneas"],
    noIncluye: ["Grabación en el lugar (va con la sesión)", "Actores o locución profesional"],
  },
  {
    id: "evento", nombre: "Evento", para: "Un lanzamiento, una inauguración o una activación que la gente recuerde.", cobro: "a medida", responsable: "luna",
    entrega: ["La idea del evento y su guion, hora por hora", "Lugar, proveedores y permisos coordinados", "La invitación diseñada", "Fotos del evento"],
    necesita: ["Qué se celebra, cuántas personas y cuánto hay para gastar", "La fecha, con al menos tres semanas de anticipación"],
    noIncluye: ["El pago a proveedores (va directo del cliente a cada uno)", "Pauta para convocar"],
  },
  {
    id: "medida", nombre: "A medida", para: "Lo que no cabe en lo anterior: una experiencia, un sistema, una web hecha a mano.", cobro: "a medida", responsable: "jay",
    entrega: ["Una propuesta con alcance, etapas, fechas y precio antes de empezar"],
    necesita: ["Contarnos qué quiere lograr y para cuándo"],
    noIncluye: [],
  },
];

export const servicioOferta = (id: string) => SERVICIOS_OFERTA.find((s) => s.id === id);
/** «USD 180 + IVA», «USD 120 + IVA al mes», «A cotizar». */
export function precioServicio(s: ServicioOferta): string {
  if (s.precio === undefined) return "A cotizar";
  return `${precio(s.precio)}${s.cobro === "al mes" ? " al mes" : s.cobro === "por pieza" ? " por pieza" : ""}`;
}
/** El servicio en texto simple, para pegar en un mensaje o una propuesta. */
export function textoServicio(s: ServicioOferta): string {
  return [
    `${s.nombre} · ${precioServicio(s)}`,
    s.para,
    "",
    "Qué recibes:",
    ...s.entrega.map((x) => `· ${x}`),
    ...(s.dias ? ["", `Listo en ${s.dias} días hábiles desde que tenemos lo tuyo${s.rondas ? `, con ${s.rondas} ronda${s.rondas === 1 ? "" : "s"} de cambios` : ""}.`] : []),
    "",
    "Qué necesitamos de ti:",
    ...s.necesita.map((x) => `· ${x}`),
    ...(s.noIncluye.length ? ["", "No incluye:", ...s.noIncluye.map((x) => `· ${x}`)] : []),
  ].join("\n");
}
/** Lo que cuesta empezar con varios servicios a la vez (lo de pago único más el primer mes de lo mensual). */
export function totalServicios(ids: string[]): { total: number; alMes: number; aCotizar: boolean } {
  const ss = ids.map(servicioOferta).filter((s): s is ServicioOferta => !!s);
  return { total: ss.filter((s) => s.cobro !== "al mes").reduce((n, s) => n + (s.precio ?? 0), 0), alMes: ss.filter((s) => s.cobro === "al mes").reduce((n, s) => n + (s.precio ?? 0), 0), aCotizar: ss.some((s) => s.precio === undefined) };
}
