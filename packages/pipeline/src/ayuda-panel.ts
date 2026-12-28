// La ayuda del panel del cliente (sistema/244): lo que un negocio pregunta mientras cuida su web, con la respuesta en dos
// o tres pasos y el botón que lo lleva al lugar exacto. Funciona sin IA: se busca por palabras, en su propio navegador.
// Con IA (ayuda-ia.ts) responde también lo que no calza con ningún tema, usando solo lo que dice aquí.
// Este archivo no usa nada del servidor: lo importa el panel tal cual. Si cambia cómo funciona el panel, se cambia aquí.

/** Lo que tiene que traer su plan para que el tema le sirva. */
export type PideAyuda = "asistente" | "atencion" | "modulo";
/** A dónde lo lleva «Llévame ahí»: una vista de su panel y, en Editar, la parte que se abre. */
export interface DondeAyuda {
  vista: "inicio" | "editar" | "asistente" | "resenas" | "plan" | "pedir";
  /** En Editar: las secciones que sirven, en orden; «general» es el bloque de aviso, color y módulo. En «pedir»: lo que llega abierto. */
  abrir?: string[];
  /** Mientras arma su web con la guía, el paso que le toca. */
  paso?: string;
}
export interface TemaAyuda {
  id: string;
  /** Como lo diría él. */
  titulo: string;
  palabras: string[];
  /** La respuesta, en pasos cortos. */
  pasos: string[];
  ir?: DondeAyuda & { texto: string };
  pide?: PideAyuda;
  /** Esto no se hace desde el panel: se le ofrece escribirnos. */
  nosotros?: true;
  /** Solo mientras arma su web con la guía, o solo con la web ya en línea. */
  solo?: "guia" | "enlinea";
}

