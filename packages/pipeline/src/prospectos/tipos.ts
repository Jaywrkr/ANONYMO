// Clientes nuevos (sistema/66): Imán busca negocios con buena reputación y mala presencia web.

export type EstadoProspecto = "nuevo" | "contactado" | "respondio" | "reunion" | "cliente" | "descartado";

export const ESTADOS_PROSPECTO: Record<EstadoProspecto, string> = {
  nuevo: "Nuevo",
  contactado: "Contactado",
  respondio: "Respondió",
  reunion: "Reunión",
  cliente: "Cliente",
  descartado: "Descartado",
};

/** Lo que encontró la revisión de la web del negocio. */
export type RevisionWeb =
  | { estado: "social"; red: string }
  | { estado: "rota"; motivo: string }
  | {
      estado: "ok";
      https: boolean;
      celular: boolean;
      titulo: string;
      hechaCon?: string;
      anio?: number;
      ms: number;
      /** Lo que Sonda leyó en la web (sistema/71): para personalizar el primer mensaje. */
      sonda?: { descripcion?: string; secciones: string[]; redes: string[] };
      /** El color de marca que se ve en su web (sistema/85). */
      color?: string;
      /** El color de su logo, sacado de su web (sistema/171). */
      colorLogo?: string;
    };

/** Cuántos negocios nuevos se escriben por día, como máximo: WhatsApp castiga los envíos masivos (sistema/71). */
export const TANDA_DIARIA = 20;

export interface Prospecto {
  /** Id del lugar en Google Maps. */
  id: string;
  nombre: string;
  direccion: string;
  ciudad: string;
  /** La búsqueda que lo trajo («odontólogo»). */
  rubro: string;
  estrellas?: number;
  resenas: number;
  web?: string;
  telefono?: string;
  mapa?: string;
  /** Su horario en Google, una línea por día empezando en lunes (sistema/81). */
  horario?: string[];
  revision?: RevisionWeb;
  /** Lo que dicen de ellos en Google (sistema/171): se pide una vez, al abrir su muestra. */
  opiniones?: import("./opiniones.ts").Opiniones;
  estado: EstadoProspecto;
  notas?: string;
  /** El mensaje escrito a mano (si no hay, se arma solo). */
  mensaje?: string;
  agregado: string;
  actualizado: string;
  /** Quién lo cambió por última vez (jay o luna). */
  por?: string;
  /** Si ya se convirtió en pedido, el id del proyecto. */
  proyecto?: string;
  /** Desde cuándo arma su web por su cuenta (sistema/243). Con esto no entra a «Cobrar»: no paga la web, paga su plan al publicarla. */
  sola?: string;
  /** Llegó solo (sistema/248): entró por el enlace «Empieza tu web» que comparten Jay o Luna, sin muestra previa. */
  propio?: boolean;
  /** Pidió que le reenvíen el enlace de su panel (sistema/248): desde cuándo. Se borra cuando se lo mandan. */
  pideEnlace?: string;
  /** Lo que pasó con este negocio, en orden (sistema/70): lo muestra su ficha de cliente. */
  historial?: { cuando: string; que: string; por?: string }[];
  /** Lo que pasó con su muestra (sistema/72): cuántas veces la abrió y si tocó «Quiero esta web». */
  /** bajo: pasó de la portada; toco: jugó con la portada; portada: la versión de portada que vio primero (sistema/149, sin ella «v1»). */
  /** Lo que pasó con el adelanto de su estrategia (sistema/233): cuántas veces lo abrió y si pidió la completa. */
  adelanto?: { vistas: number; primera?: string; ultima?: string; quiere?: string };
  muestra?: { vistas: number; primera?: string; ultima?: string; quiere?: string; chat?: string; bajo?: string; toco?: string; portada?: string };
  /** La plantilla de su muestra (sistema/79). Sin elegir, sale de su id: la se reparten parejo entre las cinco, para comparar cuál responde mejor. */
  plantilla?: PlantillaMuestra;
  /** El color de su marca si Jay lo puso a mano (sistema/85): #RRGGBB. Si no hay, va el de su web o, sin saberlo, la muestra va en blanco y negro (sistema/94). */
  color?: string;
  /** El color que eligió el propio negocio en su muestra (sistema/94). Manda sobre todo; si Jay pone uno a mano, este se borra. */
  colorCliente?: string;
  /** Su color de acento (sistema/216), si Jay eligió uno: una variación del principal o uno llamativo. Sin esto, sale solo. */
  color2?: string;
  /** Cómo se le llama en su muestra, su propuesta y los mensajes si el nombre corto que sale solo no convence (sistema/83). */
  alias?: string;
  /** El precio de su web si no es el de la oferta (sistema/82), en dólares sin IVA. Lo pone Jay antes de mandar la propuesta. */
  precio?: number;
  /** El plan mensual que eligió al conversar (sistema/256): su web nace con ese plan cuando paga. */
  plan?: "presencia" | "atencion" | "negocio" | "tienda";
  /** Cuántas fotos subió el negocio a su muestra (sistema/82). Viven en `_fotos/<id de muestra>/` en la nube privada. */
  fotos?: number;
  /** Las fotos las puso el estudio, no el negocio (sistema/87). */
  fotosEstudio?: boolean;
  /** Cuándo se le mandó el seguimiento (sistema/80): un solo recordatorio a los 3 días sin respuesta. */
  seguimiento?: string;
  /** Un negocio inventado para probar todo el recorrido (sistema/142): no cuenta en el tope del día, el marcador ni los resultados. */
  prueba?: boolean;
  /** Quién revisó su muestra y la dio por buena para mandarla (sistema/136). Solo las aprobadas entran a la tanda; si la muestra cambia, vuelve a revisión. */
  aprobada?: { cuando: string; por: string };
  /** Lo que pasó con su propuesta (sistema/80): cuántas veces la abrió y cuándo tocó «Aceptar». */
  propuesta?: { vistas: number; ultima?: string; acepto?: string };
  /** Cobro directo (sistema/144): Luna le escribió para el pago (transferencia) y cuándo confirmó que pagó. */
  cobro?: { cuando: string; por: string };
  /** Con qué versión del primer mensaje se le escribió (sistema/145): para comparar qué versión abre y convierte más. */
  versionMensaje?: string;
  pago?: { cuando: string; por: string };
  /** El comprobante de la transferencia que subió desde su propuesta (sistema/159). Lo aprueba el equipo con «Aprobar pago». */
  comprobante?: { cuando: string; archivo: string; huella?: string };
  /** Los pagos confirmados por el equipo, con el monto que llegó (sistema/159). Ver cobros.ts. */
  cobros?: import("../cobros.ts").CobroRecibido[];
}

