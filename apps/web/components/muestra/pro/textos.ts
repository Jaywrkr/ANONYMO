// Textos de ejemplo de las plantillas pro (sistema/132), por rubro. La franja de arriba ya dice que la muestra es un boceto
// y que el final se hace con el negocio. Nada de esto inventa datos del negocio: ni reseñas, ni años, ni nombres.
import type { ContenidoMuestra } from "@anonymo/pipeline";

// Directo del archivo (sistema/147): así las plantillas se pueden dibujar también en el navegador, para la vista en vivo del editor.
import { grupoFotos } from "@anonymo/pipeline/src/prospectos/fotos-rubro.ts";

export type Grupo = "odontologia" | "psicologia" | "dermatologia" | "spa" | "yoga" | "pediatria" | "guarderia" | "fisioterapia" | "gimnasio" | "medicina" | "comida" | "restaurante" | "barberia" | "belleza" | "legal" | "taller" | "tienda" | "hospedaje" | "veterinaria" | "inmobiliaria" | "cursos" | "domicilio" | "general";

/** El grupo del rubro: el mismo que elige sus fotos (fotos-rubro.ts), para que fotos y textos nunca se contradigan. */
export const grupoDe = (rubro: string): Grupo => (grupoFotos(rubro) as Grupo | undefined) ?? "general";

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
  /** El bloque del equipo: dónde irá la gente de verdad del negocio. */
  equipo: { titulo: string; frase: string; detalle: string };
  /** Platos de ejemplo para la carta (restaurantes). */
  platos?: [string, string][];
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
    equipo: { titulo: "Quién te atiende", frase: "Tu odontólogo, con nombre, cara y especialidad.", detalle: "En la web final va tu foto, dónde estudiaste y por qué haces lo que haces. Es lo que más tranquiliza a un paciente antes de su primera cita." },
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
    equipo: { titulo: "Quién te va a escuchar", frase: "Tu nombre, tu enfoque y por qué elegiste acompañar a otros.", detalle: "Quien busca terapia quiere saber con quién va a hablar antes de escribir. Aquí va tu historia, con tus palabras." },
  },
  // Yoga, pilates y movimiento (sistema/211).
  yoga: {
    promesa: "Muévete mejor. Respira más lento.",
    intro: "Grupos chicos, una profe que te corrige con nombre y apellido, y clases para tu nivel aunque nunca hayas pisado un mat.",
    motivos: ["Pilates reformer", "Yoga", "Mat pilates", "Movilidad", "Postura", "Dolor de espalda", "Embarazo", "Meditación"],
    proceso: [["Clase de prueba", "Vienes, conoces el estudio y a tu profe."], ["Tu nivel", "Te decimos qué clase te conviene y cuántas veces por semana."], ["Tu rutina", "Reservas tus clases por WhatsApp y avanzas a tu ritmo."]],
    preguntas: [["¿Necesito experiencia?", "No. Hay clases para empezar desde cero."], ["¿Qué llevo?", "Ropa cómoda y medias antideslizantes; el mat te lo prestamos."], ["¿Cuántos hay por clase?", "Máximo ocho, para que te podamos corregir."], ["¿Sirve si tengo dolor de espalda?", "Sí, cuéntanos antes y adaptamos los ejercicios."]],
    cierre: "Reserva tu clase de prueba",
    equipo: { titulo: "Quién te guía", frase: "Tus profes y su formación.", detalle: "Aquí va su foto, su certificación y las clases que da." },
  },
  // Estética, spa y faciales (sistema/210).
  spa: {
    promesa: "Tu piel, con tiempo y sin prisa.",
    intro: "Cada tratamiento empieza mirando tu piel. Te decimos qué necesita, cuánto dura y qué vas a notar, antes de empezar.",
    motivos: ["Limpieza facial", "Hidratación", "Manchas", "Acné", "Masajes", "Piel sensible", "Antes de un evento", "Rituales para dos"],
    proceso: [["Diagnóstico de piel", "Miramos tu piel y te preguntamos cómo la cuidas."], ["Tu tratamiento", "Con productos elegidos para tu tipo de piel."], ["Para casa", "Te llevas por escrito qué usar y cuándo volver."]],
    preguntas: [["¿Cuánto dura un facial?", "Entre 60 y 90 minutos, con tiempo para relajarte."], ["¿Sirve si tengo la piel sensible?", "Sí. Lo vemos en el diagnóstico y elegimos productos suaves."], ["¿Puedo regalar un tratamiento?", "Sí, con una tarjeta de regalo para la fecha que elijan."], ["¿Cada cuánto debo venir?", "Depende de tu piel; te lo decimos en la primera visita."]],
    cierre: "Reserva tu momento",
    equipo: { titulo: "Quién cuida tu piel", frase: "Las manos que te atienden, con su formación.", detalle: "Aquí va su foto, su formación y los tratamientos que más hace." },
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
    equipo: { titulo: "Quién te atiende", frase: "Tu especialista, con su formación y su forma de trabajar.", detalle: "En la web final van tu foto, tus estudios y los tratamientos que mejor dominas." },
  },
  pediatria: {
    promesa: "Crecer sano, con alguien que conoce a tu hijo.",
    intro: "Controles, vacunas y consultas con tiempo para responder todas tus preguntas.",
    motivos: ["Recién nacidos", "Controles", "Vacunas", "Fiebre", "Alimentación", "Crecimiento", "Alergias", "Sueño"],
    proceso: [["Agenda", "Por WhatsApp, a la hora que te sirva."], ["Consulta", "Con tiempo y sin apuro."], ["Seguimiento", "Te acompañamos entre controles."]],
    preguntas: [["¿Atienden urgencias?", "Escríbenos y te decimos qué hacer y cuándo venir."], ["¿Llevan el carné de vacunas?", "Sí, te avisamos cuando toca la siguiente."]],
    cierre: "Agenda su control",
    equipo: { titulo: "Quién cuida a tu hijo", frase: "El pediatra que va a conocer a tu familia.", detalle: "Los papás eligen a la persona. Aquí van tu foto, tu formación y cómo tratas a los más pequeños." },
  },
  fisioterapia: {
    promesa: "Vuelve a moverte sin dolor.",
    intro: "Evaluamos de dónde viene el dolor y armamos un plan de ejercicios para que vuelvas a tu ritmo.",
    motivos: ["Espalda", "Rodilla", "Hombro", "Cuello", "Lesiones deportivas", "Después de cirugía", "Postura"],
    proceso: [["Evaluación", "Vemos cómo te mueves y de dónde viene el dolor."], ["Plan", "Sesiones y ejercicios a tu medida."], ["Alta", "Te vas con una rutina para no volver a lesionarte."]],
    preguntas: [["¿Necesito orden médica?", "No es obligatoria; si la tienes, tráela."], ["¿Cuántas sesiones necesito?", "Te lo decimos después de la evaluación."]],
    cierre: "Agenda tu evaluación",
    equipo: { titulo: "Quién te trata", frase: "Tu fisioterapeuta, con su especialidad.", detalle: "En la web final van su foto, su formación y los casos que más atiende: deportistas, espalda, recuperación después de cirugía." },
  },
  medicina: {
    promesa: "Te atendemos con tiempo y te explicamos todo.",
    intro: "Consulta, diagnóstico y seguimiento, con un médico que te escucha.",
    motivos: ["Chequeo general", "Controles", "Exámenes", "Enfermedades crónicas", "Certificados", "Segunda opinión"],
    proceso: [["Agenda", "Por WhatsApp."], ["Consulta", "Con tiempo para tus preguntas."], ["Seguimiento", "Te escribimos para saber cómo sigues."]],
    preguntas: [["¿Atienden con seguro?", "Escríbenos y te decimos cuáles aceptamos."], ["¿Hacen exámenes aquí?", "Te indicamos dónde y te ayudamos a leer los resultados."]],
    cierre: "Agenda tu consulta",
    equipo: { titulo: "Quién te atiende", frase: "Tu médico, con su especialidad y su trayectoria.", detalle: "En la web final van tu foto, tu formación y los casos que más atiendes." },
  },
  guarderia: {
    promesa: "Aquí juegan, aprenden y se sienten en casa.",
    intro: "Un lugar seguro, lleno de color y con gente que ama lo que hace. Cada día tiene juego, aprendizaje, comida casera y muchas risas.",
    motivos: ["Juego libre", "Música", "Arte", "Cuentos", "Movimiento", "Huerto", "Inglés", "Siestas", "Comida casera"],
    proceso: [["Visítanos", "Conoce el lugar y a las profes, sin compromiso."], ["Un día de prueba", "Tu peque viene a jugar y tú ves cómo le va."], ["Empezamos", "Con una adaptación suave, a su ritmo."]],
    preguntas: [["¿Desde qué edad reciben?", "Desde los 12 meses hasta los 5 años."], ["¿Puedo ver cómo está durante el día?", "Te mandamos fotos y notas por WhatsApp."], ["¿Qué comen?", "Comida casera y balanceada, preparada aquí cada día."], ["¿Qué horarios tienen?", "Medio tiempo y tiempo completo, de lunes a viernes."]],
    cierre: "Ven a conocernos",
    equipo: { titulo: "Quién los cuida", frase: "Las profes, con sus caras y sus nombres.", detalle: "Lo primero que un papá quiere saber es quién va a estar con su hijo. Aquí van sus fotos, su formación y lo que más les gusta de su trabajo." },
  },
  gimnasio: {
    promesa: "Entrena con un plan. Mira el cambio.",
    intro: "Sin máquinas de adorno ni rutinas copiadas. Te evaluamos, te armamos un plan y te acompañamos hasta que lo logres.",
    motivos: ["Fuerza", "Funcional", "Cardio", "Movilidad", "Pérdida de peso", "Rendimiento", "Clases grupales", "Personalizado"],
    proceso: [["Evaluación", "Medimos dónde estás y a dónde quieres llegar."], ["Tu plan", "Qué días vienes y qué haces cada día, por escrito."], ["Seguimiento", "Medimos cada mes y ajustamos."]],
    preguntas: [["¿Tienen clase de prueba?", "Sí, la primera clase es gratis."], ["¿Necesito experiencia?", "No. Empiezas a tu nivel y subes con nosotros."], ["¿Qué horarios tienen?", "Desde temprano en la mañana hasta la noche."], ["¿Hay planes mensuales?", "Sí, mensual, trimestral y por clases sueltas."]],
    cierre: "Agenda tu clase gratis",
    equipo: { titulo: "Quién te entrena", frase: "Tus entrenadores y sus certificaciones.", detalle: "La gente se queda por el entrenador. Aquí van sus fotos, su especialidad y los resultados que han logrado." },
  },
  comida: {
    promesa: "Carne a la plancha. Listo en diez minutos.",
    intro: "Carne fresca, pan de la casa y salsas que no vas a encontrar en otro lado. Nada se prepara antes de que lo pidas.",
    motivos: ["Smash burgers", "Papas crocantes", "Alitas", "Salsas de la casa", "Combos", "Para compartir", "A domicilio"],
    proceso: [["Pide", "Por WhatsApp o en el local."], ["Lo hacemos", "Al momento, a la plancha."], ["Disfruta", "Caliente, en la mesa o en tu casa."]],
    preguntas: [["¿Hacen entregas?", "Sí, a domicilio en la ciudad. Pide por WhatsApp."], ["¿Tienen opción vegetariana?", "Sí, nuestra hamburguesa de lentejas y champiñones."], ["¿Reciben grupos?", "Sí, escríbenos y te guardamos la mesa."]],
    cierre: "Pide ahora",
    equipo: { titulo: "Quién cocina", frase: "La gente detrás de la plancha.", detalle: "Aquí va su historia: cómo empezó, quién cocina y por qué lo hacen así." },
  },
  restaurante: {
    promesa: "Lo que da la temporada, cocinado esta noche.",
    intro: "Cocina de autor con producto de temporada, una carta de vinos pensada para cada plato y un servicio que se adelanta a lo que necesitas.",
    motivos: ["Menú degustación", "Producto local", "Vinos", "Cenas privadas", "Aniversarios", "Cocina de autor"],
    proceso: [["Reserva", "Escoge día, hora y número de personas."], ["Te recibimos", "Una mesa lista y una copa de bienvenida."], ["La experiencia", "Siete tiempos que cuentan una historia."]],
    preguntas: [["¿Es necesario reservar?", "Te lo recomendamos, sobre todo de jueves a sábado."], ["¿Tienen opciones vegetarianas?", "Sí, avísanos al reservar y adaptamos el menú."], ["¿Hacen eventos privados?", "Sí, para grupos desde 10 personas."], ["¿Hay código de vestimenta?", "Casual elegante."]],
    cierre: "Reserva tu mesa",
    equipo: { titulo: "La cocina", frase: "El chef y su forma de entender el producto.", detalle: "Aquí va la historia de quien está detrás de cada plato: de dónde viene, qué lo inspira y con quién trabaja." },
    platos: [["Pan de masa madre", "Mantequilla ahumada y sal de Salinas."], ["Ceviche de pesca del día", "Leche de tigre de maracuyá, camote y cebolla encurtida."], ["Locro de papa nativa", "Queso de Cañar, aguacate y aceite de ají."], ["Trucha de Cajas", "Mantequilla de hierbas, puré de mashua y berros."], ["Cordero lento", "Doce horas al horno, jugo de mortiño y raíces."], ["Chocolate de Esmeraldas", "Cacao 70 %, sal y helado de babaco."]],
  },
  barberia: {
    promesa: "Corte fino. Barba perfecta. Sin apuro.",
    intro: "Tijera, navaja y toalla caliente. Un rato para ti, con buena música y alguien que sabe lo que hace.",
    motivos: ["Corte clásico", "Fade", "Barba", "Navaja", "Toalla caliente", "Cejas", "Diseños"],
    proceso: [["Reserva", "Escoge tu hora por WhatsApp."], ["Siéntate", "Te recibimos con un café o una cerveza."], ["Sal nuevo", "Corte, barba y estilo para la semana."]],
    preguntas: [["¿Atienden sin cita?", "Sí, pero con cita no esperas."], ["¿Cuánto dura un corte?", "Unos 40 minutos; con barba, una hora."], ["¿Venden productos?", "Ceras, aceites y bálsamos para la barba."]],
    cierre: "Reserva tu silla",
    equipo: { titulo: "Quién te corta", frase: "Los barberos, con su estilo y su silla.", detalle: "La gente vuelve por su barbero. Aquí van sus fotos, su especialidad y su Instagram." },
  },
  belleza: {
    promesa: "Sales con el corte y el color que pediste.",
    intro: "Técnicas actuales, productos que cuidan tu piel y tu cabello, y un espacio pensado para que te relajes desde que entras.",
    motivos: ["Color", "Corte", "Peinados", "Uñas", "Cejas", "Pestañas", "Faciales", "Novias"],
    proceso: [["Reserva", "Escoge tu turno por WhatsApp."], ["Asesoría", "Te escuchamos y te proponemos lo que mejor te queda."], ["Tu momento", "Llegas, te relajas y sales como querías."]],
    preguntas: [["¿Atienden novias?", "Sí, con prueba de peinado y maquillaje antes del día."], ["¿Qué productos usan?", "Marcas profesionales que cuidan tu piel y tu cabello."], ["¿Puedo reservar para un grupo?", "Sí, escríbenos y armamos el horario."]],
    cierre: "Reserva tu turno",
    equipo: { titulo: "Quién te atiende", frase: "Tu estilista, con su técnica y sus marcas favoritas.", detalle: "Tus clientas vuelven por ti. Aquí va tu historia, tu formación y tus mejores trabajos." },
  },
  legal: {
    promesa: "Sepa qué hacer con su caso desde la primera reunión.",
    intro: "Le explicamos su situación con claridad, le decimos qué hacer y cuánto cuesta desde la primera reunión. Sin letra pequeña.",
    motivos: ["Familia", "Laboral", "Contratos", "Empresas", "Propiedades", "Herencias", "Tributario", "Penal"],
    proceso: [["Primera reunión", "Escuchamos su caso y revisamos los documentos."], ["Estrategia", "Le decimos qué opciones tiene, plazos y costos."], ["Acompañamiento", "Le informamos cada avance hasta el final."]],
    preguntas: [["¿Cuánto cuesta la primera consulta?", "Se lo decimos antes de agendar."], ["¿Atienden en línea?", "Sí, por videollamada si no puede venir."], ["¿Cuánto tarda un trámite?", "Depende del caso; le damos un plazo realista desde el inicio."], ["¿Llevan casos fuera de la ciudad?", "Sí, en todo el país."]],
    cierre: "Agende su reunión",
    equipo: { titulo: "Quién le atiende", frase: "Cada profesional del estudio, con su formación y trayectoria.", detalle: "Un cliente elige a la persona, no al logo. Aquí van su foto, sus títulos y los casos en los que tiene experiencia." },
  },
  taller: {
    promesa: "Bien hecho, a tiempo y con precio claro.",
    intro: "Le damos un presupuesto por escrito antes de empezar y cumplimos el plazo. Trabajo garantizado, sin sorpresas.",
    motivos: ["Presupuesto gratis", "Garantía", "Materiales de calidad", "Plazos claros", "Visita a domicilio", "Factura"],
    proceso: [["Visita", "Vamos, medimos y vemos qué necesita."], ["Presupuesto", "Por escrito, con plazos y materiales."], ["Trabajo", "Ordenado, limpio y a tiempo."], ["Garantía", "Si algo falla, volvemos."]],
    preguntas: [["¿El presupuesto tiene costo?", "No, la visita y el presupuesto son gratis."], ["¿Dan garantía?", "Sí, por escrito en cada trabajo."], ["¿Trabajan fuera de la ciudad?", "Sí, en toda la provincia."]],
    cierre: "Pide tu presupuesto",
    equipo: { titulo: "Quién hace el trabajo", frase: "Tu equipo, con sus años de oficio.", detalle: "La gente contrata a quien le da confianza. Aquí van sus fotos, su experiencia y los trabajos que más les enorgullecen." },
  },
  tienda: {
    promesa: "Lo que buscas, elegido con cuidado.",
    intro: "Una tienda chica, atendida por quienes la armaron. Te ayudamos a elegir, te decimos la verdad sobre cada cosa y te lo llevamos a donde estés.",
    motivos: ["Novedades cada semana", "Tallas y medidas", "Regalos", "Envíos a todo el país", "Cambios fáciles", "Pago contra entrega", "Atención por WhatsApp"],
    proceso: [["Mira lo que hay", "Aquí o en la tienda."], ["Escríbenos tu pedido", "Te confirmamos si hay y cuánto cuesta el envío."], ["Lo recibes", "En tu casa o lo retiras aquí."]],
    preguntas: [["¿Hacen envíos?", "Sí, en la ciudad el mismo día y al resto del país en dos o tres días."], ["¿Puedo cambiar algo?", "Sí, dentro de los primeros días y con la etiqueta puesta."], ["¿Cómo pago?", "Transferencia, tarjeta en la tienda o contra entrega en la ciudad."], ["¿Tienen tienda física?", "Sí, la dirección y el horario están más abajo."]],
    cierre: "Escríbenos tu pedido",
    equipo: { titulo: "Quién te atiende", frase: "Las personas detrás del mostrador.", detalle: "Aquí va su historia: cómo empezó la tienda, qué eligen traer y por qué." },
  },
  hospedaje: {
    promesa: "Llega, deja las maletas y descansa.",
    intro: "Un lugar tranquilo y bien cuidado, atendido por sus dueños. Habitaciones cómodas, desayuno hecho aquí y alguien que te cuenta qué hacer cerca.",
    motivos: ["Desayuno incluido", "Wifi", "Agua caliente", "Parqueadero", "Vista", "Familias", "Mascotas", "Cerca de todo"],
    proceso: [["Elige tus fechas", "Aquí mismo ves si hay lugar."], ["Te confirmamos", "Por WhatsApp, el mismo día."], ["Llegas y descansas", "Te esperamos con todo listo."]],
    preguntas: [["¿A qué hora es la entrada y la salida?", "Entrada desde las 15:00 y salida hasta las 12:00. Si necesitas otro horario, lo vemos."], ["¿El desayuno está incluido?", "Sí, todos los días."], ["¿Tienen parqueadero?", "Sí, dentro del lugar."], ["¿Puedo cancelar?", "Sí, avísanos con tiempo y no hay problema."]],
    cierre: "Reserva tus noches",
    equipo: { titulo: "Quién te recibe", frase: "Los dueños de casa.", detalle: "Aquí va su historia: cómo empezó el lugar y lo que más les gusta de recibir gente." },
  },
  veterinaria: {
    promesa: "Lo cuidamos como si fuera nuestro.",
    intro: "Una veterinaria que atiende con calma. Revisamos a tu mascota sin apuro, te explicamos qué tiene y qué opciones hay, antes de hacer nada.",
    motivos: ["Consulta general", "Vacunas", "Desparasitación", "Cirugía", "Peluquería", "Urgencias", "Perros y gatos"],
    proceso: [["Agenda", "Eliges día y hora, sin llamar."], ["Revisión", "La examinamos y te contamos qué vemos."], ["Tratamiento", "Con precio claro antes de empezar."], ["Seguimiento", "Te escribimos para saber cómo sigue."]],
    preguntas: [["¿Atienden urgencias?", "Sí. Escríbenos por WhatsApp y te decimos si puedes venir de inmediato."], ["¿Cuánto cuesta la consulta?", "El precio está en la lista de servicios; no cobramos por preguntar."], ["¿Qué vacunas necesita mi cachorro?", "En la primera consulta le armamos su calendario y te lo damos por escrito."], ["¿Atienden gatos?", "Sí, perros y gatos."]],
    cierre: "Agenda su consulta",
    equipo: { titulo: "Quién lo atiende", frase: "Las manos que cuidan a tu mascota.", detalle: "Aquí va su foto, su formación y lo que más le gusta de su trabajo." },
  },
  inmobiliaria: {
    promesa: "Encuentra tu lugar, sin perder el tiempo.",
    intro: "Propiedades revisadas, con precio real y fotos de verdad. Te mostramos solo lo que calza con lo que buscas y te acompañamos hasta la firma.",
    motivos: ["Casas", "Departamentos", "Terrenos", "Arriendos", "Oficinas y locales", "Avalúos", "Crédito hipotecario"],
    proceso: [["Cuéntanos qué buscas", "Zona, tamaño y presupuesto."], ["Te mostramos opciones", "Solo las que calzan contigo."], ["Visitas", "Agendamos y te acompañamos."], ["Firma", "Con los papeles en regla."]],
    preguntas: [["¿Cobran por mostrar propiedades?", "No. Ver opciones y visitar no tiene costo."], ["¿Quiero vender mi casa, qué hago?", "Escríbenos: la visitamos, te decimos cuánto vale y nos encargamos de las fotos y las visitas."], ["¿Ayudan con el crédito?", "Sí, te orientamos con los requisitos del banco."], ["¿Los precios son negociables?", "Depende de cada dueño; nosotros llevamos tu oferta."]],
    cierre: "Agenda una visita",
    equipo: { titulo: "Quién te acompaña", frase: "Tu asesor, de la primera visita a la firma.", detalle: "Aquí va su foto, su experiencia y las zonas que mejor conoce." },
  },
  cursos: {
    promesa: "Aprende haciendo, desde la primera clase.",
    intro: "Grupos chicos, profesores que explican con paciencia y clases donde practicas de verdad. Empiezas desde tu nivel y avanzas a tu ritmo.",
    motivos: ["Desde cero", "Grupos pequeños", "Horarios de tarde y sábado", "Clases personalizadas", "Certificado", "Niños y adultos", "Clase de prueba"],
    proceso: [["Clase de prueba", "Vienes, conoces al profesor y ves cómo es."], ["Tu nivel", "Te ubicamos en el grupo que te conviene."], ["Empiezas", "Con horario fijo y cupo asegurado."]],
    preguntas: [["¿Necesito saber algo antes?", "No. Hay cursos desde cero."], ["¿Cuántas personas hay por clase?", "Pocas, para que el profesor pueda corregirte."], ["¿Dan certificado?", "Sí, al terminar cada nivel."], ["¿Y si falto a una clase?", "Avísanos y la recuperas en otro horario."]],
    cierre: "Reserva tu clase de prueba",
    equipo: { titulo: "Quién enseña", frase: "Profesores que hacen lo que enseñan.", detalle: "Aquí va su foto, su experiencia y lo que enseña." },
  },
  domicilio: {
    promesa: "Lo arreglamos hoy, en tu casa.",
    intro: "Llegamos a la hora, te decimos el precio antes de empezar y dejamos limpio. Trabajo garantizado, hecho por técnicos que saben lo que hacen.",
    motivos: ["Plomería", "Electricidad", "Calefones", "Cerraduras", "Pintura", "Urgencias", "Garantía por escrito"],
    proceso: [["Cuéntanos qué pasa", "Con una foto basta."], ["Precio antes de ir", "Sin sorpresas."], ["Vamos a tu casa", "A la hora acordada."], ["Garantía", "Si falla, volvemos sin costo."]],
    preguntas: [["¿Cuánto cuesta la visita?", "Te lo decimos antes de ir, según el trabajo."], ["¿Atienden el mismo día?", "Casi siempre. En urgencias, en un par de horas."], ["¿Dan garantía?", "Sí, por escrito."], ["¿A qué zonas van?", "A toda la ciudad y los alrededores."]],
    cierre: "Pide tu presupuesto",
    equipo: { titulo: "Quién va a tu casa", frase: "Técnicos con nombre y apellido.", detalle: "Aquí va su foto, sus años de oficio y lo que mejor hace." },
  },
  general: {
    promesa: "Hacemos bien nuestro trabajo, y nuestros clientes vuelven.",
    intro: "Trato directo, respuesta rápida y trabajo bien hecho.",
    motivos: [],
    proceso: [["Escríbenos", "Por WhatsApp."], ["Te respondemos", "El mismo día."], ["Manos a la obra", "Con tiempos claros."]],
    preguntas: [["¿Cómo agendo?", "Por WhatsApp, en un minuto."]],
    cierre: "Escríbenos",
    equipo: { titulo: "Quiénes somos", frase: "La gente detrás del negocio.", detalle: "Aquí va su historia: cómo empezaron y por qué hacen lo que hacen." },
  },
};