export const AYUDAS: TemaAyuda[] = [
  { id: "horario", titulo: "Cambiar mi horario", palabras: ["horario", "hora", "horas", "abierto", "abro", "cierro", "atiendo", "dias de atencion"],
    pasos: ["Entra a Editar.", "Toca «Ubicación y horario».", "Cambia los días y las horas y publica."], ir: { texto: "Ir a mi horario", vista: "editar", abrir: ["ubicacion"], paso: "horario" } },
  { id: "contacto", titulo: "Cambiar mi WhatsApp o mi dirección", palabras: ["whatsapp", "telefono", "numero", "celular", "direccion", "ubicacion", "mapa", "donde estoy", "me mude", "local"],
    pasos: ["Entra a Editar.", "Toca «Ubicación y horario».", "Cambia tu WhatsApp o tu dirección y publica."], ir: { texto: "Ir a mi contacto", vista: "editar", abrir: ["ubicacion"], paso: "contacto" } },
  { id: "servicios", titulo: "Cambiar mis servicios o precios", palabras: ["servicio", "servicios", "precio", "precios", "menu", "carta", "producto", "productos", "tarifa", "cuanto cobro", "plato", "tratamiento"],
    pasos: ["Entra a Editar.", "Toca «Servicios» (en un restaurante, «La carta»).", "Cambia el nombre, el detalle o el precio y publica."], ir: { texto: "Ir a mis servicios", vista: "editar", abrir: ["servicios", "carta"], paso: "servicios" } },
  { id: "fotos", titulo: "Cambiar mis fotos", palabras: ["foto", "fotos", "imagen", "imagenes", "galeria", "subir foto", "logo"],
    pasos: ["Entra a Editar.", "Toca «Fotos».", "Sube las tuyas: la primera es la de la portada. Publica."], ir: { texto: "Ir a mis fotos", vista: "editar", abrir: ["galeria"], paso: "fotos" } },
  { id: "nombre", titulo: "Cambiar el nombre o la frase de arriba", palabras: ["nombre", "titulo", "titular", "frase", "portada", "lema", "eslogan", "texto de arriba", "encabezado"],
    pasos: ["Entra a Editar.", "Toca «Portada».", "Cambia el nombre, el titular o la frase y publica."], ir: { texto: "Ir a mi portada", vista: "editar", abrir: ["portada"], paso: "nombre" } },
  { id: "aviso", titulo: "Poner un aviso (feriado, promoción)", palabras: ["aviso", "feriado", "promo", "promocion", "vacaciones", "cerrado por", "anuncio", "oferta", "descuento", "navidad"], solo: "enlinea",
    pasos: ["Entra a Editar.", "Toca «Aviso, color y módulo».", "Escribe el aviso y publica: sale arriba de tu web. Para quitarlo, bórralo."], ir: { texto: "Ir a mi aviso", vista: "editar", abrir: ["general"] } },
  { id: "color", titulo: "Cambiar el color de mi web", palabras: ["color", "colores", "tono", "paleta", "marca"],
    pasos: ["Entra a Editar.", "Toca «Aviso, color y módulo».", "Elige tu color y publica."], ir: { texto: "Ir a mi color", vista: "editar", abrir: ["general"], paso: "color" } },
  { id: "secciones", titulo: "Esconder o mostrar una parte de mi web", palabras: ["esconder", "ocultar", "quitar", "mostrar", "seccion", "secciones", "parte", "borrar una parte", "no quiero que salga"],
    pasos: ["Entra a Editar.", "En la lista, toca «Ocultar» junto a la parte que no quieres mostrar (o «Ver» para que vuelva).", "Publica. La portada y el cierre siempre se ven."], ir: { texto: "Ir a Editar", vista: "editar" } },
  { id: "orden", titulo: "Cambiar el orden o el diseño de mi web", palabras: ["orden", "ordenar", "mover", "subir una parte", "bajar una parte", "primero", "arriba", "abajo", "diseno", "plantilla", "otro diseno", "cambiar el diseno", "se vea distinta"],
    pasos: ["Entra a Editar y toca «Cambiar el orden»: sube o baja cada parte con las flechas.", "Para otro diseño, toca «Aviso, color y módulo»: si tu rubro tiene más de uno, eliges ahí.", "Publica. Tus textos y fotos se quedan."], ir: { texto: "Ir a Editar", vista: "editar" } },
  { id: "parte", titulo: "Agregar una parte propia a mi web", palabras: ["novedad", "novedades", "noticia", "agregar una parte", "parte nueva", "parte propia", "seccion nueva", "agregar seccion", "otro texto", "contar algo", "evento", "promocion con foto"],
    pasos: ["Entra a Editar y toca «Agregar una parte propia».", "Ponle título y texto; si quieres, una foto, un botón y hasta qué día se muestra.", "Publica. Después la mueves o la escondes como cualquier otra parte."], ir: { texto: "Ir a Editar", vista: "editar" } },
  { id: "equipo", titulo: "Que se pueda elegir con quién atenderse", palabras: ["con quien", "barbero", "barberos", "doctor", "doctora", "profesional", "profesionales", "estilista", "varios atienden", "somos varios", "agenda de cada uno", "elegir persona", "mi equipo atiende"], pide: "modulo",
    pasos: ["En Editar, abre tu parte de Turnos.", "En «Quiénes atienden» pon el nombre de cada persona.", "Enciende «contar» para que la agenda de cada uno se llene sola, y publica."], ir: { texto: "Ir a mis turnos", vista: "editar", abrir: ["turnos"] } },
  { id: "preguntas", titulo: "Poner preguntas frecuentes", palabras: ["preguntas frecuentes", "faq", "dudas", "preguntas y respuestas"],
    pasos: ["Entra a Editar.", "Toca «Preguntas».", "Escribe cada pregunta con su respuesta y publica. Google y la IA también las leen."], ir: { texto: "Ir a mis preguntas", vista: "editar", abrir: ["preguntas"] } },
  { id: "deshacer", titulo: "Me equivoqué: volver atrás", palabras: ["deshacer", "equivoque", "error", "volver atras", "recuperar", "borre", "dañe", "como estaba", "arrepenti"],
    pasos: ["Si todavía no publicas: toca «Deshacer» en Editar.", "Si ya publicaste: toca «Volver a como estaba», que aparece justo después de publicar.", "Nada se pierde: cada cambio se puede deshacer."], ir: { texto: "Ir a Editar", vista: "editar" } },
  { id: "nosale", titulo: "No veo mis cambios en mi web", palabras: ["no veo", "no aparece", "no cambia", "no se actualiza", "no sale", "sigue igual", "no se guardo"], solo: "enlinea",
    pasos: ["Los cambios salen cuando tocas «Publicar cambios».", "Si ya publicaste, recarga tu web. En algunos celulares tarda un minuto en verse."], ir: { texto: "Ir a Editar", vista: "editar" } },
  { id: "asistente", titulo: "Qué es el asistente y cómo le enseño", palabras: ["asistente", "chat", "bot", "responde solo", "respuestas", "ensenar", "preguntan"], pide: "asistente", solo: "enlinea",
    pasos: ["Responde en tu web lo que más te preguntan, a cualquier hora.", "Entra a Asistente, escribe la pregunta y tu respuesta, y guarda.", "Lo que no supo responder te aparece ahí mismo, para que se lo enseñes."], ir: { texto: "Ir a mi asistente", vista: "asistente" } },
  { id: "resenas", titulo: "Pedir reseñas en Google", palabras: ["resena", "resenas", "opiniones", "estrellas", "calificacion", "qr", "codigo qr"], pide: "atencion", solo: "enlinea",
    pasos: ["Entra a Reseñas: ahí está tu enlace y tu código QR.", "Mándalo a tus clientes contentos, o imprime el QR para tu mostrador."], ir: { texto: "Ir a Reseñas", vista: "resenas" } },
  { id: "modulo", titulo: "Turnos, mesas, clases, catálogo o cotizador", palabras: ["turno", "turnos", "reserva", "reservas", "cita", "citas", "agendar", "catalogo", "pedido", "pedidos", "cotizador", "cotizar", "cotizacion", "modulo", "reservar mesa", "mesa", "mesas", "clase", "clases", "cupo", "cupos"], pide: "modulo",
    pasos: ["Entra a Editar.", "Toca «Aviso, color y módulo» y enciende los que uses: una forma de reservar, y además catálogo o cotizador.", "Complétalo con tus horas, productos o preguntas y publica."], ir: { texto: "Ir a mi módulo", vista: "editar", abrir: ["general"] } },
  { id: "reservas", titulo: "Feriados, cancelaciones y lista de espera", palabras: ["vacaciones", "no atiendo", "dias que no atiendo", "dia libre", "dias cerrados", "cancelar reserva", "cancelaron", "cancelo su reserva", "no vino", "liberar", "lista de espera", "espera", "clase llena", "clase suelta", "un solo dia", "tamano de mesa", "mesas grandes", "mesa de dos"], pide: "modulo",
    pasos: ["En Editar, abre tu parte de turnos, mesas o clases.", "Ahí pones los días que no atiendes, una clase de un solo día o el tamaño de cada mesa.", "En Inicio ves lo reservado, quién canceló desde la web y quién espera un lugar: le avisas con un toque."], ir: { texto: "Ir a mis reservas", vista: "editar", abrir: ["turnos"] } },
  { id: "plan", titulo: "Cambiar de plan o ver qué trae cada uno", palabras: ["plan", "planes", "subir de plan", "bajar de plan", "presencia", "atencion", "negocio", "tienda", "que incluye", "cuanto cuesta"],
    pasos: ["Toca tu plan en el menú.", "Ves los cuatro, con lo que trae cada uno.", "Eliges y confirmas. El precio nuevo corre desde tu próxima mensualidad."], ir: { texto: "Ver los planes", vista: "plan", paso: "plan" } },
  { id: "pago", titulo: "Pagar mi mensualidad", palabras: ["pagar", "pago", "mensualidad", "transferencia", "comprobante", "cuenta", "deposito", "cuando pago", "fecha de pago"], solo: "enlinea",
    pasos: ["Cinco días antes de tu fecha, tu mensualidad aparece en Inicio con la cuenta.", "Transfiere y sube ahí mismo la foto del comprobante.", "La confirmamos en menos de un día."], ir: { texto: "Ir a Inicio", vista: "inicio" } },
  { id: "atraso", titulo: "Qué pasa si me atraso en el pago", palabras: ["atraso", "atrasado", "no pague", "no pago", "dejo de pagar", "no puedo pagar", "debo", "deuda", "volvemos pronto", "suspendida", "se cayo mi web"], solo: "enlinea",
    pasos: ["Del día 1 al 15, solo te lo recordamos.", "Del 16 al 30 se pausan los cambios y el asistente; tu web sigue en línea.", "Desde el día 31 tu web muestra «Volvemos pronto». Al pagar, todo vuelve en un día como máximo."], ir: { texto: "Ir a Inicio", vista: "inicio" } },
  { id: "visitas", titulo: "Cuánta gente vio mi web", palabras: ["visitas", "cuanta gente", "estadisticas", "numeros", "informe", "analitica", "cuantos", "de donde llegan", "resultados"], solo: "enlinea",
    pasos: ["En Inicio ves las visitas del mes y cuántos te escribieron o llamaron desde tu web.", "Con el plan Atención ves también de dónde llegaron: Google, Instagram, un enlace."], ir: { texto: "Ir a Inicio", vista: "inicio" } },
  { id: "google", titulo: "Que me encuentren en Google", palabras: ["google", "buscador", "aparecer", "seo", "posicion", "maps", "cerca de mi", "chatgpt", "ia me recomiende", "encontrar"], solo: "enlinea",
    pasos: ["Tu web ya sale ordenada para Google y para la IA: no tienes que hacer nada técnico.", "Lo que más ayuda: pon la dirección de tu web en tu perfil de Google Maps y pide reseñas.", "Nadie puede prometer el primer lugar; sí hacer todo lo que Google pide."], ir: { texto: "Ir a Inicio", vista: "inicio" } },
  { id: "enlace", titulo: "Guardar mi panel en el celular", palabras: ["guardar", "pantalla de inicio", "acceso directo", "app", "enlace", "link", "perdi el enlace", "entrar", "como entro", "contrasena", "clave"],
    pasos: ["Abre este mismo enlace en tu celular.", "En iPhone: Compartir → «Agregar a inicio». En Android: menú ⋮ → «Agregar a pantalla principal».", "Este enlace es tu llave: no tiene contraseña, así que no lo compartas."] },
  { id: "publicar", titulo: "Publicar mi web", palabras: ["publicar", "salir en linea", "en vivo", "cuando sale", "lanzar", "activar", "primer mes"], solo: "guia",
    pasos: ["Termina los pasos de tu guía.", "En el último eliges tu plan, transfieres tu primer mes y subes el comprobante.", "Tu web sale en línea cuando confirmamos el pago: menos de un día."], ir: { texto: "Ir a publicar", vista: "plan", paso: "plan" } },
  { id: "dominio", titulo: "Tener mi propio dominio (.com)", palabras: ["dominio", "punto com", ".com", "direccion propia", "www", "mi propia direccion"],
    pasos: ["Tu web vive en una dirección de unmake.studio con tu nombre.", "Un dominio propio va aparte: lo pides en «Lo hacemos por ti», con su precio a la vista.", "Lo registramos a tu nombre y lo conectamos."], ir: { texto: "Pedir mi dominio", vista: "pedir", abrir: ["dominio"] } },
  { id: "hagan", titulo: "Prefiero que lo hagan ustedes", palabras: ["haganlo", "hagan ustedes", "no tengo tiempo", "me ayudan", "lo hacen por mi", "que me lo hagan", "fotografo", "sesion de fotos", "video", "logo nuevo", "contratar", "cargar mi menu", "cargar mis productos"],
    pasos: ["Entra a «Lo hacemos por ti»: está cada cosa con su precio.", "Toca «Pedirlo» y cuéntanos qué necesitas.", "Te escribimos con la propuesta. No pagas nada hasta aceptarla."], ir: { texto: "Ver lo que hacemos por ti", vista: "pedir" } },
  { id: "dejar", titulo: "Dejar el servicio", palabras: ["cancelar", "dar de baja", "dejar", "ya no quiero", "terminar", "cerrar mi web", "eliminar mi web"], nosotros: true,
    pasos: ["Es mes a mes, sin permanencia.", "Escríbenos y te entregamos tus textos, fotos y datos."] },
];

