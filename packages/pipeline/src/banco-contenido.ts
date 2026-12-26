// El contenido del cliente (sistema/228, versión 2 · pilar 2): su banco de piezas para publicar.
// Sale de su estrategia (sus temas, sus tres mensajes, su promesa) y de lo que ya se sabe de su negocio
// (sus servicios, sus reseñas reales). Cada pieza es texto con una forma; la imagen se dibuja en el panel
// con sus colores y su letra. Con IA las piezas de cada tema se escriben a su medida; sin IA salen las de su rubro.
// Unmake no publica por él: le deja qué publicar, y él marca lo que ya subió.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { carpeta } from "./almacen.ts";
import { datosParaIA, estrategiaCompleta, grupoDeRubro, leerEstrategia, textoEstrategia, type Estrategia } from "./estrategia.ts";
import { claveAnthropic, pedirEstructura } from "./ia.ts";
import { leerMiWeb, type QuienMiWeb } from "./miweb.ts";
import type { ContenidoMuestra } from "./prospectos/muestra.ts";
import { acentoDe, colorValido, contraste } from "./prospectos/paleta.ts";

/** La forma de la pieza: decide cómo se dibuja. */
export type FormaPieza = "frase" | "titular" | "lista" | "pregunta" | "resena" | "invitacion";
export const FORMATOS_PIEZA: FormaPieza[] = ["frase", "titular", "lista", "pregunta", "resena", "invitacion"];
export const NOMBRE_FORMATO: Record<FormaPieza, string> = { frase: "Frase", titular: "Portada", lista: "Lista", pregunta: "Pregunta", resena: "Reseña", invitacion: "Invitación" };

export interface PiezaContenido {
  id: string;
  /** De qué tema de su estrategia sale, o «Tus mensajes», «Lo que dicen de ti», «Lo que haces», «Invitación». */
  tema: string;
  formato: FormaPieza;
  /** Lo grande de la imagen. */
  titular: string;
  /** Lo que va debajo: los puntos de una lista, la respuesta de una pregunta, quién firma una reseña. */
  lineas: string[];
  /** El texto que acompaña la publicación. */
  texto: string;
  /** Una línea para el dueño: con qué foto va o qué tiene que completar. No sale en la imagen. */
  guia: string;
  /** Qué colores usa: 0 papel, 1 su color, 2 su acento. */
  piel: 0 | 1 | 2;
  /** Una foto real del negocio (sistema/230): `/w/<id>/img/mw-….jpg`. Las portadas la llevan arriba, enmarcada. */
  foto?: string;
  /** El día en que el cliente la marcó como publicada. */
  publicada?: string;
}

export interface BancoContenido {
  piezas: PiezaContenido[];
  /** Su material (sistema/230): las fotos reales del negocio que subieron él, Jay o Luna para su contenido. */
  fotos: string[];
  /** Si el cliente lo ve en su panel. Lo deciden Jay o Luna. */
  visible: boolean;
  /** «ia»: las piezas de sus temas están escritas a su medida. «base»: son las de su rubro. */
  origen: "ia" | "base";
  version: number;
  /** Con qué versión de su estrategia se armó. */
  estrategia: number;
  creada: string;
  actualizada: string;
  por: QuienMiWeb | "sistema";
}

export const REL_CONTENIDO = "miweb/contenido.json";
/** Con menos piezas no se le muestra: un banco tiene que alcanzar para un mes. */
export const MINIMO_PIEZAS = 8;
const archivo = (id: string) => join(carpeta(), id, "miweb", "contenido.json");
/** Una foto real es una que alguien subió (mw-…): las de banco de imágenes de la muestra no cuentan. */
export const FOTO_REAL = /^\/w\/[a-z0-9_-]+\/img\/mw-[a-f0-9]{16}\.(webp|jpe?g|png)$/;
export const MAX_FOTOS_CONTENIDO = 30;

// ── Limpieza y topes: cada forma tiene un largo que cabe en la imagen ──────────────────────────────────
const txt = (x: unknown, max: number) => (typeof x === "string" ? x.replace(/\s+/g, " ").trim().slice(0, max) : "");
const sinComillas = (s: string) => s.replace(/^[«"“]+|[»"”]+$/g, "").trim();
const TOPE_TITULAR: Record<FormaPieza, number> = { frase: 110, titular: 90, lista: 60, pregunta: 80, resena: 220, invitacion: 60 };
const TOPE_LINEAS: Record<FormaPieza, [number, number]> = { frase: [0, 0], titular: [1, 90], lista: [5, 64], pregunta: [1, 110], resena: [1, 40], invitacion: [1, 70] };

