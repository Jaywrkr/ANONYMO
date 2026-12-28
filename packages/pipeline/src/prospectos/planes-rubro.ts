// Los planes, dichos para cada rubro (sistema/253). Los cuatro planes son los mismos para todos (oferta.ts), pero a un
// restaurante no le dice nada «los módulos de tu negocio»: le dice «reserva de mesa». Aquí está, por rubro, lo que hace la
// web en cada plan, con palabras del negocio. Es texto puro: lo usan la guía del cliente, su panel, «Empieza tu web» y
// la oferta del estudio. Lo que el plan permite sigue saliendo de PLANES; esto solo lo explica.
import { conIva, dolaresMes } from "../mensualidad.ts";
import { ORDEN_PLANES, PLANES, type PlanMensual } from "../oferta.ts";
import { grupoFotos } from "./fotos-rubro.ts";

interface Frases {
  /** «tu consultorio», «tu restaurante»: cómo se le nombra su negocio. */
  negocio: string;
  /** Presencia: lo que la gente encuentra. */
  informa: string;
  /** Atención: lo que el asistente responde por él. */
  responde: string;
  /** Negocio: lo que la web recibe sola. */
  recibe: string;
  /** Tienda: lo que cobra en línea. */
  cobra: string;
}

const CONSULTA: Frases = {
  negocio: "tu consultorio",
  informa: "Tus servicios, tu horario y cómo llegar, listos para quien te busca en Google.",
  responde: "El asistente responde lo de siempre: cuánto cuesta la consulta, qué días atiendes y si recibes sin cita.",
  recibe: "Citas en línea: el paciente elige día y hora, y con quién si atienden varios.",
  cobra: "Cobro de la consulta o del abono al momento de reservar.",
};
const FRASES: Record<string, Frases> = {
  odontologia: { ...CONSULTA, informa: "Tus tratamientos, tu horario y cómo llegar, listos para quien busca dentista en Google.", responde: "El asistente responde lo de siempre: cuánto cuesta, si duele y qué días atiendes." },
  medicina: CONSULTA,
  pediatria: { ...CONSULTA, responde: "El asistente responde lo de siempre: qué días atiendes, desde qué edad y cuánto cuesta la consulta." },
  dermatologia: { ...CONSULTA, informa: "Tus tratamientos, tu horario y cómo llegar, listos para quien te busca en Google." },
  fisioterapia: { ...CONSULTA, negocio: "tu centro", responde: "El asistente responde lo de siempre: cuántas sesiones hacen falta, cuánto cuestan y qué días atiendes.", recibe: "Citas en línea: el paciente elige día y hora, y con qué terapeuta.", cobra: "Cobro de la sesión o de un paquete de sesiones al reservar." },
  psicologia: { negocio: "tu consulta", informa: "Cómo trabajas, en qué ayudas y cómo es la primera sesión, para quien te busca con calma.", responde: "El asistente responde lo que cuesta preguntar: cuánto dura una sesión, cuánto cuesta y si atiendes en línea.", recibe: "Sesiones en línea: la persona elige día y hora sin tener que llamar.", cobra: "Cobro de la sesión al reservar." },
  spa: { negocio: "tu spa", informa: "Tus tratamientos con precio, tu horario y cómo llegar.", responde: "El asistente responde lo de siempre: cuánto dura cada tratamiento, cuánto cuesta y cuál le conviene.", recibe: "Turnos en línea: la clienta elige tratamiento, día, hora y con quién.", cobra: "Cobro del tratamiento, del abono o de una tarjeta de regalo." },
  belleza: { negocio: "tu salón", informa: "Tus servicios con precio, tu horario y cómo llegar.", responde: "El asistente responde lo de siempre: precios, cuánto dura y si atiendes sin turno.", recibe: "Turnos en línea: la clienta elige servicio, día, hora y con quién.", cobra: "Cobro del abono al reservar, para que no falten al turno." },
  barberia: { negocio: "tu barbería", informa: "Tus cortes con precio, tu horario y cómo llegar.", responde: "El asistente responde lo de siempre: precios, si hay que reservar y hasta qué hora atiendes.", recibe: "Turnos en línea: el cliente elige corte, día, hora y barbero.", cobra: "Cobro del abono al reservar, para que no falten al turno." },
  yoga: { negocio: "tu estudio", informa: "Tus clases, tus horarios y cómo es la primera vez.", responde: "El asistente responde lo de siempre: si sirve para principiantes, qué llevar y cuánto cuesta.", recibe: "Cupos por clase: cada quien reserva su lugar y la clase se cierra sola cuando se llena.", cobra: "Cobro de la clase suelta o del paquete de clases." },
  gimnasio: { negocio: "tu gimnasio", informa: "Tus planes, tus horarios y cómo empezar.", responde: "El asistente responde lo de siempre: cuánto cuesta el mes, los horarios y si hay clase de prueba.", recibe: "Cupos por clase: cada quien reserva su lugar y la clase se cierra sola cuando se llena.", cobra: "Cobro de la mensualidad o del paquete de clases." },
  guarderia: { negocio: "tu centro", informa: "Lo que ofreces, tus horarios y cómo es un día con ustedes.", responde: "El asistente responde lo que los papás preguntan: desde qué edad, horarios y cuánto cuesta.", recibe: "Visitas agendadas: los papás eligen día y hora para conocer el lugar.", cobra: "Cobro de la matrícula o de la mensualidad." },
  restaurante: { negocio: "tu restaurante", informa: "Tu carta con precios, tu horario y cómo llegar.", responde: "El asistente responde lo de siempre: si hay que reservar, si hay opciones sin carne y hasta qué hora atienden.", recibe: "Reserva de mesa: la gente elige día, hora y cuántos son, y tus mesas no se cruzan.", cobra: "Cobro del abono de la reserva o de un pedido para llevar." },
  comida: { negocio: "tu local", informa: "Tu menú con precios, tu horario y dónde encontrarte.", responde: "El asistente responde lo de siempre: si hay envío, cuánto demora y qué trae cada combo.", recibe: "Menú con pedido: la gente arma su orden en tu web y te llega lista por WhatsApp.", cobra: "Cobro del pedido antes de prepararlo." },
  tienda: { negocio: "tu tienda", informa: "Lo que vendes, tu horario y cómo llegar.", responde: "El asistente responde lo de siempre: precios, tallas, si hay envío y cómo se paga.", recibe: "Catálogo con pedido: la gente elige productos en tu web y el pedido te llega listo por WhatsApp.", cobra: "Cobro del pedido en línea, con su comprobante y tus existencias al día." },
  hospedaje: { negocio: "tu hospedaje", informa: "Tus habitaciones, lo que incluyen y cómo llegar.", responde: "El asistente responde lo de siempre: a qué hora se entra, si hay parqueadero y si aceptan mascotas.", recibe: "Reserva por noches: el huésped elige habitación, llegada y salida, y las noches tomadas ya no se ofrecen.", cobra: "Cobro de la reserva o del abono para asegurar las noches." },
  taller: { negocio: "tu taller", informa: "Tus servicios, tu horario y cómo llegar.", responde: "El asistente responde lo de siempre: cuánto demora, si dan garantía y qué días atiendes.", recibe: "Cotizador: el cliente marca lo que necesita y te llega el pedido de presupuesto listo. También puede pedir turno.", cobra: "Cobro del abono para empezar el trabajo." },
  legal: { negocio: "su estudio", informa: "Sus áreas de práctica, su equipo y cómo contactarlo.", responde: "El asistente responde lo de siempre: qué casos atiende, cuánto cuesta la primera reunión y qué llevar.", recibe: "Reuniones agendadas: el cliente elige día y hora para su primera consulta.", cobra: "Cobro de la primera consulta al agendar." },
  veterinaria: { ...CONSULTA, negocio: "tu veterinaria", informa: "Tus servicios, tu horario y cómo llegar, listos para quien busca veterinario en Google.", responde: "El asistente responde lo de siempre: cuánto cuesta la consulta, qué vacunas tocan y si atiendes urgencias.", recibe: "Citas en línea: el dueño elige día y hora para su mascota, y con qué veterinario.", cobra: "Cobro de la consulta, de las vacunas o del baño al reservar." },
  inmobiliaria: { negocio: "tu inmobiliaria", informa: "Tus propiedades, las zonas que manejas y cómo contactarte.", responde: "El asistente responde lo de siempre: precios, si aceptan crédito y qué papeles hacen falta.", recibe: "Visitas agendadas: el interesado elige día y hora para ver la propiedad, y con qué asesor.", cobra: "Cobro de la reserva de una propiedad o del avalúo." },
  cursos: { negocio: "tu academia", informa: "Tus cursos, tus horarios y cómo es la primera clase.", responde: "El asistente responde lo de siempre: cuánto cuesta, si hay que saber algo antes y si dan certificado.", recibe: "Cupos por clase: cada alumno reserva su lugar y la clase se cierra sola cuando se llena.", cobra: "Cobro de la matrícula o de la mensualidad del curso." },
  domicilio: { negocio: "tu servicio", informa: "Lo que arreglas, las zonas a las que vas y tu horario.", responde: "El asistente responde lo de siempre: cuánto cuesta la visita, si vas el mismo día y si das garantía.", recibe: "Cotizador: el cliente marca lo que necesita y te llega el pedido de presupuesto listo.", cobra: "Cobro de la visita o del abono antes de ir." },
  general: { negocio: "tu negocio", informa: "Lo que ofreces, tu horario y cómo encontrarte.", responde: "El asistente responde por ti las preguntas de siempre, con tus propias respuestas.", recibe: "Lo que tu negocio necesite: turnos, catálogo con pedido o cotizador. Los enciendes tú.", cobra: "Cobro en línea de pedidos, citas o paquetes." },
};