/** Las dos variantes de la muestra (sistema/79): calma premium o grilla gráfica. */
export type PlantillaMuestra = "sonrisa" | "refugio" | "rocio" | "pausa" | "ocaso" | "esmalte" | "piedra" | "arcilla" | "bruma" | "brotes" | "brasa" | "mantel" | "atelier" | "navaja" | "pulso" | "toga" | "taller" | "nitido" | "sereno" | "grafico" | "mosaico" | "revista" | "noche";
export const PLANTILLAS_MUESTRA: Record<PlantillaMuestra, { nombre: string; idea: string }> = {
  sonrisa: { nombre: "Sonrisa", idea: "Para odontología que lo explica todo. Papel cálido, verde pino y durazno; titular de pesos mezclados con una foto grande, «Cómo funciona» y los horarios libres; un diente dibujado que flota junto a «te explicamos todo» y «tu plan por escrito»; tratamientos en lista con una foto que cambia según el que señalas, antes y después y el recorrido paso a paso." },
  ocaso: { nombre: "Ocaso", idea: "Para psicología, la segunda opción. La noche de la marca con el retrato en un arco que respira y, al lado, «¿Qué te trae por aquí?»: temas que arman el primer mensaje; serif liviana con cursivas y un círculo para respirar." },
  esmalte: { nombre: "Esmalte", idea: "Para odontología con cara de marca (ortodoncia invisible, estética dental). Blanco puro, el nombre grueso al lado de una frase en serif y un mosaico de tratamientos en duotono con los tonos de su color." },
  piedra: { nombre: "Piedra", idea: "Para spa y masajes. Gris piedra y negro en una cuadrícula de líneas finas: la foto arriba, el nombre grande y la reserva debajo, y enseguida «¿Cómo está tu piel hoy?», que recomienda un tratamiento." },
  arcilla: { nombre: "Arcilla", idea: "Para yoga y pilates, la segunda opción. Arena y arcilla con fotos en un mismo tono; el titular en serif mayúscula y espaciada a la izquierda y la clase dentro de un arco grande a la derecha, con un arco chico que se le monta y una línea fina que dibuja su contorno; cada clase dentro de su arco, horario de la semana y los pasos en escalera." },
  bruma: { nombre: "Bruma", idea: "Para dermatología y medicina estética. Blanco y casi negro; el titular enorme en mayúsculas condensadas sobre la foto del rostro y una lupa redonda que mira la piel de cerca; «¿Cómo está tu piel hoy?» que recomienda un tratamiento, tratamientos en filas con fotos redondas y la primera cita en línea de tiempo." },
  pausa: { nombre: "Pausa", idea: "Para yoga, pilates y estudios de movimiento. Una sans grande y limpia; el titular a la izquierda y la clase en una foto alta con quien la guía; una tarjeta de color para la primera clase, cada clase con su foto y «Encuentra tu clase»." },
  rocio: { nombre: "Rocío", idea: "Para estética, spa y faciales. Un solo color cálido en toda la página: el nombre en una serif fina sobre tres fotos escalonadas, con una gota que abre ondas finas; la promesa en una banda blanca con una palabra en cursiva y una tira de fotos como una revista." },
  refugio: { nombre: "Refugio", idea: "Para psicología. Arena y salvia, una grotesca enorme y el retrato dentro de un círculo que respira; temas que arman el primer mensaje, una pausa de treinta segundos y una voz sin prisa ni juicios." },
  brotes: { nombre: "Brotes", idea: "Para pediatría, guarderías y psicología infantil. Juguetona: colores primarios suaves, stickers que giran, fotos tipo polaroid y botones gorditos." },
  brasa: { nombre: "Brasa", idea: "Para hamburguesas, food trucks, pizzerías y cervecerías. Callejera: letra condensada gigante, negro, mostaza y rojo, fotos dentro del titular." },
  mantel: { nombre: "Mantel", idea: "Para restaurantes elegantes, vinotecas y hoteles boutique. Serif fina, verde profundo y dorado, portada a pantalla completa y menú enmarcado." },
  atelier: { nombre: "Atelier", idea: "Para dermatología, estética, salones de belleza, spas y uñas. Editorial de moda: Bodoni, fotos en óvalo y cursivas gigantes." },
  navaja: { nombre: "Navaja", idea: "Para barberías y estudios de tatuaje. Oscura y de oficio: blanco y negro con bronce, grano de película y lista de servicios tipo pizarra." },
  pulso: { nombre: "Pulso", idea: "Para gimnasios, crossfit, entrenadores y fisioterapia. Deportiva: letra que se estira, fondo oscuro, verde neón y cortes en diagonal." },
  toga: { nombre: "Toga", idea: "Para abogados, notarías, contadores y consultoras. Sobria y con autoridad: serif clásica, azul tinta y vino, como una revista jurídica." },
  taller: { nombre: "Taller", idea: "Para mecánica, construcción, carpintería, electricistas, plomeros y limpieza. Industrial: cuadrícula de plano, naranja de seguridad y un antes y después." },
  nitido: { nombre: "Nítida", idea: "Póster suizo: papel gris cálido, negro y bloques grandes del color de la marca, la inicial enorme y un índice numerado. Para arquitectos, inmobiliarias, ópticas y consultoras." },
  grafico: { nombre: "Color", idea: "Gradientes vivos que se mueven, tarjetas de vidrio, letra gruesa con el degradado adentro y fotos que se inclinan. Para marketing, eventos, tiendas y academias." },
  sereno: { nombre: "Sereno", idea: "Japandi: piedra, mucho blanco, letra finísima, texto vertical y todo entra despacio. Para spa, yoga, interiorismo y hoteles." },
  mosaico: { nombre: "Mosaico", idea: "Collage artesanal: papel kraft, fotos pegadas con cinta, bordes rasgados y notas a mano. Para pastelerías, floristerías, regalos y fotógrafos." },
  revista: { nombre: "Revista", idea: "Retro de los 70: sol de franjas, serif gruesa y suave, crema, naranja y mostaza, con grano. Para cafeterías, heladerías y panaderías." },
  noche: { nombre: "Noche", idea: "Vida nocturna: neón, luz que sigue al cursor, letra ancha que se enciende, líneas de pantalla. Para bares, discotecas, eventos y música." },
};
/** En qué orden se reparten solas. */
export const ORDEN_PLANTILLAS: PlantillaMuestra[] = ["sonrisa", "refugio", "rocio", "ocaso", "arcilla", "bruma", "pausa", "esmalte", "piedra", "brotes", "brasa", "mantel", "atelier", "navaja", "pulso", "toga", "taller", "nitido", "grafico", "sereno", "mosaico", "revista", "noche"];
/** Las que no llegan a 8 (docs/plantillas-nota.md, sistema/192): no se reparten solas ni se ofrecen; se rehacen o se retiran.
 *  Quien ya tiene una (por su enlace o porque la eligió Jay) la conserva. */