function limpiarPieza(x: Record<string, unknown>, i: number): PiezaContenido | undefined {
  const formato = FORMATOS_PIEZA.includes(x.formato as FormaPieza) ? (x.formato as FormaPieza) : "frase";
  const titular = sinComillas(txt(x.titular, TOPE_TITULAR[formato]));
  if (!titular) return;
  const [n, largo] = TOPE_LINEAS[formato];
  const lineas = (Array.isArray(x.lineas) ? x.lineas : []).map((l) => txt(l, largo)).filter(Boolean).slice(0, n);
  if (formato === "lista" && lineas.length < 2) return;
  const piel = x.piel === 1 || x.piel === 2 ? x.piel : 0;
  const publicada = txt(x.publicada, 40);
  const foto = typeof x.foto === "string" && FOTO_REAL.test(x.foto) ? x.foto : "";
  return { id: /^[a-z0-9-]{1,24}$/.test(String(x.id ?? "")) ? String(x.id) : `p${i + 1}`, tema: txt(x.tema, 60) || "Tu negocio", formato, titular, lineas, texto: typeof x.texto === "string" ? x.texto.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, 900) : "", guia: txt(x.guia, 200), piel, ...(foto ? { foto } : {}), ...(publicada ? { publicada } : {}) };
}

function limpiar(x: Partial<BancoContenido> & Record<string, unknown>): BancoContenido {
  const ahora = new Date().toISOString();
  const vistos = new Set<string>();
  const piezas = (Array.isArray(x.piezas) ? x.piezas : [])
    .map((p, i) => (p && typeof p === "object" ? limpiarPieza(p as unknown as Record<string, unknown>, i) : undefined))
    .filter((p): p is PiezaContenido => !!p && !vistos.has(p.id) && !!vistos.add(p.id))
    .slice(0, 60);
  return {
    piezas,
    fotos: [...new Set((Array.isArray(x.fotos) ? x.fotos : []).filter((f): f is string => typeof f === "string" && FOTO_REAL.test(f)))].slice(0, MAX_FOTOS_CONTENIDO),
    visible: x.visible === true,
    origen: x.origen === "ia" ? "ia" : "base",
    version: Number.isFinite(x.version) ? Number(x.version) : 1,
    estrategia: Number.isFinite(x.estrategia) ? Number(x.estrategia) : 0,
    creada: txt(x.creada, 40) || ahora, actualizada: txt(x.actualizada, 40) || ahora,
    por: (["cliente", "jay", "luna", "sistema"] as const).includes(x.por as "jay") ? (x.por as BancoContenido["por"]) : "sistema",
  };
}

