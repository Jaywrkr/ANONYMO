// Secciones propias de cada tipo de negocio (sistema/135): lo que una web de verdad de ese rubro tendría y las demás no.
// Un gimnasio muestra su horario de clases; una guardería, un día con ellos; un abogado, cómo cobra. Todo es de ejemplo
// (precios, horarios, menús) y la sección lo dice; la plantilla le pone su propio estilo. Desde sistema/194 son solo el punto
// de partida: el cliente los cambia por los suyos en su editor (bloques.ts). Los controles de pediatría y «qué traer» de
// abogados viven en las secciones propias de Brotes («crece») y Toga («reunion»), para no tener el mismo dato dos veces.
import type { Grupo } from "./textos";

export type Extra =
  | { tipo: "tarjetas"; titulo: string; intro?: string; items: [string, string][] }
  | { tipo: "lista"; titulo: string; intro?: string; items: string[] }
  | { tipo: "linea"; titulo: string; intro?: string; items: [string, string, string][] }
  | { tipo: "semana"; titulo: string; intro?: string; nota: string; columnas: string[]; filas: [string, string[]][] }
  | { tipo: "precios"; titulo: string; intro?: string; nota: string; items: { nombre: string; precio: string; detalle: string; incluye: string[]; destacado?: boolean }[] }
  | { tipo: "estilos"; titulo: string; intro?: string; items: [string, string][] };

const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie"];

