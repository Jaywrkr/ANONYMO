// Los nombres de las secciones de las plantillas (sistema/147), como se ven en el editor.
export const NOMBRE_SECCION: Record<string, string> = {
  portada: "Portada",
  presentacion: "Presentación",
  numeros: "Números",
  servicios: "Servicios",
  carta: "La carta",
  rubro: "Lo de su rubro",
  frase: "Frase destacada",
  pasos: "Cómo funciona",
  respira: "Respiración",
  antesdespues: "Antes y después",
  empezar: "¿Qué te trae por aquí?",
  arma: "Arma tu visita",
  reunion: "Su primera reunión",
  antojo: "¿No sabes qué pedir?",
  proximo: "Tu próximo corte",
  orden: "Orden de trabajo",
  crece: "Crece con nosotros",
  piel: "¿Cómo está tu piel?",
  clase: "Encuentra tu clase",
  semana: "Arma tu semana",
  reservar: "Reserva tu mesa",
  equipo: "Quién atiende",
  resenas: "Reseñas de Google",
  galeria: "Fotos",
  preguntas: "Preguntas",
  ubicacion: "Ubicación y horario",
  cierre: "Cierre",
  turnos: "Turnos",
  "catalogo-pedido": "Catálogo con pedido",
  cotizador: "Cotizador",
};
export const nombreSeccion = (id: string) => NOMBRE_SECCION[id] ?? NOMBRE_SECCION[id.replace(/-\d+$/, "")] ?? "Sección";

/** Las secciones que se pueden editar en el panel (las demás se arman solas con lo que sabemos del negocio). */
export const EDITABLE: Record<string, "portada" | "servicios" | "ubicacion" | "preguntas" | "galeria" | "turnos" | "catalogo" | "cotizador" | "antesdespues" | "bloque" | "nota"> = {
  portada: "portada", servicios: "servicios", carta: "servicios", ubicacion: "ubicacion", preguntas: "preguntas", galeria: "galeria",
  turnos: "turnos", "catalogo-pedido": "catalogo", cotizador: "cotizador", antesdespues: "antesdespues",
  // Las secciones de listas (sistema/194): las del rubro (rubro-0, rubro-1…) y las propias de cada plantilla. Un solo panel.
  rubro: "bloque", empezar: "bloque", piel: "bloque", clase: "bloque", proximo: "bloque", semana: "bloque", crece: "bloque", reunion: "bloque", arma: "bloque", reservar: "bloque", orden: "bloque", antojo: "bloque", equipo: "bloque",
};
/** Plantillas cuyo «Antes y después» sale de los casos que sube el cliente (sistema/190). En las demás, lo arma la plantilla. */
export const CON_CASOS = new Set(["sonrisa", "esmalte"]);

/** Lo que se manda a la vista previa y lo que ella responde. */
export type MensajeVista =
  | { tipo: "web"; c: unknown; fotos: string[]; creditos: unknown[]; aviso?: string }
  | { tipo: "senalar"; id: string | null };
export type RespuestaVista = { tipo: "lista"; secciones: { id: string; oculta: boolean; nombre?: string }[] } | { tipo: "lista-vacia" } | { tipo: "tocada"; id: string };