const normal = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9ñ. ]/g, " ").replace(/\s+/g, " ").trim();
const VACIAS = new Set("a al como con de del el en es la las lo los me mi mis o para por que se su sus te tu tus un una y yo quiero puedo hago hacer cambiar cambio poner pongo".split(" "));
const raiz = (w: string) => (w.length > 4 ? w.replace(/(es|s)$/, "") : w);

/** Los temas que sirven según dónde está: armando su web con la guía, o con la web en línea. */
export const temasDe = (guia: boolean) => AYUDAS.filter((t) => !t.solo || t.solo === (guia ? "guia" : "enlinea"));

/**
 * Los temas que más tienen que ver con lo que escribió, del mejor al peor, con su puntaje. Una frase entera de `palabras`
 * pesa más que una palabra suelta del título. Sin nada que calce, devuelve una lista vacía.
 */
export function buscarAyuda(pregunta: string, guia = false): { tema: TemaAyuda; puntos: number }[] {
  const q = normal(pregunta);
  if (q.length < 2) return [];
  const sueltas = new Set(q.split(" ").filter((w) => w.length > 2 && !VACIAS.has(w)).map(raiz));
  return temasDe(guia).map((tema) => {
    let puntos = 0;
    for (const p of tema.palabras) {
      const n = normal(p);
      if (n.includes(" ") ? q.includes(n) : sueltas.has(raiz(n))) puntos += n.includes(" ") ? 3 : 2;
    }
    for (const w of normal(tema.titulo).split(" ")) if (w.length > 3 && !VACIAS.has(w) && sueltas.has(raiz(w))) puntos += 1;
    return { tema, puntos };
  }).filter((x) => x.puntos > 0).sort((a, b) => b.puntos - a.puntos);
}

/** Con cuántos puntos se da un tema por bueno sin preguntar más. */
export const AYUDA_SEGURA = 2;

/** Toda la ayuda, en texto, para que la IA responda solo con ella. */
export const guiaAyuda = (guia = false) => temasDe(guia).map((t) => `## ${t.titulo} [${t.id}]${t.pide ? ` (viene con: ${t.pide})` : ""}${t.nosotros ? " (no se hace desde el panel: se nos escribe)" : ""}\n${t.pasos.join(" ")}`).join("\n\n");