export function leerContenido(id: string): BancoContenido | undefined {
  try { return existsSync(archivo(id)) ? limpiar(JSON.parse(readFileSync(archivo(id), "utf8"))) : undefined; } catch { return; }
}
function guardar(id: string, b: BancoContenido) {
  mkdirSync(join(carpeta(), id, "miweb"), { recursive: true });
  b.actualizada = new Date().toISOString();
  const tmp = `${archivo(id)}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(b));
  renameSync(tmp, archivo(id));
  return b;
}

/** Se le puede mostrar al cliente si alcanza para un mes. */
export const contenidoCompleto = (b: BancoContenido | undefined) => !!b && b.piezas.length >= MINIMO_PIEZAS;
/** Los temas del banco, en el orden en que aparecen, con cuántas piezas tiene cada uno. */
export function temasDeContenido(b: BancoContenido): { tema: string; n: number }[] {
  const m = new Map<string, number>();
  for (const p of b.piezas) m.set(p.tema, (m.get(p.tema) ?? 0) + 1);
  return [...m].map(([tema, n]) => ({ tema, n }));
}

// ── Las piezas de cada rubro: lo que casi siempre es cierto, escrito para publicarse tal cual ──────────
type Semilla = Pick<PiezaContenido, "formato" | "titular" | "lineas" | "texto" | "guia">;
const s = (formato: FormaPieza, titular: string, lineas: string[], texto: string, guia = ""): Semilla => ({ formato, titular, lineas, texto, guia });
const FOTO_LUGAR = "Publícala con dos o tres fotos reales del lugar y de quien atiende.";
const CASO_REAL = "Publícala junto a un caso real, con permiso de la persona.";

const SEMILLAS: Record<ReturnType<typeof grupoDeRubro>, Record<string, Semilla[]>> = {
  psicologia: {
    "Qué pasa en una sesión": [
      s("frase", "Una sesión no es un examen. Es una conversación con tiempo.", [], "Nadie te va a calificar ni a apurar. Vienes a hablar de lo que te pasa, a tu ritmo."),
      s("lista", "La primera sesión, sin misterio", ["Hablamos de lo que te trae, a tu ritmo.", "No hay respuestas correctas.", "Puedes no contar algo si no quieres.", "Al final sabes cómo seguiríamos."], "La primera sesión es para conocernos. No tienes que traer nada preparado ni saber explicar bien lo que te pasa.\n\nSi llevas tiempo pensándolo, escribir toma un minuto."),
      s("pregunta", "¿Y si no sé por dónde empezar?", ["Casi nadie sabe. Empezamos por ahí."], "No hace falta llegar con todo claro. Ordenarlo es parte del trabajo, y lo hacemos juntos."),
    ],
    "Señales": [
      s("pregunta", "¿Es para tanto?", ["Si te lo estás preguntando, vale la pena hablarlo."], "No hay un mínimo de malestar para pedir ayuda. Si algo te da vueltas hace tiempo, ese ya es motivo."),
      s("lista", "Señales de que no es solo cansancio", ["Duermes, pero no descansas.", "Lo que te gustaba ya no te mueve.", "Todo te irrita más de lo normal.", "Llevas semanas así, no días."], "Ninguna de estas señales es un diagnóstico. Son motivos válidos para hablar con alguien.\n\nSi te reconoces en más de una, escríbenos."),
      s("frase", "No hace falta tocar fondo para pedir ayuda.", [], "Se puede ir a terapia cuando algo empieza a pesar, no solo cuando ya no se puede más."),
    ],
    "Herramientas pequeñas": [
      s("lista", "Cuando la cabeza no para", ["Escribe lo que te preocupa.", "Marca lo que depende de ti.", "Elige un solo paso para mañana."], "Sacarlo de la cabeza al papel lo hace más chico. Y de toda la lista, casi siempre hay una sola cosa que se puede hacer mañana."),
      s("lista", "Dos minutos para una noche difícil", ["Inhala contando hasta 4.", "Sostén contando hasta 4.", "Suelta contando hasta 6.", "Repite cinco veces."], "No resuelve lo de fondo, pero baja el volumen un rato. Guárdala para cuando la necesites."),
      s("frase", "Ponerle nombre a lo que sientes ya es empezar a ordenarlo.", [], "«Estoy mal» pesa más que «estoy cansado y preocupado por el trabajo». Nombrar con detalle ayuda a ver qué hacer."),
    ],
    "Detrás del consultorio": [
      s("titular", "Por qué elegí este trabajo.", [], "Cuenta aquí, con tus palabras, qué te llevó a acompañar a otras personas.", "Publícala con una foto tuya real y completa el texto."),
      s("frase", "Lo que dices aquí, se queda aquí.", [], "La confidencialidad no es un detalle: es la base de este trabajo. Nada de lo que cuentas sale del consultorio."),
      s("titular", "Antes de escribirme, conóceme.", [], "Cuenta aquí, en tres líneas, quién eres y por qué haces este trabajo.", "Publícala con una foto tuya real y completa el texto con tu historia."),
    ],
  },
  odontologia: {
    "Antes y después": [
      s("pregunta", "¿Cuánto dura un tratamiento?", ["Depende del caso. Te lo decimos antes de empezar."], "Cada boca es distinta. En la primera visita revisamos y sales sabiendo cuántas citas son y cuánto cuesta."),
      s("titular", "Una sonrisa no cambia en un día. Cambia en visitas.", [], "Cuenta aquí el caso: cuántas visitas fueron, qué se hizo y cómo se siente hoy la persona.", CASO_REAL),
      s("frase", "Cada caso que mostramos es real y tiene permiso de su dueño.", [], "Nada de fotos de banco ni de sonrisas retocadas. Lo que ves aquí pasó en este consultorio."),
    ],
    "Sin miedo": [
      s("frase", "Aquí el ritmo lo pones tú.", [], "No hace falta aguantar: si algo molesta, avisas y paramos las veces que haga falta."),
      s("lista", "Qué se siente en una limpieza", ["Agua fría y vibración.", "Algo de presión en las encías.", "Entre 30 y 40 minutos.", "Si algo molesta, levantas la mano y paramos."], "Lo desconocido asusta más que el tratamiento. Por eso te contamos antes qué vas a sentir."),
      s("pregunta", "¿Hace años que no vas al dentista?", ["No pasa nada. Empezamos por revisar, sin retos."], "Le pasa a mucha gente. La primera visita es solo para ver cómo estás y explicarte qué opciones tienes."),
    ],
    "Cuidado en casa": [
      s("lista", "El cepillado, bien hecho", ["Dos minutos, dos veces al día.", "Cepillo suave, sin apretar.", "Movimientos cortos, hacia la encía.", "La lengua también.", "Hilo dental una vez al día."], "Lo que haces en casa pesa más que cualquier tratamiento. Guárdala y revisa cuál te falta."),
      s("pregunta", "¿Cada cuánto se cambia el cepillo?", ["Cada tres meses, o antes si las cerdas se abren."], "Un cepillo gastado limpia menos y lastima más. Pon un recordatorio en el celular."),
      s("frase", "El error más común al cepillarse: apretar de más.", [], "Apretar no limpia mejor: desgasta el esmalte y lastima la encía. Cepillo suave y mano liviana."),
    ],
    "El consultorio": [
      s("titular", "Así cuidamos cada instrumento.", [], "Cuenta aquí, paso a paso, cómo se limpia y esteriliza lo que se usa con cada paciente.", "Publícala con fotos o un video corto de ese proceso."),
      s("titular", "Conoce el lugar antes de venir.", [], "Así es por dentro y estas son las personas que te van a atender.", FOTO_LUGAR),
      s("lista", "Tu primera visita", ["Conversamos sobre lo que te preocupa.", "Revisamos con calma.", "Te explicamos qué encontramos.", "Decides con el precio a la vista."], "Sin sorpresas: antes de empezar cualquier tratamiento sabes qué es, cuánto dura y cuánto cuesta."),
    ],
  },
  estetica: {
    "El ritual": [
      s("pregunta", "¿Cada cuánto conviene un facial?", ["Depende de tu piel. Te lo decimos al verla."], "No hay una regla igual para todas. En tu primera visita miramos tu piel y te decimos qué ritmo le sirve."),
      s("lista", "Un facial, paso a paso", ["Limpieza profunda.", "Exfoliación suave.", "Extracción, solo si hace falta.", "Mascarilla según tu piel.", "Hidratación y protector."], "Una hora, cinco pasos. Cada uno se adapta a lo que tu piel necesita ese día."),
      s("frase", "Una hora sin celular también es parte del tratamiento.", [], "Venir no es solo por la piel. Es una hora en la que nadie te pide nada."),
    ],
    "Resultados reales": [
      s("lista", "Lo que sí puedes esperar", ["Que te digamos qué necesita tu piel.", "Un plan claro, sin compras de más.", "Cambios que llegan con constancia."], "Preferimos decirte la verdad antes de empezar: qué se puede lograr y en cuánto tiempo."),
      s("frase", "La piel cambia con constancia, no con milagros.", [], "No prometemos resultados en un día. Te decimos qué esperar y en cuánto tiempo."),
      s("titular", "Sin filtros: así se ve de verdad.", [], "Cuenta aquí el caso: qué tratamiento fue, cuántas sesiones y qué cambió.", CASO_REAL),
    ],
    "Cuidado en casa": [
      s("lista", "Tu rutina de noche, en orden", ["Desmaquillar.", "Limpiar.", "Tratamiento.", "Hidratar."], "El orden importa: cada paso prepara la piel para el siguiente. Si solo vas a hacer uno, que sea limpiar."),
      s("pregunta", "¿Protector solar también en días nublados?", ["Sí. Todos los días, todo el año."], "Las nubes no detienen la radiación. Es el paso que más cuida tu piel a largo plazo."),
      s("frase", "Menos productos, mejor usados.", [], "Una rutina corta que sí haces todos los días le gana a una larga que abandonas en una semana."),
    ],
    "El lugar": [
      s("frase", "Aquí se viene a bajar el ritmo.", [], "Sin apuro y sin ruido. La idea es que salgas más tranquila de lo que llegaste."),
      s("titular", "Conoce el lugar antes de venir.", [], "Así es por dentro y estas son las personas que te van a atender.", FOTO_LUGAR),
      s("lista", "Tu primera visita", ["Nos cuentas qué buscas.", "Miramos tu piel.", "Te recomendamos solo lo necesario.", "Sales con un plan claro."], "No hace falta saber qué pedir. Para eso es la primera visita."),
    ],
  },
  movimiento: {
    "Primera clase": [
      s("frase", "La primera clase es para conocerte, no para exigirte.", [], "Vemos cómo te mueves, qué te cuesta y qué te gusta. Desde ahí armamos lo demás."),
      s("lista", "Tu primera clase", ["Ropa cómoda.", "Una botella de agua.", "Llega diez minutos antes.", "Cuéntanos si algo te duele."], "Eso es todo lo que necesitas. Lo demás lo ponemos nosotros."),
      s("pregunta", "¿Hay que estar en forma para empezar?", ["No. Se empieza desde donde estás."], "La primera clase es para conocerte, no para exigirte. Cada ejercicio tiene una versión para ti."),
    ],
    "Un movimiento": [
      s("pregunta", "¿Muchas horas en la silla?", ["Párate cada hora y estira dos minutos."], "No reemplaza una clase, pero tu espalda lo nota. Pon una alarma si hace falta."),
      s("lista", "Dos minutos para soltar la espalda", ["De pie, pies al ancho de la cadera.", "Baja rodando, vértebra por vértebra.", "Deja colgar brazos y cabeza.", "Tres respiraciones largas.", "Sube despacio."], "Para después de muchas horas de silla. Si algo duele, no lo fuerces."),
      s("frase", "Moverse cinco minutos también cuenta.", [], "No hace falta una hora ni ropa especial. Lo que suma es volver a hacerlo mañana."),
    ],
    "Historias": [
      s("titular", "Su primera clase fue hace un año.", [], "Cuenta aquí qué cambió para esa persona en un año de venir.", "Publícala con una foto suya en clase, con su permiso."),
      s("titular", "Empezó sin saber si podía. Hoy no falta.", [], "Cuenta aquí la historia real de alguien que viene: cómo llegó y qué cambió.", "Publícala con una foto de esa persona en clase, con su permiso."),
      s("frase", "El progreso se nota al subir las gradas, no en el espejo.", [], "Dormir mejor, cargar las compras sin dolor, agacharse sin pensarlo. Eso es avanzar."),
    ],
    "El estudio": [
      s("lista", "Antes de elegir horario", ["Cuéntanos qué buscas.", "Prueba una clase.", "Elige el grupo que te acomode."], "No tienes que decidir todo el primer día. Prueba, y después eliges."),
      s("titular", "Conoce el estudio antes de venir.", [], "Así es por dentro y estas son las personas que enseñan.", FOTO_LUGAR),
      s("pregunta", "¿Qué nivel me toca?", ["Te lo decimos en tu primera clase, sin apuro."], "No tienes que saberlo antes de venir. Vemos cómo te mueves y te ubicamos en el grupo que te conviene."),
    ],
  },
  otro: {
    "Trabajo real": [
      s("titular", "Antes y después de un trabajo.", [], "Cuenta aquí cómo estaba, qué se hizo y cómo quedó.", "Publícala con las dos fotos reales, una al lado de la otra."),
      s("titular", "Un trabajo de esta semana.", [], "Cuenta aquí qué pidió el cliente, qué se hizo y cuánto demoró.", "Publícala con fotos reales del trabajo, antes y después."),
      s("frase", "El trabajo bien hecho se nota cuando nadie tiene que volver a llamar.", [], "Preferimos demorarnos un día más que tener que volver."),
    ],
    "Preguntas de siempre": [
      s("pregunta", "¿Atienden hoy?", ["Escríbenos y te decimos cuándo podemos."], "Respondemos el mismo día. Si es urgente, dilo en el primer mensaje."),
      s("pregunta", "¿Cuánto demora?", ["Te lo decimos antes de empezar, con fecha."], "Depende de cada caso, y por eso primero preguntamos. Lo que no cambia: sabes la fecha antes de decidir."),
      s("pregunta", "¿Cuánto cuesta?", ["Precio claro desde el primer mensaje."], "Escríbenos qué necesitas y te respondemos con el precio. Sin visitas obligadas ni letra chica."),
    ],
    "Consejos": [
      s("lista", "Tres señales de un buen servicio", ["Te explican antes de cobrar.", "Te dan una fecha.", "Responden cuando escribes."], "Sirve para elegirnos a nosotros o a cualquiera. Si falta alguna, pregunta antes de pagar."),
      s("lista", "Antes de escribirnos, ten a mano", ["Qué necesitas resolver.", "Para cuándo lo necesitas.", "Una foto, si ayuda a entender."], "Con eso te respondemos más rápido y con un precio más exacto."),
      s("frase", "Preguntar no cuesta. Arreglar lo mal hecho, sí.", [], "Si tienes dudas, escríbenos antes de decidir. Responder es gratis."),
    ],
    "Quiénes somos": [
      s("titular", "Así empieza un día aquí.", [], "Cuenta aquí cómo es un día de trabajo: quién abre, qué se prepara, qué se revisa.", "Publícala con una foto real del equipo trabajando."),
      s("titular", "Las personas detrás del trabajo.", [], "Cuenta aquí quiénes son y hace cuánto hacen esto.", FOTO_LUGAR),
      s("frase", "Hablas con quien hace el trabajo.", [], "Sin intermediarios: quien te responde es quien lo va a resolver."),
    ],
  },
};

/** Lo que se sabe del negocio para armar su banco: sale de su web Unmake. */
export type DatosContenido = Pick<ContenidoMuestra, "nombre" | "rubro" | "servicios"> & Partial<Pick<ContenidoMuestra, "opiniones" | "modulos" | "ciudad" | "bajada" | "estrellas" | "resenas">>;

const recortar = (t: string, max: number) => { const l = t.replace(/\s+/g, " ").trim(); if (l.length <= max) return l; const c = l.slice(0, max - 1); return `${c.slice(0, Math.max(c.lastIndexOf(" "), max - 30)).replace(/[,;:.\s]+$/, "")}…`; };

/** Las piezas que salen de sus datos reales y de su estrategia: valen igual con IA o sin ella. */
function piezasPropias(e: Estrategia, d: DatosContenido): Omit<PiezaContenido, "id" | "piel">[] {
  const conTurnos = !!d.modulos?.turnos;
  const servicios = d.servicios.map((x) => x.trim()).filter(Boolean).slice(0, 5);
  return [
    ...e.mensajes.map((m) => ({ tema: "Tus mensajes", formato: "frase" as const, titular: m, lineas: [], texto: e.promesa, guia: "Es uno de tus tres mensajes: vale repetirlo cada tanto." })),
    ...(servicios.length >= 2 ? [{ tema: "Lo que haces", formato: "lista" as const, titular: "Lo que hacemos", lineas: servicios.map((x) => recortar(x, 60)), texto: `${e.promesa}\n\n${conTurnos ? "Pide tu turno desde nuestra web." : "Escríbenos y te contamos."}`, guia: "Fíjala arriba en tu perfil: es lo primero que busca alguien nuevo." }] : []),
    ...(d.opiniones ?? []).filter((o) => o.texto.trim().length > 30).slice(0, 2).map((o) => ({ tema: "Lo que dicen de ti", formato: "resena" as const, titular: recortar(o.texto, 200), lineas: [o.autor.trim() || "Reseña en Google"], texto: "Gracias por contarlo. Estas palabras son de una reseña real en Google.", guia: "Es una reseña real de tu ficha de Google." })),
    { tema: "Invitación", formato: "invitacion" as const, titular: conTurnos ? "Tu turno, desde el celular" : "¿Tienes una duda? Escríbenos", lineas: [conTurnos ? "Eliges día y hora, sin llamar." : "Te respondemos el mismo día."], texto: `${e.promesa}\n\n${conTurnos ? "El enlace para pedir tu turno está en nuestro perfil." : "El enlace para escribirnos está en nuestro perfil."}`, guia: "Úsala cuando lleves varias publicaciones sin invitar a nadie." },
  ];
}

/** Las piezas de sus temas sin IA: las de su rubro para ese tema. */
function piezasDeTemasBase(e: Estrategia): Omit<PiezaContenido, "id" | "piel">[] {
  const semillas = SEMILLAS[grupoDeRubro(e.rubro)];
  // Un tema de su rubro trae sus tres piezas; uno escrito a mano trae la portada que propone su estrategia.
  return e.temas.flatMap((t) => semillas[t.nombre]?.length
    ? semillas[t.nombre]!.map((x) => ({ ...x, tema: t.nombre }))
    : [{ tema: t.nombre, formato: "titular" as const, titular: sinComillas(t.ejemplo) || t.nombre, lineas: [], texto: t.idea, guia: "Es la idea que propone tu estrategia para este tema: desarróllala en el texto con tus palabras." }]);
}

/** Arma el banco a partir de las piezas: les pone número y reparte los colores para que no salgan tres iguales seguidas. */
function armar(piezas: Omit<PiezaContenido, "id" | "piel">[], version: number): PiezaContenido[] {
  const PIEL: Record<FormaPieza, (0 | 1 | 2)[]> = { frase: [1, 2, 0], titular: [0, 1], lista: [0, 1], pregunta: [2, 0, 1], resena: [0, 1], invitacion: [2] };
  const cuenta: Partial<Record<FormaPieza, number>> = {};
  return piezas.map((p, i) => {
    const n = cuenta[p.formato] ?? 0; cuenta[p.formato] = n + 1;
    return limpiarPieza({ ...p, id: `v${version}-${String(i + 1).padStart(2, "0")}`, piel: PIEL[p.formato][n % PIEL[p.formato].length] }, i);
  }).filter((p): p is PiezaContenido => !!p);
}

/** El banco base: no usa IA, siempre sale, al instante. */
export function bancoBase(e: Estrategia, d: DatosContenido, por: BancoContenido["por"] = "sistema", version = 1): BancoContenido {
  const ahora = new Date().toISOString();
  return { piezas: armar([...piezasDeTemasBase(e), ...piezasPropias(e, d)], version), fotos: [], visible: false, origen: "base", version, estrategia: e.version, creada: ahora, actualizada: ahora, por };
}

// ── Con IA: las piezas de cada tema, escritas para ESE negocio ─────────────────────────────────────────
const SISTEMA = `Eres la redactora de contenido de una agencia creativa. Recibes la estrategia de un negocio pequeño y sus datos.
Escribes las piezas que ese negocio va a publicar en Instagram: tres por cada tema de su estrategia.
Cada pieza es una imagen con texto (la dibuja el sistema con los colores del negocio) y el texto que la acompaña.
Formas posibles:
- frase: una sola idea, corta y con fuerza. Sin líneas.
- titular: la portada de una publicación; lo que promete se cumple en el texto que acompaña. Una línea opcional de bajada.
- lista: un título y de 3 a 5 puntos cortos (menos de 60 letras cada uno).
- pregunta: una pregunta que su cliente se hace y, en una línea, la respuesta.
Reglas:
- Usa cada tema con su nombre exacto. Varía las formas dentro de cada tema.
- Español simple, de «tú», en la voz que pide la estrategia. Frases cortas. Nada de «soluciones», «excelencia», «potenciar», «descubre».
- El titular va sin comillas, sin emojis y sin hashtags. Máximo 80 letras (lista: 55).
- El texto que acompaña tiene de 2 a 5 frases y termina invitando a escribir o pedir turno solo cuando viene al caso. Sin hashtags.
- No inventes datos del negocio (precios, años, nombres, casos). Si la pieza necesita un dato o una foto real, dilo en «guia».
- No prometas resultados ni des consejos médicos; lo que enseñes tiene que ser cierto para cualquiera.
- «guia» es una línea para el dueño: con qué foto real va o qué tiene que completar. Vacía si no hace falta.`;

const ESQUEMA = {
  type: "object",
  required: ["piezas"],
  properties: {
    piezas: {
      type: "array",
      items: {
        type: "object",
        required: ["tema", "formato", "titular", "texto"],
        properties: {
          tema: { type: "string", description: "El nombre exacto de un tema de la estrategia." },
          formato: { type: "string", enum: ["frase", "titular", "lista", "pregunta"] },
          titular: { type: "string" },
          lineas: { type: "array", items: { type: "string" } },
          texto: { type: "string" },
          guia: { type: "string" },
        },
      },
    },
  },
} as const;

/**
 * Arma el banco de un cliente y lo guarda. Necesita su estrategia. Con IA, las piezas de sus temas a su medida;
 * si no hay clave o la IA falla, quedan las de su rubro. Al volver a armarlo se conservan las que ya publicó.
 */
export async function armarContenido(id: string, quien: "jay" | "luna", opciones: { sinIA?: boolean } = {}): Promise<BancoContenido> {
  const w = leerMiWeb(id)?.plantilla?.contenido;
  if (!w) throw new Error("Este cliente todavía no tiene su web Unmake: primero hay que crearla desde su muestra.");
  const e = leerEstrategia(id);
  if (!e || !estrategiaCompleta(e)) throw new Error("Primero hay que armar su estrategia: el contenido sale de ahí.");
  const antes = leerContenido(id);
  const version = (antes?.version ?? 0) + 1;
  let b = bancoBase(e, w, quien, version);
  if (!opciones.sinIA && claveAnthropic()) {
    try {
      const r = await pedirEstructura<{ piezas?: unknown }>(
        SISTEMA,
        `${datosParaIA(w)}\n\n${textoEstrategia(e)}\n\nEscribe ${e.temas.length * 3} piezas: tres por cada uno de estos temas: ${e.temas.map((t) => `«${t.nombre}»`).join(", ")}.`,
        { nombre: "entregar_piezas", descripcion: "Entrega las piezas de contenido del negocio.", esquema: ESQUEMA as unknown as Record<string, unknown> },
        5000,
        { origen: "contenido", proyecto: id, tarea: "contenido" },
        process.env.ANTHROPIC_MODEL,
        120000,
      );
      const nombres = new Map(e.temas.map((t) => [t.nombre.toLowerCase(), t.nombre]));
      const deIA = (Array.isArray(r?.piezas) ? r.piezas : [])
        .map((p) => (p && typeof p === "object" ? (p as Record<string, unknown>) : undefined))
        .filter((p): p is Record<string, unknown> => !!p && ["frase", "titular", "lista", "pregunta"].includes(String(p.formato)) && nombres.has(String(p.tema ?? "").trim().toLowerCase()))
        .map((p) => ({ ...p, tema: nombres.get(String(p.tema).trim().toLowerCase())! }));
      const escritas = armar(deIA as unknown as Omit<PiezaContenido, "id" | "piel">[], version);
      // Solo vale si cubrió todos los temas con al menos dos piezas; si no, quedan las de su rubro.
      if (e.temas.every((t) => escritas.filter((p) => p.tema === t.nombre).length >= 2)) {
        const orden = e.temas.flatMap((t) => escritas.filter((p) => p.tema === t.nombre));
        b = { ...b, origen: "ia", piezas: armar([...orden, ...piezasPropias(e, w)], version) };
      }
    } catch { /* sin IA queda el banco base: nunca se queda sin contenido */ }
  }
  // Lo que el cliente ya publicó no se pierde al volver a armar.
  const publicadas = (antes?.piezas ?? []).filter((p) => p.publicada);
  b.piezas = [...b.piezas, ...publicadas.filter((p) => !b.piezas.some((x) => x.id === p.id))];
  // Su material no se pierde al volver a armar, y las portadas nuevas salen con sus fotos reales.
  b.fotos = antes?.fotos ?? [];
  repartirFotos(b, fotosReales(id, b));
  b.creada = antes?.creada ?? b.creada;
  b.visible = (antes?.visible ?? false) && contenidoCompleto(b);
  return guardar(id, b);
}

// ── Su material (sistema/230): las fotos reales del negocio ───────────────────────────────────────────
/** Todas sus fotos reales: las que subió para su contenido y las que ya subió a su web. Sin repetir. */
export function fotosReales(id: string, b: Pick<BancoContenido, "fotos"> | undefined = leerContenido(id)): string[] {
  const w = leerMiWeb(id)?.plantilla;
  // Las de «antes y después» no entran solas: son de pacientes y necesitan su permiso para salir en redes.
  const deWeb = (w?.fotos ?? []).filter((f): f is string => typeof f === "string" && FOTO_REAL.test(f));
  return [...new Set([...(b?.fotos ?? []), ...deWeb])];
}
/** Les pone foto a las portadas que no tienen, sin repetir mientras alcancen. No toca las que ya tienen. */
export function repartirFotos(b: BancoContenido, fotos: string[]): BancoContenido {
  if (!fotos.length) return b;
  const usadas = new Set(b.piezas.map((p) => p.foto).filter(Boolean));
  const cola = [...fotos.filter((f) => !usadas.has(f)), ...fotos];
  let i = 0;
  for (const p of b.piezas) if (p.formato === "titular" && !p.foto && !p.publicada && i < fotos.length) p.foto = cola[i++];
  return b;
}
/** Suma una foto a su material (ya subida con guardarFotoMiWeb) y la reparte entre las portadas sin foto. */
export function agregarFotoContenido(id: string, nombre: string, quien: QuienMiWeb): BancoContenido {
  const b = leerContenido(id);
  if (!b || (quien === "cliente" && !b.visible)) throw new Error("Tu banco de contenido todavía no está listo.");
  const ruta = `/w/${id}/img/${nombre}`;
  if (!FOTO_REAL.test(ruta) || !existsSync(join(carpeta(), id, "miweb", "img", nombre))) throw new Error("Esa foto no llegó bien. Vuelve a subirla.");
  if (b.fotos.includes(ruta)) return b;
  if (b.fotos.length >= MAX_FOTOS_CONTENIDO) throw new Error(`Hasta ${MAX_FOTOS_CONTENIDO} fotos. Quita una para subir otra.`);
  b.fotos.push(ruta);
  repartirFotos(b, [ruta]);
  return guardar(id, b);
}
/** Quita una foto de su material y de las piezas que la llevaban (las publicadas se quedan como están). */
export function quitarFotoContenido(id: string, ruta: string, quien: QuienMiWeb): BancoContenido {
  const b = leerContenido(id);
  if (!b || (quien === "cliente" && !b.visible)) throw new Error("Tu banco de contenido todavía no está listo.");
  b.fotos = b.fotos.filter((f) => f !== ruta);
  for (const p of b.piezas) if (p.foto === ruta && !p.publicada) delete p.foto;
  return guardar(id, b);
}

/** Lo que Jay o Luna corrigen de una pieza. Las líneas llegan una por renglón. */
export interface EdicionPieza { tema?: string; formato?: string; titular?: string; lineas?: string; texto?: string; guia?: string; piel?: string; /** La foto que lleva, o vacío para ninguna. */ foto?: string }
export function editarPieza(id: string, pieza: string, c: EdicionPieza, quien: "jay" | "luna"): BancoContenido {
  const b = leerContenido(id);
  const i = b?.piezas.findIndex((p) => p.id === pieza) ?? -1;
  if (!b || i < 0) throw new Error("Esa pieza ya no está en su banco.");
  const p = b.piezas[i]!;
  const n = limpiarPieza({
    ...p,
    ...(c.tema !== undefined ? { tema: c.tema } : {}),
    ...(c.formato !== undefined ? { formato: c.formato } : {}),
    ...(c.titular !== undefined ? { titular: c.titular } : {}),
    ...(c.lineas !== undefined ? { lineas: c.lineas.split(/\r?\n/) } : {}),
    ...(c.texto !== undefined ? { texto: c.texto.replace(/\r\n/g, "\n") } : {}),
    ...(c.guia !== undefined ? { guia: c.guia } : {}),
    ...(c.piel !== undefined ? { piel: Number(c.piel) } : {}),
    ...(c.foto !== undefined ? { foto: fotosReales(id, b).includes(c.foto) ? c.foto : "" } : {}),
  }, i);
  if (!n) throw new Error(c.formato === "lista" || p.formato === "lista" ? "Una lista necesita un título y al menos dos puntos." : "La pieza necesita su texto grande.");
  b.piezas[i] = n;
  b.por = quien;
  return guardar(id, b);
}

/** Saca una pieza del banco. Si quedan muy pocas, deja de mostrarse. */
export function quitarPieza(id: string, pieza: string, quien: "jay" | "luna"): BancoContenido {
  const b = leerContenido(id);
  if (!b?.piezas.some((p) => p.id === pieza)) throw new Error("Esa pieza ya no está en su banco.");
  b.piezas = b.piezas.filter((p) => p.id !== pieza);
  b.por = quien;
  if (b.visible && !contenidoCompleto(b)) b.visible = false;
  return guardar(id, b);
}

/** Jay o Luna deciden cuándo lo ve el cliente en su panel. */
export function mostrarContenido(id: string, visible: boolean, quien: "jay" | "luna"): BancoContenido {
  const b = leerContenido(id);
  if (!b) throw new Error("Todavía no hay banco de contenido: ármalo primero.");
  if (visible && !contenidoCompleto(b)) throw new Error(`Tiene muy pocas piezas: necesita al menos ${MINIMO_PIEZAS} para mostrárselo.`);
  b.visible = visible;
  b.por = quien;
  return guardar(id, b);
}

/** El cliente marca una pieza como publicada (o la desmarca). Solo si ya ve su banco. */
export function marcarPublicada(id: string, pieza: string, si: boolean, quien: QuienMiWeb = "cliente"): BancoContenido {
  const b = leerContenido(id);
  if (!b || (quien === "cliente" && !b.visible)) throw new Error("Tu banco de contenido todavía no está listo.");
  const p = b.piezas.find((x) => x.id === pieza);
  if (!p) throw new Error("Esa pieza ya no está en tu banco.");
  if (si) p.publicada = p.publicada ?? new Date().toISOString(); else delete p.publicada;
  return guardar(id, b);
}

// ── Sus colores: las tres pieles con que se dibujan las piezas ────────────────────────────────────────
export interface PielContenido { fondo: string; tinta: string; vivo: string; suave: string }
/** Papel (su fondo), su color y su acento, con letra que siempre se lee encima. */
export function pielesDeContenido(w: Pick<ContenidoMuestra, "paleta" | "color2">): [PielContenido, PielContenido, PielContenido] {
  const k = w.paleta;
  const a = acentoDe(k, w.color2);
  const ok = (c: string, sobre: string, min = 3) => colorValido(c) && colorValido(sobre) && contraste(c, sobre) >= min;
  const mezclar = (x: string, y: string, t: number) => `#${[1, 3, 5].map((i) => Math.round(parseInt(x.slice(i, i + 2), 16) * (1 - t) + parseInt(y.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("")}`;
  const seguro = (c: string, d: string) => (colorValido(c) ? c : d);
  const fondo = seguro(k.fondo, "#FFFFFF"), tinta = seguro(k.tinta, "#111111"), bloque = seguro(k.bloque, "#111111"), sobreBloque = seguro(k.sobreBloque, "#FFFFFF");
  return [
    { fondo, tinta, vivo: a.vivoTexto, suave: mezclar(tinta, fondo, 0.42) },
    { fondo: bloque, tinta: sobreBloque, vivo: ok(a.vivo, bloque) ? a.vivo : sobreBloque, suave: mezclar(sobreBloque, bloque, 0.36) },
    { fondo: a.vivo, tinta: a.sobreVivo, vivo: a.sobreVivo, suave: mezclar(a.sobreVivo, a.vivo, 0.32) },
  ];
}
