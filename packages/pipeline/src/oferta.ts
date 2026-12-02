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
