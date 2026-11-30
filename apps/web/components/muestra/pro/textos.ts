// Textos de ejemplo de las plantillas pro (sistema/132), por rubro. La franja de arriba ya dice que la muestra es un boceto
// y que el final se hace con el negocio. Nada de esto inventa datos del negocio: ni reseñas, ni años, ni nombres.
import type { ContenidoMuestra } from "@anonymo/pipeline";

export type Grupo = "odontologia" | "psicologia" | "dermatologia" | "pediatria" | "fisioterapia" | "medicina" | "general";

const RUBROS: [RegExp, Grupo][] = [
  [/odont|dent|ortodon|endodon|implant|sonris/, "odontologia"],
  [/dermat|piel|estetic|cosmet/, "dermatologia"],
  [/psic|terapeut|mental/, "psicologia"],
  [/pediat|nino|infantil|neonat/, "pediatria"],
  [/fisio|rehabil|kinesi|quiropr|osteop/, "fisioterapia"],
  [/medic|clinic|doctor|salud|consultorio|ginec|cardio|nutri|oftalm/, "medicina"],
];
export const grupoDe = (rubro: string): Grupo =>
  RUBROS.find(([re]) => re.test(rubro.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()))?.[1] ?? "general";

export interface TextosPro {
  /** La frase grande de la portada. */
  promesa: string;
  /** Un párrafo que presenta el lugar. */
  intro: string;
  /** Para quién es: temas o casos que atienden. */
  motivos: string[];
  /** Cómo es la primera visita, paso a paso. */
  proceso: [string, string][];
  preguntas: [string, string][];
  /** El cierre. */
  cierre: string;
}