// Desde sistema/212 Unmake trabaja solo con wellness (psicología, odontología, estética y spa, yoga y pilates): las plantillas
// de otros rubros quedan retiradas. No se borran: quien ya tiene una la conserva y se pueden volver a usar.
// sistema/221: Pausa, Esmalte y Piedra se ocultan; queda una por rubro (y Ocaso como segunda de psicología).
export const PLANTILLAS_RETIRADAS: PlantillaMuestra[] = ["pausa", "esmalte", "piedra", "brotes", "brasa", "mantel", "atelier", "navaja", "pulso", "toga", "taller", "nitido", "grafico", "sereno", "mosaico", "revista", "noche"];
export const plantillaRetirada = (x: PlantillaMuestra) => PLANTILLAS_RETIRADAS.includes(x);
export const esPlantilla = (x: unknown): x is PlantillaMuestra => typeof x === "string" && x in PLANTILLAS_MUESTRA;

export interface ListaProspectos {
  actualizado: string;
  firma: string;
  /** El WhatsApp de Unmake (sistema/72): adonde escribe quien toca «Quiero esta web» en su muestra. */
  numero?: string;
  /** El enlace «Empieza tu web» (sistema/248): con su código, cualquier negocio arma su web sin que le manden una muestra.
   *  Nace apagado; Jay o Luna lo encienden y lo comparten donde quieran. Cambiar el código deja sin efecto el anterior. */
  empezar?: { codigo: string; activo: boolean };
  /** Autoservicio (sistema/255): si el negocio puede armar y pagar su web solo desde su muestra («Armarla yo»). Apagado,
   *  «La quiero» abre el WhatsApp de Unmake: primero se conversa y se cobra; el editor llega después. Nace apagado. */
  autoservicio?: boolean;
  /** Cuántos mensajes por semana se quiere mandar (sistema/89). Sin poner, 50. */
  meta?: number;
  prospectos: Record<string, Prospecto>;
}