const frasesDe = (rubro: string): Frases => FRASES[grupoFotos(rubro) ?? "general"] ?? FRASES.general!;
const CLAVE: Record<PlanMensual, keyof Omit<Frases, "negocio">> = { presencia: "informa", atencion: "responde", negocio: "recibe", tienda: "cobra" };

export interface PlanDeRubro {
  id: PlanMensual;
  nombre: string;
  /** «informa», «responde»… */
  hace: string;
  /** Lo que hace la web de este rubro con este plan, en una frase. */
  paraTi: string;
  /** La lista del plan, con la frase del rubro primero. */
  incluye: string[];
  /** «23,00»: USD al mes, con IVA. */
  precio: string;
  disponible: boolean;
  modulo: boolean;
}

/** Cómo se le nombra su negocio: «tu restaurante». */
export const negocioDe = (rubro: string) => frasesDe(rubro).negocio;

/** Los cuatro planes, dichos para su rubro. */
export function planesDeRubro(rubro: string): PlanDeRubro[] {
  const f = frasesDe(rubro);
  return ORDEN_PLANES.map((id) => {
    const p = PLANES[id];
    const paraTi = f[CLAVE[id]];
    // La línea genérica de los módulos y la del cobro se cambian por la del rubro; el resto del plan es igual para todos.
    const resto = p.incluye.filter((x) => !(id === "negocio" && /^Los módulos/.test(x)) && !(id === "tienda" && /^Cobro en línea/.test(x)));
    const [todoLoDe, ...demas] = /^Todo lo de/.test(resto[0] ?? "") ? resto : ["", ...resto];
    const extra = id === "negocio" ? ["Puedes sumar los otros módulos cuando quieras: turnos, mesas, clases, noches, catálogo o cotizador"] : [];
    return { id, nombre: p.nombre, hace: p.hace, paraTi, incluye: [...(todoLoDe ? [todoLoDe] : []), paraTi, ...extra, ...demas], precio: dolaresMes(conIva(p.precio)), disponible: p.disponible, modulo: p.modulo };
  });
}

/** Los planes de un rubro en texto, para copiar y mandar a mano. Sin nombres propios. */
export function textoPlanes(rubro: string, nombreRubro?: string): string {
  const ps = planesDeRubro(rubro);
  return [
    `Planes de la web para ${nombreRubro ? nombreRubro.toLowerCase() : negocioDe(rubro)}`,
    "Tú la armas y la cambias cuando quieras. Cada plan trae lo del anterior.",
    "",
    ...ps.filter((p) => p.disponible).map((p) => `${p.nombre} · USD ${p.precio} al mes, con IVA\n${p.paraTi}`).flatMap((x) => [x, ""]),
    ...ps.filter((p) => !p.disponible).map((p) => `Pronto: ${p.nombre}. ${p.paraTi}`),
  ].join("\n").trim();
}