export const EXTRAS: Record<Grupo, Extra[]> = {
  odontologia: [
    { tipo: "tarjetas", titulo: "Tecnología que se nota", intro: "Equipos actuales para que cada cita sea más corta, más precisa y sin dolor.", items: [["Escáner intraoral", "Tu boca en 3D en dos minutos, sin moldes incómodos."], ["Radiografía digital", "Hasta 90 % menos radiación y la imagen al instante."], ["Anestesia sin dolor", "Aplicación computarizada, sin el pinchazo de siempre."], ["Esterilización", "Cada instrumento sellado y registrado, como en un hospital."]] },
  ],
  psicologia: [
    { tipo: "tarjetas", titulo: "Enfoques", intro: "Usamos el que mejor se ajusta a ti, no al revés.", items: [["Cognitivo-conductual", "Para entender lo que piensas y cambiar lo que te hace daño."], ["Sistémica", "Para mirar tu historia junto a tu familia o tu pareja."], ["Humanista", "Un espacio para conocerte y decidir hacia dónde ir."], ["Mindfulness", "Herramientas para la ansiedad y el estrés del día a día."]] },
    { tipo: "precios", titulo: "Modalidades", nota: "Valores de ejemplo", items: [{ nombre: "Individual", precio: "USD 35", detalle: "50 minutos", incluye: ["Presencial o en línea", "Plan de trabajo", "Seguimiento entre sesiones"] }, { nombre: "Pareja", precio: "USD 50", detalle: "70 minutos", incluye: ["Las dos voces en la sala", "Ejercicios para casa", "Sesiones individuales si hace falta"], destacado: true }, { nombre: "En línea", precio: "USD 30", detalle: "50 minutos", incluye: ["Desde cualquier lugar", "Misma confidencialidad", "Horarios más amplios"] }] },
  ],
  yoga: [
    { tipo: "semana", titulo: "Horario de la semana", nota: "Horario de ejemplo", columnas: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"], filas: [["07:00", ["Reformer", "Yoga flow", "Reformer", "Yoga flow", "Reformer", "—"]], ["12:30", ["—", "Mat pilates", "—", "Mat pilates", "—", "—"]], ["18:00", ["Reformer", "Movilidad", "Reformer", "Movilidad", "Reformer", "—"]], ["19:30", ["Yoga flow", "—", "Yoga suave", "—", "—", "—"]], ["09:00", ["—", "—", "—", "—", "—", "Prueba"]]] },
    { tipo: "precios", titulo: "Planes", nota: "Precios de ejemplo", items: [{ nombre: "Clase suelta", precio: "USD 12", detalle: "una clase", incluye: ["Cualquier horario", "Mat incluido"] }, { nombre: "8 clases", precio: "USD 80", detalle: "al mes", incluye: ["Dos por semana", "Reservas por WhatsApp", "Seguimiento de tu avance"], destacado: true }, { nombre: "Ilimitado", precio: "USD 120", detalle: "al mes", incluye: ["Todas las clases", "Una sesión privada"] }] },
  ],
  spa: [
    { tipo: "precios", titulo: "Rituales", nota: "Precios de ejemplo", items: [{ nombre: "Facial esencial", precio: "USD 35", detalle: "60 minutos", incluye: ["Limpieza profunda", "Exfoliación", "Mascarilla"] }, { nombre: "Ritual completo", precio: "USD 70", detalle: "2 horas", incluye: ["Facial", "Masaje relajante", "Té al final"], destacado: true }, { nombre: "Para dos", precio: "USD 120", detalle: "2 horas", incluye: ["Dos masajes a la vez", "Sala privada"] }] },
    { tipo: "lista", titulo: "Antes de tu visita", items: ["Llega con la piel limpia", "Cuéntanos si usas algún medicamento", "Evita el sol fuerte el día anterior", "Ven con diez minutos de calma"] },
  ],
  dermatologia: [
    { tipo: "tarjetas", titulo: "Tecnología", items: [["Dermatoscopia digital", "Seguimos tus lunares con fotos comparables año a año."], ["Láser", "Manchas, cicatrices y vello, con sesiones cortas."], ["Peeling médico", "Renueva la piel con un control profesional."], ["Luz pulsada", "Para rojeces y fotoenvejecimiento."]] },
    { tipo: "linea", titulo: "Tu rutina, paso a paso", intro: "La que te armamos en la consulta, para que la sigas en casa.", items: [["Mañana", "Limpieza suave", "Un limpiador que no reseque."], ["Mañana", "Protector solar", "Todos los días, incluso nublado."], ["Noche", "Desmaquillar", "Siempre antes de dormir."], ["Noche", "Tratamiento", "El activo que te indicamos para tu piel."]] },
  ],
  pediatria: [
    { tipo: "lista", titulo: "Qué traer a la consulta", items: ["Carné de vacunas", "Cédula del niño", "Exámenes anteriores", "Tus preguntas anotadas", "Su juguete favorito", "Pañal y muda de ropa"] },
  ],
  guarderia: [
    { tipo: "linea", titulo: "Un día con nosotros", intro: "Rutinas claras para que se sientan seguros.", items: [["7:30", "Llegada", "Recibimos a cada niño por su nombre."], ["9:00", "Desayuno", "Casero y en mesa, todos juntos."], ["9:30", "Juego y aprendizaje", "Colores, números, música y cuentos."], ["11:30", "Patio", "Correr, saltar y ensuciarse."], ["12:30", "Almuerzo", "Preparado aquí mismo."], ["13:30", "Siesta", "Cada uno con su mantita."], ["15:00", "Arte y música", "Pintamos, cantamos y bailamos."], ["16:30", "Salida", "Con una nota del día para los papás."]] },
    { tipo: "semana", titulo: "El menú de la semana", nota: "Menú de ejemplo", columnas: DIAS, filas: [["Desayuno", ["Avena con fruta", "Pan y huevo", "Yogur y granola", "Tortilla de verde", "Batido de frutas"]], ["Almuerzo", ["Sopa de quinua", "Arroz con pollo", "Locro de papa", "Fideo con carne", "Menestra con pescado"]], ["Refrigerio", ["Manzana", "Galletas de avena", "Plátano", "Gelatina", "Mandarina"]]] },
  ],
  fisioterapia: [
    { tipo: "linea", titulo: "Tu recuperación", items: [["Semana 1", "Calmar el dolor", "Terapia manual y equipos para bajar la inflamación."], ["Semanas 2 a 4", "Recuperar el movimiento", "Ejercicios guiados, poco a poco."], ["Semanas 4 a 8", "Ganar fuerza", "Para que la lesión no vuelva."], ["Alta", "Prevención", "Una rutina para tu casa o tu deporte."]] },
    { tipo: "tarjetas", titulo: "Equipos", items: [["Ondas de choque", "Para tendinitis y dolores que no se van."], ["Ultrasonido", "Desinflama en profundidad."], ["Electroestimulación", "Activa el músculo y calma el dolor."], ["Punción seca", "Suelta contracturas difíciles."]] },
  ],
  gimnasio: [
    { tipo: "semana", titulo: "Horario de clases", nota: "Horario de ejemplo", columnas: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"], filas: [["06:00", ["Funcional", "Spinning", "Funcional", "Spinning", "Funcional", "—"]], ["07:00", ["Fuerza", "Movilidad", "Fuerza", "Movilidad", "Fuerza", "Funcional"]], ["18:00", ["Spinning", "Funcional", "Spinning", "Funcional", "Spinning", "—"]], ["19:00", ["Fuerza", "Box", "Fuerza", "Box", "HIIT", "—"]], ["20:00", ["Movilidad", "HIIT", "Movilidad", "HIIT", "—", "—"]]] },
    { tipo: "precios", titulo: "Planes", nota: "Precios de ejemplo", items: [{ nombre: "Mensual", precio: "USD 35", detalle: "al mes", incluye: ["Acceso libre", "Todas las clases", "Una evaluación"] }, { nombre: "Trimestral", precio: "USD 90", detalle: "por 3 meses", incluye: ["Todo lo del mensual", "Evaluación cada mes", "Plan de nutrición básico"], destacado: true }, { nombre: "Personalizado", precio: "USD 120", detalle: "al mes", incluye: ["Entrenador para ti", "12 sesiones", "Seguimiento por WhatsApp"] }] },
  ],
  medicina: [
    { tipo: "tarjetas", titulo: "En el consultorio", items: [["Electrocardiograma", "El mismo día de tu consulta."], ["Ecografía", "Para salir con un diagnóstico más claro."], ["Laboratorio", "Tomamos la muestra aquí y te enviamos el resultado."], ["Certificados", "Médicos, laborales y deportivos."]] },
    { tipo: "lista", titulo: "Qué traer a tu cita", items: ["Cédula", "Exámenes anteriores", "Las medicinas que tomas", "Tus preguntas anotadas", "Carné del seguro, si tienes"] },
  ],
  comida: [
    { tipo: "semana", titulo: "Promos de la semana", nota: "Promos de ejemplo", columnas: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"], filas: [["Promo", ["2×1 clásica", "Papas gratis", "Alitas al 50 %", "Doble al precio de simple", "Combo + bebida", "Cerveza artesanal", "Familiar con descuento"]]] },
    { tipo: "precios", titulo: "Combos", nota: "Precios de ejemplo", items: [{ nombre: "Clásico", precio: "USD 7,50", detalle: "para uno", incluye: ["Hamburguesa clásica", "Papas", "Bebida"] }, { nombre: "Doble smash", precio: "USD 9,90", detalle: "el favorito", incluye: ["Dos carnes smash", "Papas grandes", "Bebida"], destacado: true }, { nombre: "Para compartir", precio: "USD 22", detalle: "para tres", incluye: ["Tres hamburguesas", "Papas familiares", "Tres bebidas"] }] },
  ],
  restaurante: [
    { tipo: "tarjetas", titulo: "Maridajes", intro: "Nuestro sumiller propone una copa para cada tiempo.", items: [["Espumante con el ceviche", "La acidez del maracuyá pide burbujas."], ["Blanco de altura con la trucha", "Fresco, mineral, de viñedo andino."], ["Tinto con el cordero", "Taninos suaves para doce horas de horno."], ["Mistela con el postre", "Un cierre dulce y nuestro."]] },
    { tipo: "lista", titulo: "Eventos privados", intro: "La casa entera, o un salón, para tu celebración.", items: ["Cenas de empresa", "Aniversarios", "Pedidas de mano", "Menú a medida", "Sala privada para 20 personas", "Música en vivo"] },
  ],
  barberia: [
    { tipo: "estilos", titulo: "Estilos", intro: "Trae una foto o escoge uno de estos.", items: [["Fade", "Degradado limpio a los lados."], ["Clásico", "Tijera, raya y peinado."], ["Pompadour", "Volumen arriba, corto a los lados."], ["Buzz", "Corto parejo, cero mantenimiento."], ["Barba completa", "Perfilada a navaja."], ["Texturizado", "Movimiento y aire."]] },
    { tipo: "precios", titulo: "Precios", nota: "Precios de ejemplo", items: [{ nombre: "Corte", precio: "USD 10", detalle: "40 min", incluye: ["Lavado", "Corte a tu gusto", "Peinado"] }, { nombre: "Corte y barba", precio: "USD 15", detalle: "1 hora", incluye: ["Todo lo del corte", "Barba a navaja", "Toalla caliente"], destacado: true }, { nombre: "Barba", precio: "USD 7", detalle: "30 min", incluye: ["Perfilado", "Navaja", "Aceite"] }] },
  ],
  belleza: [
    { tipo: "estilos", titulo: "Inspiración", intro: "Lo que más nos piden esta temporada.", items: [["Balayage", "Luz natural, sin raíz marcada."], ["Bob", "Corto, fresco y fácil de llevar."], ["Recogido de novia", "Con prueba antes del gran día."], ["Uñas en gel", "Hasta tres semanas impecables."], ["Cejas laminadas", "Ordenadas y con forma por semanas."], ["Pestañas", "Lifting y tinte para una mirada abierta."]] },
    { tipo: "precios", titulo: "Paquetes", nota: "Precios de ejemplo", items: [{ nombre: "Mantenimiento", precio: "USD 45", detalle: "al mes", incluye: ["Corte", "Manicure", "Cejas"] }, { nombre: "Novia", precio: "USD 120", detalle: "el día del evento", incluye: ["Prueba de peinado", "Maquillaje", "Peinado y retoque"], destacado: true }, { nombre: "Día de spa", precio: "USD 60", detalle: "3 horas", incluye: ["Facial", "Masaje", "Pedicure"] }] },
  ],
  legal: [
    { tipo: "tarjetas", titulo: "Cómo cobramos", intro: "Sabe cuánto va a pagar antes de empezar.", items: [["Tarifa fija", "Para trámites con pasos claros: escrituras, poderes, divorcios de mutuo acuerdo."], ["Por etapas", "Para juicios: un valor por cada etapa del proceso."], ["Por horas", "Para asesoría continua a empresas."], ["Primera reunión", "Con valor conocido, que se descuenta si sigue con nosotros."]] },
  ],
  taller: [
    { tipo: "tarjetas", titulo: "Tipos de trabajo", items: [["Urgencias", "Vamos el mismo día cuando algo no da más."], ["Proyectos", "Obra o fabricación completa, con cronograma."], ["Mantenimiento", "Visitas programadas para que nada se dañe."], ["Asesoría", "Te decimos qué conviene antes de gastar."]] },
    { tipo: "lista", titulo: "La garantía cubre", items: ["Materiales defectuosos", "Fallas de instalación", "Ajustes en el primer mes", "Visita de revisión sin costo", "Todo por escrito"] },
  ],
  tienda: [
    { tipo: "tarjetas", titulo: "Comprar es fácil", intro: "Sin filas ni vueltas.", items: [["Envío en la ciudad", "El mismo día si pides en la mañana."], ["A todo el país", "Por encomienda, en dos o tres días."], ["Cambios", "Si no te quedó, lo cambias."], ["Regalos", "Lo envolvemos y lo mandamos con tu nota."]] },
  ],
  hospedaje: [
    { tipo: "lista", titulo: "Lo que incluye tu estadía", items: ["Desayuno", "Wifi", "Agua caliente", "Parqueadero", "Toallas y sábanas limpias", "Ayuda para moverte por la zona"] },
    { tipo: "tarjetas", titulo: "Qué hacer cerca", intro: "Te contamos a dónde ir, según lo que te guste.", items: [["Caminar", "Senderos y miradores a pocos minutos."], ["Comer", "Los lugares que nosotros recomendamos."], ["Descansar", "Aquí mismo, sin apuro."], ["Conocer", "Pueblos, mercados y artesanos de la zona."]] },
  ],
  veterinaria: [
    { tipo: "lista", titulo: "Lo que atendemos", items: ["Consulta general", "Vacunas y desparasitación", "Esterilización", "Cirugía", "Exámenes", "Peluquería y baño"] },
  ],
  inmobiliaria: [
    { tipo: "tarjetas", titulo: "Cómo te ayudamos", intro: "Compres, arriendes o vendas.", items: [["Comprar", "Te mostramos solo lo que calza con tu presupuesto."], ["Arrendar", "Opciones revisadas y contrato claro."], ["Vender", "Avalúo, fotos y visitas a nuestro cargo."], ["Papeles", "Te acompañamos hasta la firma."]] },
  ],
  cursos: [
    { tipo: "tarjetas", titulo: "Cómo son las clases", intro: "Para aprender de verdad.", items: [["Grupos chicos", "El profesor te corrige a ti."], ["Práctica", "Haces desde la primera clase."], ["Horarios", "Tardes y sábados."], ["Certificado", "Al terminar cada nivel."]] },
  ],
  domicilio: [
    { tipo: "tarjetas", titulo: "Por qué llamarnos", intro: "Sin vueltas.", items: [["Precio antes de ir", "Sabes cuánto cuesta antes de que salgamos."], ["Puntuales", "Llegamos a la hora acordada."], ["Limpio", "Dejamos todo como estaba."], ["Garantía", "Si falla, volvemos sin costo."]] },
  ],
  general: [
    { tipo: "lista", titulo: "Por qué elegirnos", items: ["Trato directo", "Respuesta el mismo día", "Precios claros", "Trabajo garantizado"] },
  ],
};