/** Los rubros con los que se empezó: salud, legal y contable, belleza y bienestar. */
export const GRUPOS_RUBRO = [
  // Solo wellness (sistema/212).
  { id: "salud", nombre: "Psicología y odontología", busquedas: ["psicólogo", "odontólogo"] },
  { id: "belleza", nombre: "Estética, spa y movimiento", busquedas: ["spa", "centro de estética", "estudio de pilates", "yoga"] },
] as const;

/**
 * Los sectores con plantilla propia (sistema/146): lo que se elige al crear un negocio de prueba, de una lista cerrada.
 * Así nadie escribe «ropa» o «rropa» y su muestra sale con una plantilla pensada para su rubro.
 */
export const SECTORES = [
  // Primero los de wellness (sistema/212), cada uno con su plantilla. Los demás siguen para negocios de prueba y clientes que ya hay.
  { rubro: "psicóloga", nombre: "Psicología" },
  { rubro: "odontólogo", nombre: "Odontología" },
  { rubro: "spa facial", nombre: "Estética, spa y faciales" },
  { rubro: "estudio de pilates y yoga", nombre: "Yoga, pilates y movimiento" },
  { rubro: "barbería", nombre: "Barbería" },
  { rubro: "salón de belleza", nombre: "Salón de belleza" },
  { rubro: "dermatóloga", nombre: "Dermatología" },
  { rubro: "médico especialista", nombre: "Médico especialista" },
  { rubro: "pediatra", nombre: "Pediatría" },
  { rubro: "fisioterapia", nombre: "Fisioterapia" },
  { rubro: "gimnasio", nombre: "Gimnasio" },
  { rubro: "guardería", nombre: "Guardería" },
  { rubro: "restaurante", nombre: "Restaurante" },
  { rubro: "hamburguesas", nombre: "Comida rápida" },
  { rubro: "abogado", nombre: "Abogados" },
  { rubro: "taller mecánico", nombre: "Taller mecánico" },
  // Desde sistema/251: quien vende productos y quien da alojamiento.
  { rubro: "tienda", nombre: "Tienda" },
  { rubro: "hospedaje", nombre: "Hotel, hostal o cabañas" },
  // Desde sistema/254: cuatro rubros más.
  { rubro: "veterinaria", nombre: "Veterinaria" },
  { rubro: "inmobiliaria", nombre: "Inmobiliaria" },
  { rubro: "academia", nombre: "Cursos y academias" },
  { rubro: "técnico a domicilio", nombre: "Arreglos a domicilio" },
] as const;
export const esSector = (r: unknown): r is (typeof SECTORES)[number]["rubro"] => SECTORES.some((s) => s.rubro === r);

/** Centro aproximado de cada ciudad, para que Google busque cerca. */
export const CIUDADES: Record<string, { lat: number; lng: number }> = {
  Cuenca: { lat: -2.9001, lng: -79.0059 },
  Quito: { lat: -0.1807, lng: -78.4678 },
  Guayaquil: { lat: -2.1709, lng: -79.9224 },
  Loja: { lat: -3.9931, lng: -79.2042 },
  Azogues: { lat: -2.7397, lng: -78.8486 },
};

export const FIRMA_INICIAL = "Jay Jaramillo · Unmake";