export const textosDe = (c: ContenidoMuestra) => {
  const t = TEXTOS[grupoDe(c.rubro)];
  // El titular de la portada lo puede escribir el cliente (sistema/205); si no, va el de su rubro.
  return c.titular ? { ...t, promesa: c.titular } : t;
};
/** Las palabras de los botones y títulos fijos de un diseño, según el rubro (sistema/252). Un diseño que nació para un
 *  rubro (Rocío, para spa) también le toca a otros: un restaurante no «reserva cita» ni tiene «tratamientos». */
export interface Palabras {
  /** Cómo se llama lo que ofrece, en el menú de arriba. */
  nav: string;
  /** El botón chico (arriba y en cada servicio). */
  corta: string;
  /** El botón de la portada. */
  larga: string;
  /** El botón del cierre. */
  wa: string;
  /** Cómo empieza el mensaje al tocar un servicio: «Hola X, {pedir}: servicio.» */
  pedir: string;
  /** El título y el subtítulo de los pasos. */
  visita: string;
  primera: string;
  /** Si le sirve «¿Cómo está tu piel hoy?» (Rocío) y «Encuentra tu clase» (Arcilla). */
  piel: boolean;
  clase?: boolean;
}
const CITA: Palabras = { nav: "Servicios", corta: "Agendar", larga: "Agendar cita", wa: "Agendar por WhatsApp", pedir: "quisiera una cita para", visita: "Tu visita", primera: "Tu primera vez", piel: false };
const PIEL: Palabras = { nav: "Tratamientos", corta: "Reservar", larga: "Reservar cita", wa: "Reservar por WhatsApp", pedir: "quisiera reservar", visita: "Tu visita", primera: "Tu primera vez", piel: true };
const PALABRAS: Record<Grupo, Palabras> = {
  spa: PIEL,
  dermatologia: { ...PIEL, corta: "Agendar", larga: "Agendar cita", wa: "Agendar por WhatsApp", pedir: "quisiera una cita para" },
  belleza: { ...PIEL, nav: "Servicios", larga: "Reservar turno", piel: false },
  barberia: { ...PIEL, nav: "Servicios", larga: "Reservar turno", piel: false },
  odontologia: { ...CITA, nav: "Tratamientos" }, medicina: CITA, psicologia: { ...CITA, nav: "Cómo ayudo", larga: "Agendar sesión", pedir: "quisiera una sesión de" }, fisioterapia: { ...CITA, nav: "Tratamientos" },
  pediatria: CITA,
  yoga: { ...CITA, nav: "Clases", corta: "Reservar", larga: "Reservar una clase", wa: "Reservar por WhatsApp", pedir: "quisiera reservar", visita: "Tu primera clase", primera: "Cómo empezar" },
  gimnasio: { ...CITA, nav: "Planes", corta: "Probar", larga: "Probar una clase", wa: "Probar una clase", pedir: "quisiera probar", visita: "Tu plan", primera: "Cómo empezar" },
  guarderia: { ...CITA, nav: "Lo que ofrecemos", corta: "Visitar", larga: "Agendar una visita", wa: "Agendar una visita", pedir: "quisiera saber de", primera: "Cómo empezar" },
  restaurante: { nav: "La carta", corta: "Reservar", larga: "Reservar mesa", wa: "Reservar por WhatsApp", pedir: "quisiera reservar una mesa. Me interesa", visita: "Tu mesa", primera: "Cómo reservar", piel: false },
  comida: { nav: "El menú", corta: "Pedir", larga: "Hacer un pedido", wa: "Pedir por WhatsApp", pedir: "quisiera pedir", visita: "Tu pedido", primera: "Así funciona", piel: false },
  tienda: { nav: "Productos", corta: "Pedir", larga: "Hacer un pedido", wa: "Pedir por WhatsApp", pedir: "quisiera pedir", visita: "Tu compra", primera: "Cómo comprar", piel: false },
  hospedaje: { nav: "El lugar", corta: "Reservar", larga: "Reservar noches", wa: "Reservar por WhatsApp", pedir: "quisiera reservar", visita: "Tu estadía", primera: "Cómo reservar", piel: false },
  taller: { nav: "Servicios", corta: "Cotizar", larga: "Pedir presupuesto", wa: "Pedir presupuesto", pedir: "quisiera un presupuesto de", visita: "Tu trabajo", primera: "Así trabajamos", piel: false },
  legal: { nav: "Áreas", corta: "Consultar", larga: "Agendar una reunión", wa: "Agendar por WhatsApp", pedir: "quisiera una reunión sobre", visita: "Su caso", primera: "Cómo empezamos", piel: false },
  veterinaria: { ...CITA, corta: "Agendar", larga: "Agendar consulta", pedir: "quisiera una consulta para" },
  inmobiliaria: { nav: "Propiedades", corta: "Visitar", larga: "Agendar una visita", wa: "Escribir por WhatsApp", pedir: "quisiera saber de", visita: "Tu búsqueda", primera: "Así trabajamos", piel: false },
  cursos: { nav: "Cursos", corta: "Reservar", larga: "Reservar clase de prueba", wa: "Reservar por WhatsApp", pedir: "quisiera inscribirme en", visita: "Tu primera clase", primera: "Cómo empezar", piel: false },
  domicilio: { nav: "Servicios", corta: "Cotizar", larga: "Pedir presupuesto", wa: "Pedir presupuesto", pedir: "quisiera un presupuesto de", visita: "Tu arreglo", primera: "Así trabajamos", piel: false },
  general: { nav: "Servicios", corta: "Consultar", larga: "Escríbenos", wa: "Escribir por WhatsApp", pedir: "quisiera saber de", visita: "Cómo trabajamos", primera: "Paso a paso", piel: false },
};
/** Las palabras de su rubro. Quien ya escribió su propia parte de la piel la conserva, sea del rubro que sea. */
export const palabrasDe = (c: Pick<ContenidoMuestra, "rubro"> & { bloques?: Record<string, unknown> }): Palabras => {
  const g = grupoDe(c.rubro);
  const w = PALABRAS[g];
  return { ...w, piel: w.piel || !!c.bloques?.piel, clase: g === "yoga" || g === "gimnasio" || g === "cursos" || !!c.bloques?.clase };
};

/** El titular de la portada: el suyo o el de su rubro. */
export const titularDe = (c: Pick<ContenidoMuestra, "rubro" | "titular">) => c.titular || TEXTOS[grupoDe(c.rubro)].promesa;

/** Un mapa de Google sin clave, para insertar. */
export const mapaInsertado = (c: ContenidoMuestra) => `https://www.google.com/maps?q=${encodeURIComponent(`${c.nombre}, ${c.direccion || c.ciudad}`)}&output=embed`;