export const TEXTOS: Record<Grupo, TextosPro> = {
  odontologia: {
    promesa: "Una sonrisa sana empieza con alguien que te explica todo.",
    intro: "Cada tratamiento arranca con una revisión completa, fotos de tu caso y un plan por escrito con tiempos y costos. Sin sorpresas y sin apuro.",
    motivos: ["Dolor de muela", "Limpieza", "Brackets", "Alineadores", "Blanqueamiento", "Implantes", "Coronas", "Niños", "Urgencias"],
    proceso: [
      ["Agenda en un minuto", "Escoges día y hora desde tu celular y te confirmamos por WhatsApp."],
      ["Revisión y diagnóstico", "Revisamos tu boca con calma, tomamos fotos y te mostramos lo que vemos."],
      ["Tu plan por escrito", "Sabes qué vamos a hacer, cuántas citas son y cuánto cuesta antes de empezar."],
      ["Seguimiento", "Después de cada cita te escribimos para saber cómo sigues."],
    ],
    preguntas: [
      ["¿Atienden urgencias?", "Sí. Escríbenos por WhatsApp y te damos el primer turno libre del día."],
      ["¿Cuánto cuesta la primera cita?", "Te lo decimos antes de agendar. En la primera cita sales con tu plan y el costo de cada paso."],
      ["¿Puedo pagar en partes?", "En los tratamientos largos, como ortodoncia o implantes, se puede pagar por etapas."],
      ["¿Atienden a niños?", "Sí, desde su primera visita. Les explicamos todo con paciencia y sin miedo."],
    ],
    cierre: "Agenda tu revisión",
  },
  psicologia: {
    promesa: "Un espacio para hablar con calma.",
    intro: "Aquí no hay prisa ni juicios. Escuchamos lo que te pasa, entendemos de dónde viene y construimos juntos un camino que se sienta posible.",
    motivos: ["Ansiedad", "Estrés", "Duelo", "Autoestima", "Pareja", "Familia", "Cambios de vida", "Trabajo", "Adolescentes"],
    proceso: [
      ["Escríbenos", "Por WhatsApp, sin compromiso. Te respondemos el mismo día."],
      ["Una primera conversación", "Hablamos de lo que te trae y de lo que esperas. Tú decides si sigues."],
      ["Un plan a tu ritmo", "Acordamos la frecuencia de las sesiones, presencial o en línea."],
    ],
    preguntas: [
      ["¿Las sesiones son confidenciales?", "Siempre. Lo que hablamos se queda entre nosotros."],
      ["¿Atienden en línea?", "Sí, por videollamada, con el mismo cuidado que en persona."],
      ["¿Cuánto dura una sesión?", "Unos 50 minutos. La frecuencia la acordamos según lo que necesites."],
      ["¿Cómo sé si necesito terapia?", "Si algo te pesa y no sabes con quién hablarlo, ya es un buen motivo para escribir."],
    ],
    cierre: "Da el primer paso",
  },
  dermatologia: {
    promesa: "Piel sana, con criterio médico.",
    intro: "Diagnóstico primero y tratamiento después. Te explicamos qué tiene tu piel y qué va a funcionar de verdad.",
    motivos: ["Acné", "Manchas", "Lunares", "Caída del cabello", "Rosácea", "Envejecimiento", "Alergias", "Uñas"],
    proceso: [
      ["Agenda", "Escoges tu turno por WhatsApp."],
      ["Diagnóstico", "Revisamos tu piel con calma y te explicamos lo que vemos."],
      ["Tratamiento", "Un plan claro, con tiempos y costos."],
      ["Control", "Vemos juntos cómo responde tu piel."],
    ],
    preguntas: [
      ["¿Revisan lunares?", "Sí. Una revisión a tiempo es la mejor prevención."],
      ["¿Hacen tratamientos estéticos?", "Sí, siempre con un diagnóstico médico antes."],
      ["¿Cuánto tarda en verse un resultado?", "Depende del caso; te damos un tiempo realista desde la primera cita."],
    ],
    cierre: "Agenda tu consulta",
  },
  pediatria: {
    promesa: "Crecer sano, con alguien que conoce a tu hijo.",
    intro: "Controles, vacunas y consultas con tiempo para responder todas tus preguntas.",
    motivos: ["Recién nacidos", "Controles", "Vacunas", "Fiebre", "Alimentación", "Crecimiento", "Alergias", "Sueño"],
    proceso: [["Agenda", "Por WhatsApp, a la hora que te sirva."], ["Consulta", "Con tiempo y sin apuro."], ["Seguimiento", "Te acompañamos entre controles."]],
    preguntas: [["¿Atienden urgencias?", "Escríbenos y te decimos qué hacer y cuándo venir."], ["¿Llevan el carné de vacunas?", "Sí, te avisamos cuando toca la siguiente."]],
    cierre: "Agenda su control",
  },
  fisioterapia: {
    promesa: "Vuelve a moverte sin dolor.",
    intro: "Evaluamos de dónde viene el dolor y armamos un plan de ejercicios para que vuelvas a tu ritmo.",
    motivos: ["Espalda", "Rodilla", "Hombro", "Cuello", "Lesiones deportivas", "Después de cirugía", "Postura"],
    proceso: [["Evaluación", "Vemos cómo te mueves y de dónde viene el dolor."], ["Plan", "Sesiones y ejercicios a tu medida."], ["Alta", "Te vas con una rutina para no volver a lesionarte."]],
    preguntas: [["¿Necesito orden médica?", "No es obligatoria; si la tienes, tráela."], ["¿Cuántas sesiones necesito?", "Te lo decimos después de la evaluación."]],
    cierre: "Agenda tu evaluación",
  },
  medicina: {
    promesa: "Te atendemos con tiempo y te explicamos todo.",
    intro: "Consulta, diagnóstico y seguimiento, con un médico que te escucha.",
    motivos: ["Chequeo general", "Controles", "Exámenes", "Enfermedades crónicas", "Certificados", "Segunda opinión"],
    proceso: [["Agenda", "Por WhatsApp."], ["Consulta", "Con tiempo para tus preguntas."], ["Seguimiento", "Te escribimos para saber cómo sigues."]],
    preguntas: [["¿Atienden con seguro?", "Escríbenos y te decimos cuáles aceptamos."], ["¿Hacen exámenes aquí?", "Te indicamos dónde y te ayudamos a leer los resultados."]],
    cierre: "Agenda tu consulta",
  },
  general: {
    promesa: "Hacemos bien nuestro trabajo, y nuestros clientes vuelven.",
    intro: "Trato directo, respuesta rápida y trabajo bien hecho.",
    motivos: [],
    proceso: [["Escríbenos", "Por WhatsApp."], ["Te respondemos", "El mismo día."], ["Manos a la obra", "Con tiempos claros."]],
    preguntas: [["¿Cómo agendo?", "Por WhatsApp, en un minuto."]],
    cierre: "Escríbenos",
  },
};

export const textosDe = (c: ContenidoMuestra) => TEXTOS[grupoDe(c.rubro)];

/** Un mapa de Google sin clave, para insertar. */
export const mapaInsertado = (c: ContenidoMuestra) => `https://www.google.com/maps?q=${encodeURIComponent(`${c.nombre}, ${c.direccion || c.ciudad}`)}&output=embed`;
