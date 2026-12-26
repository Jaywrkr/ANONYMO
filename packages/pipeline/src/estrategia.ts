// La estrategia del cliente (sistema/227, versión 2 · pilar 1): al entrar un negocio, el sistema lo desarma
// y le arma su documento de estrategia: qué vende de verdad, a quién le habla, qué dice, dónde y qué hacer primero.
// Sale de lo que ya se sabe de él (su web Unmake, su rubro, sus reseñas). Con IA lo escribe a su medida;
// sin IA sale la base de su rubro, que ya sirve. Jay o Luna la revisan, la corrigen y deciden cuándo la ve el cliente.
// Es lo que leen después el contenido (pilar 2) y el informe del mes (pilar 4).
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { carpeta } from "./almacen.ts";
import { claveAnthropic, pedirEstructura } from "./ia.ts";
import { leerMiWeb, type QuienMiWeb } from "./miweb.ts";
import type { ContenidoMuestra } from "./prospectos/muestra.ts";

export interface PublicoEstrategia { quien: string; busca: string; decide: string }
export interface CanalEstrategia { canal: string; para: string; ritmo: string }
export interface TemaEstrategia { nombre: string; idea: string; ejemplo: string }

export interface Estrategia {
  negocio: string;
  rubro: string;
  ciudad: string;
  /** En una frase: qué vende de verdad (no «servicios de…»). */
  esencia: string;
  /** A quién le habla: dos o tres tipos de persona. */
  publico: PublicoEstrategia[];
  /** Por qué elegirlo a él y no a otro. */
  promesa: string;
  /** Las tres cosas que tiene que repetir en todo lado. */
  mensajes: string[];
  /** Cómo habla y cómo no. */
  voz: { si: string[]; no: string[] };
  /** Dónde estar y para qué sirve cada lugar. */
  canales: CanalEstrategia[];
  /** De qué publicar: categorías, no un calendario. */
  temas: TemaEstrategia[];
  /** Qué hacer los primeros 30 días, en orden. */
  primeros: string[];
  /** Cómo saber si funciona. */
  medir: string[];
  /** «ia»: escrita a su medida. «base»: la de su rubro, con sus datos. */
  origen: "ia" | "base";
  /** Si el cliente la ve en su panel. La deciden Jay o Luna. */
  visible: boolean;
  version: number;
  creada: string;
  actualizada: string;
  por: QuienMiWeb | "sistema";
}

export const REL_ESTRATEGIA = "miweb/estrategia.json";
const archivo = (id: string) => join(carpeta(), id, "miweb", "estrategia.json");

export function leerEstrategia(id: string): Estrategia | undefined {
  try { return existsSync(archivo(id)) ? limpiar(JSON.parse(readFileSync(archivo(id), "utf8"))) : undefined; } catch { return; }
}
function guardar(id: string, e: Estrategia) {
  mkdirSync(join(carpeta(), id, "miweb"), { recursive: true });
  e.actualizada = new Date().toISOString();
  const tmp = `${archivo(id)}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(e));
  renameSync(tmp, archivo(id));
  return e;
}

// ── Limpieza: lo que venga de la IA o de un formulario queda corto, sin vacíos y con topes ──────────────
const txt = (x: unknown, max = 320) => (typeof x === "string" ? x.replace(/\s+/g, " ").trim().slice(0, max) : "");
const lista = (x: unknown, n: number, max = 220) => (Array.isArray(x) ? x.map((v) => txt(v, max)).filter(Boolean).slice(0, n) : []);
const objetos = <T>(x: unknown, n: number, f: (o: Record<string, unknown>) => T | undefined) =>
  (Array.isArray(x) ? x.map((o) => (o && typeof o === "object" ? f(o as Record<string, unknown>) : undefined)).filter((o): o is T => !!o).slice(0, n) : []);

function limpiar(x: Partial<Estrategia> & Record<string, unknown>): Estrategia {
  const ahora = new Date().toISOString();
  const voz = (x.voz && typeof x.voz === "object" ? x.voz : {}) as { si?: unknown; no?: unknown };
  return {
    negocio: txt(x.negocio, 120), rubro: txt(x.rubro, 80), ciudad: txt(x.ciudad, 80),
    esencia: txt(x.esencia), promesa: txt(x.promesa),
    publico: objetos(x.publico, 3, (o) => (txt(o.quien) ? { quien: txt(o.quien, 140), busca: txt(o.busca, 220), decide: txt(o.decide, 220) } : undefined)),
    mensajes: lista(x.mensajes, 3),
    voz: { si: lista(voz.si, 4, 120), no: lista(voz.no, 4, 120) },
    canales: objetos(x.canales, 4, (o) => (txt(o.canal) ? { canal: txt(o.canal, 60), para: txt(o.para, 220), ritmo: txt(o.ritmo, 120) } : undefined)),
    temas: objetos(x.temas, 5, (o) => (txt(o.nombre) ? { nombre: txt(o.nombre, 60), idea: txt(o.idea, 220), ejemplo: txt(o.ejemplo, 220) } : undefined)),
    primeros: lista(x.primeros, 6),
    medir: lista(x.medir, 4),
    origen: x.origen === "ia" ? "ia" : "base",
    visible: x.visible === true,
    version: Number.isFinite(x.version) ? Number(x.version) : 1,
    creada: txt(x.creada, 40) || ahora, actualizada: txt(x.actualizada, 40) || ahora,
    por: (["cliente", "jay", "luna", "sistema"] as const).includes(x.por as "jay") ? (x.por as Estrategia["por"]) : "sistema",
  };
}

/** Está completa si tiene lo mínimo para mostrarse: sin esto no se le enseña al cliente. */
export const estrategiaCompleta = (e: Estrategia | undefined) =>
  !!e && !!e.esencia && !!e.promesa && e.publico.length >= 2 && e.mensajes.length === 3 && e.canales.length >= 2 && e.temas.length >= 3 && e.primeros.length >= 3;

// ── La base de cada rubro: lo que casi siempre es cierto para ese tipo de negocio ──────────────────────
type Grupo = "psicologia" | "odontologia" | "estetica" | "movimiento" | "otro";
export function grupoDeRubro(rubro: string): Grupo {
  const r = rubro.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (/psic|terap|psiqui/.test(r)) return "psicologia";
  if (/odont|dent/.test(r)) return "odontologia";
  if (/spa|estetic|facial|belleza|derma|unas|peluq|barber|salon/.test(r)) return "estetica";
  if (/yoga|pilates|movimiento|gimnas|fisio|entren/.test(r)) return "movimiento";
  return "otro";
}

interface Base { esencia: string; publico: PublicoEstrategia[]; promesa: string; mensajes: string[]; si: string[]; no: string[]; temas: TemaEstrategia[]; medir: string }
const BASES: Record<Grupo, (n: string, s: string) => Base> = {
  psicologia: (n, s) => ({
    esencia: `${n} no vende sesiones: vende un lugar seguro donde alguien por fin puede decir lo que le pasa.`,
    publico: [
      { quien: "Alguien que lleva meses aguantando solo", busca: "Saber si lo que siente «es para tanto» y si hablar sirve de algo.", decide: "Por cómo se siente al leerte: si entiende lo que haces sin palabras de manual." },
      { quien: "Un familiar preocupado por otro", busca: "Una persona de confianza a quien recomendar o pedir la primera cita.", decide: "Por reseñas reales y por lo fácil que es escribirte." },
      { quien: "Quien ya fue a terapia y busca otro enfoque", busca: `Saber con qué trabajas: ${s}.`, decide: "Por tu forma de explicar cómo es una sesión contigo." },
    ],
    promesa: "La primera conversación es sin compromiso y sin juicio: sales sabiendo si podemos ayudarte y cómo.",
    mensajes: ["Pedir ayuda no es exagerar.", "Aquí se habla claro y sin juicio.", "Escribir es el primer paso, y toma un minuto."],
    si: ["Cercana y tranquila", "Frases cortas, sin tecnicismos", "Habla de «tú», nunca de «el paciente»"],
    no: ["Prometer curas o tiempos", "Frases de autoayuda", "Diagnósticos por redes"],
    temas: [
      { nombre: "Qué pasa en una sesión", idea: "Quitar el miedo a lo desconocido.", ejemplo: "«La primera sesión: qué te voy a preguntar y qué no.»" },
      { nombre: "Señales", idea: "Ayudar a reconocer cuándo pedir ayuda, sin alarmar.", ejemplo: "«Cinco señales de que no es solo cansancio.»" },
      { nombre: "Herramientas pequeñas", idea: "Algo útil que se puede hacer hoy.", ejemplo: "«Un ejercicio de dos minutos para bajar una noche difícil.»" },
      { nombre: "Detrás del consultorio", idea: "Que te conozcan antes de escribirte.", ejemplo: "«Por qué en mi consultorio no hay escritorio entre los dos.»" },
    ],
    medir: "Cuántas personas piden la primera conversación",
  }),
  odontologia: (n, s) => ({
    esencia: `${n} no vende tratamientos: vende ir al dentista sin miedo y salir sonriendo sin taparse la boca.`,
    publico: [
      { quien: "Quien lleva años sin ir por miedo o vergüenza", busca: "Saber que no lo van a retar ni a hacerle doler.", decide: "Por cómo explicas el paso a paso y por las reseñas de otros con miedo." },
      { quien: "Papás que buscan dentista para sus hijos", busca: "Un lugar paciente, cerca y con horario que les sirva.", decide: "Por fotos reales del consultorio y por lo fácil de pedir turno." },
      { quien: "Quien quiere mejorar su sonrisa", busca: `Opciones claras y precios desde: ${s}.`, decide: "Por casos reales de antes y después." },
    ],
    promesa: "Te explicamos todo antes de empezar: qué vamos a hacer, cuánto dura y cuánto cuesta. Sin sorpresas.",
    mensajes: ["Aquí nadie te reta por el tiempo que no viniste.", "Antes de tocar nada, te explicamos todo.", "Pide tu turno en un minuto."],
    si: ["Amable y directa", "Explica con palabras simples", "Muestra casos reales"],
    no: ["Fotos que impresionan", "Promociones gritadas", "Tecnicismos sin explicar"],
    temas: [
      { nombre: "Antes y después", idea: "El cambio real, con permiso del paciente.", ejemplo: "«Cuatro visitas, una sonrisa: el caso de Andrea.»" },
      { nombre: "Sin miedo", idea: "Explicar qué se siente en cada tratamiento.", ejemplo: "«¿Duele una limpieza? Lo que de verdad se siente.»" },
      { nombre: "Cuidado en casa", idea: "Consejos que se usan hoy.", ejemplo: "«El error más común al cepillarse.»" },
      { nombre: "El consultorio", idea: "Mostrar el lugar y a quién atiende.", ejemplo: "«Así esterilizamos cada instrumento.»" },
    ],
    medir: "Cuántos turnos se piden desde la web",
  }),
  estetica: (n, s) => ({
    esencia: `${n} no vende tratamientos: vende una hora para una misma y verse al espejo con gusto.`,
    publico: [
      { quien: "Quien se quiere dar un gusto y no sabe por dónde empezar", busca: "Que le recomienden qué le conviene, sin que le vendan de más.", decide: "Por el ambiente que ve en las fotos y por las reseñas." },
      { quien: "Clienta de siempre", busca: "Reservar rápido y enterarse de lo nuevo.", decide: "Por lo fácil que es volver: turno en un minuto." },
      { quien: "Quien busca un regalo", busca: `Algo listo para regalar: ${s}.`, decide: "Por precio claro y una forma simple de pedirlo." },
    ],
    promesa: "Te decimos qué necesita tu piel y qué no. Sales con un plan, no con una lista de compras.",
    mensajes: ["Una hora para ti.", "Te recomendamos solo lo que necesitas.", "Reserva en un minuto."],
    si: ["Cálida y cuidada", "Describe sensaciones, no ingredientes", "Muestra el lugar"],
    no: ["Prometer resultados milagrosos", "Fotos retocadas", "Descuentos todos los días"],
    temas: [
      { nombre: "El ritual", idea: "Cómo es cada tratamiento, paso a paso.", ejemplo: "«Qué pasa en los 60 minutos de un facial.»" },
      { nombre: "Resultados reales", idea: "Cambios con el tiempo, sin filtros.", ejemplo: "«Tres sesiones después.»" },
      { nombre: "Cuidado en casa", idea: "Consejos simples entre visita y visita.", ejemplo: "«El orden correcto de tu rutina de noche.»" },
      { nombre: "El lugar", idea: "El ambiente y quién atiende.", ejemplo: "«Por qué aquí no hay espejos frente a la camilla.»" },
    ],
    medir: "Cuántas reservas llegan desde la web",
  }),
  movimiento: (n, s) => ({
    esencia: `${n} no vende clases: vende volver a sentirse bien en el propio cuerpo, a su ritmo.`,
    publico: [
      { quien: "Quien nunca ha ido y cree que «no es para mí»", busca: "Saber si puede empezar sin estar en forma.", decide: "Por ver gente como él o ella en tus fotos y una clase de prueba fácil de pedir." },
      { quien: "Quien viene de un dolor o una lesión", busca: "Alguien que lo cuide y adapte los ejercicios.", decide: "Por cómo explicas tu método y por reseñas de casos parecidos." },
      { quien: "Quien ya practica y busca un lugar fijo", busca: `Horarios, niveles y precios claros: ${s}.`, decide: "Por el horario y por el ambiente del grupo." },
    ],
    promesa: "Empiezas desde donde estás: la primera clase es para conocerte, no para exigirte.",
    mensajes: ["No hace falta estar en forma para empezar.", "Aquí cada quien va a su ritmo.", "Prueba una clase esta semana."],
    si: ["Animada sin gritar", "Concreta: horarios, niveles, precios", "Muestra cuerpos reales"],
    no: ["Culpa o «sin excusas»", "Promesas de cambio en días", "Fotos de modelos"],
    temas: [
      { nombre: "Primera clase", idea: "Quitar el miedo a empezar.", ejemplo: "«Qué traer y qué esperar en tu primera clase.»" },
      { nombre: "Un movimiento", idea: "Enseñar algo que se puede probar en casa.", ejemplo: "«Dos minutos para soltar la espalda después de la oficina.»" },
      { nombre: "Historias", idea: "Cambios reales de quienes vienen.", ejemplo: "«Empezó a los 58. Hoy no falta un martes.»" },
      { nombre: "El estudio", idea: "El lugar, los horarios y quién enseña.", ejemplo: "«Grupos de máximo ocho: por qué.»" },
    ],
    medir: "Cuántas clases de prueba se piden",
  }),
  otro: (n, s) => ({
    esencia: `${n} no vende «servicios»: resuelve un problema concreto para gente que no quiere perder tiempo buscándolo.`,
    publico: [
      { quien: "Quien necesita resolverlo ya", busca: "Saber rápido si haces lo que necesita y cuánto cuesta.", decide: "Por lo claro que es tu primer mensaje y lo fácil que es escribirte." },
      { quien: "Quien compara opciones", busca: `Diferencias reales: ${s}.`, decide: "Por reseñas y por ver trabajos de verdad." },
      { quien: "Quien llega recomendado", busca: "Confirmar lo que le dijeron.", decide: "Por encontrar en tu web lo mismo que le contaron." },
    ],
    promesa: "Te decimos qué necesitas, cuánto cuesta y cuánto demora, antes de empezar.",
    mensajes: ["Hacemos una cosa y la hacemos bien.", "Precio y tiempo claros desde el inicio.", "Escríbenos y te respondemos hoy."],
    si: ["Directa y amable", "Datos concretos", "Muestra trabajo real"],
    no: ["Adjetivos vacíos («excelencia», «líderes»)", "Promesas sin número", "Jerga del rubro"],
    temas: [
      { nombre: "Trabajo real", idea: "Mostrar lo que haces, con antes y después.", ejemplo: "«Un caso de esta semana.»" },
      { nombre: "Preguntas de siempre", idea: "Responder lo que todos preguntan.", ejemplo: "«Cuánto demora y de qué depende.»" },
      { nombre: "Consejos", idea: "Algo útil aunque no te contraten.", ejemplo: "«Tres cosas que revisar antes de llamarnos.»" },
      { nombre: "Quiénes somos", idea: "Las personas detrás.", ejemplo: "«Así empieza un día aquí.»" },
    ],
    medir: "Cuántas personas escriben desde la web",
  }),
};

/** Lo que se sabe del negocio para armar su estrategia: sale de su web Unmake. */
export type DatosEstrategia = Pick<ContenidoMuestra, "nombre" | "rubro" | "ciudad" | "servicios"> & Partial<Pick<ContenidoMuestra, "bajada" | "estrellas" | "resenas" | "opiniones" | "horario" | "telefono" | "modulos">>;

/** La estrategia base de su rubro, con sus datos. No usa IA: siempre sale, al instante. */
export function estrategiaBase(d: DatosEstrategia, por: Estrategia["por"] = "sistema"): Estrategia {
  const nombre = d.nombre.trim() || "Tu negocio";
  const servicios = d.servicios.filter(Boolean).slice(0, 3).join(", ").toLowerCase() || "lo que ofreces";
  const b = BASES[grupoDeRubro(d.rubro)](nombre, servicios);
  const conResenas = (d.resenas ?? 0) >= 5;
  const conTurnos = !!d.modulos?.turnos;
  const accion = conTurnos ? "pedir turno" : "escribirte por WhatsApp";
  const ahora = new Date().toISOString();
  return limpiar({
    negocio: nombre, rubro: d.rubro, ciudad: d.ciudad,
    esencia: b.esencia, publico: b.publico, promesa: b.promesa, mensajes: b.mensajes,
    voz: { si: b.si, no: b.no },
    canales: [
      { canal: "Tu web", para: `Es donde la gente decide. Todo lo demás lleva ahí, y ahí lo único que hay que hacer es ${accion}.`, ritmo: "Revisarla una vez al mes" },
      { canal: "Google (tu ficha y tus reseñas)", para: conResenas ? `Ya tienes ${d.resenas} reseñas${d.estrellas ? ` y ${d.estrellas} estrellas` : ""}: es tu mejor vendedor. Hay que cuidarlo y responder cada una.` : "Es donde te buscan primero, y donde la IA mira para recomendarte. Te faltan reseñas: es lo primero que hay que conseguir.", ritmo: "Pedir una reseña a cada cliente contento" },
      { canal: "Instagram", para: "Para que te conozcan antes de escribirte: mostrar el lugar, a ti y casos reales. No es para vender todos los días.", ritmo: "Dos o tres publicaciones por semana" },
      { canal: "WhatsApp", para: "Donde se cierra. Responder el mismo día y guardar a cada persona para volver a escribirle.", ritmo: "Responder el mismo día" },
    ],
    temas: b.temas,
    primeros: [
      conResenas ? "Responder todas las reseñas de Google que no tienen respuesta." : "Pedir una reseña en Google a diez clientes contentos, con tu enlace directo.",
      "Poner fotos reales del lugar y de quien atiende en tu web, en vez de las de ejemplo.",
      `Fijar en tu Instagram un post que diga qué haces, para quién y cómo ${accion}.`,
      `Publicar una pieza de cada tema: ${b.temas.slice(0, 3).map((t) => t.nombre.toLowerCase()).join(", ")}.`,
      "Guardar el contacto de cada persona que escribe, con qué pidió, para volver a escribirle.",
    ],
    medir: [`${b.medir}.`, "Cuántas reseñas nuevas hay en Google este mes.", "De cada 100 visitas a tu web, cuántas te contactan."],
    origen: "base", visible: false, version: 1, creada: ahora, actualizada: ahora, por,
  });
}

// ── Con IA: la misma forma, escrita a su medida ────────────────────────────────────────────────────────
const SISTEMA = `Eres la estratega de una agencia creativa. Recibes los datos de un negocio pequeño y una estrategia base de su rubro.
Reescribes la estrategia a la medida de ESE negocio: usa su nombre, sus servicios reales, su ciudad y lo que dicen sus reseñas.
Reglas:
- Español simple, frases cortas, sin jerga de marketing ni adjetivos vacíos. Nada de «soluciones», «excelencia», «líderes», «potenciar».
- Concreto: cada línea tiene que poder hacerse o decirse mañana. Si un dato no existe, no lo inventes.
- No prometas resultados ni cifras. No des consejos médicos.
- La agencia NO maneja las redes del negocio: le entrega la estrategia para que él publique. Escribe los pasos para que los haga el dueño.
- Mantén la forma: 3 públicos, 3 mensajes, 3-4 canales, 4 temas con un ejemplo de título, 5 primeros pasos, 3 formas de medir.`;

const ESQUEMA = {
  type: "object",
  required: ["esencia", "publico", "promesa", "mensajes", "voz", "canales", "temas", "primeros", "medir"],
  properties: {
    esencia: { type: "string", description: "Una frase: qué vende de verdad este negocio." },
    publico: { type: "array", items: { type: "object", required: ["quien", "busca", "decide"], properties: { quien: { type: "string" }, busca: { type: "string" }, decide: { type: "string" } } } },
    promesa: { type: "string" },
    mensajes: { type: "array", items: { type: "string" } },
    voz: { type: "object", required: ["si", "no"], properties: { si: { type: "array", items: { type: "string" } }, no: { type: "array", items: { type: "string" } } } },
    canales: { type: "array", items: { type: "object", required: ["canal", "para", "ritmo"], properties: { canal: { type: "string" }, para: { type: "string" }, ritmo: { type: "string" } } } },
    temas: { type: "array", items: { type: "object", required: ["nombre", "idea", "ejemplo"], properties: { nombre: { type: "string" }, idea: { type: "string" }, ejemplo: { type: "string" } } } },
    primeros: { type: "array", items: { type: "string" } },
    medir: { type: "array", items: { type: "string" } },
  },
} as const;

/** Lo que se le cuenta a la IA del negocio. */
export function datosParaIA(d: DatosEstrategia): string {
  return [
    `Negocio: ${d.nombre}`, `Rubro: ${d.rubro}`, `Ciudad: ${d.ciudad}`,
    d.bajada ? `Cómo se presenta: ${d.bajada}` : "",
    `Servicios: ${d.servicios.filter(Boolean).join("; ") || "sin datos"}`,
    d.resenas ? `Reseñas en Google: ${d.resenas}${d.estrellas ? ` (${d.estrellas} estrellas)` : ""}` : "Reseñas en Google: sin datos",
    ...(d.opiniones ?? []).slice(0, 3).map((o) => `Reseña real: «${o.texto.slice(0, 240)}»`),
    d.modulos?.turnos ? "En su web se pueden pedir turnos." : "En su web el contacto es por WhatsApp.",
  ].filter(Boolean).join("\n");
}

/**
 * Arma la estrategia de un cliente y la guarda. Con IA, a su medida; si no hay clave o la IA falla, queda la base de su rubro.
 * Al volver a armarla sube la versión y se conserva si el cliente ya la veía.
 */
export async function armarEstrategia(id: string, quien: "jay" | "luna", opciones: { sinIA?: boolean } = {}): Promise<Estrategia> {
  const w = leerMiWeb(id)?.plantilla?.contenido;
  if (!w) throw new Error("Este cliente todavía no tiene su web Unmake: primero hay que crearla desde su muestra.");
  const antes = leerEstrategia(id);
  const base = estrategiaBase(w, quien);
  let e = base;
  if (!opciones.sinIA && claveAnthropic()) {
    try {
      const r = await pedirEstructura<Partial<Estrategia>>(
        SISTEMA,
        `${datosParaIA(w)}\n\nEstrategia base de su rubro (mejórala y hazla suya):\n${JSON.stringify({ esencia: base.esencia, publico: base.publico, promesa: base.promesa, mensajes: base.mensajes, voz: base.voz, canales: base.canales, temas: base.temas, primeros: base.primeros, medir: base.medir })}`,
        { nombre: "entregar_estrategia", descripcion: "Entrega la estrategia del negocio, completa.", esquema: ESQUEMA as unknown as Record<string, unknown> },
        3500,
        { origen: "estrategia", proyecto: id, tarea: "estrategia" },
        process.env.ANTHROPIC_MODEL,
      );
      const ia = r ? limpiar({ ...base, ...r, negocio: base.negocio, rubro: base.rubro, ciudad: base.ciudad, origen: "ia" }) : undefined;
      // Si la IA devolvió algo a medias, cada parte que falte se completa con la base.
      if (ia) e = { ...ia, esencia: ia.esencia || base.esencia, promesa: ia.promesa || base.promesa, publico: ia.publico.length >= 2 ? ia.publico : base.publico, mensajes: ia.mensajes.length === 3 ? ia.mensajes : base.mensajes, voz: { si: ia.voz.si.length ? ia.voz.si : base.voz.si, no: ia.voz.no.length ? ia.voz.no : base.voz.no }, canales: ia.canales.length >= 2 ? ia.canales : base.canales, temas: ia.temas.length >= 3 ? ia.temas : base.temas, primeros: ia.primeros.length >= 3 ? ia.primeros : base.primeros, medir: ia.medir.length ? ia.medir : base.medir };
    } catch { /* sin IA queda la base: nunca se queda sin estrategia */ }
  }
  e.version = (antes?.version ?? 0) + 1;
  e.creada = antes?.creada ?? e.creada;
  e.visible = antes?.visible ?? false;
  e.por = quien;
  return guardar(id, e);
}

/** Lo que Jay o Luna corrigen a mano. Las listas llegan una por línea; los grupos, con « | » entre sus partes. */
export interface EdicionEstrategia { esencia?: string; promesa?: string; mensajes?: string; si?: string; no?: string; publico?: string; canales?: string; temas?: string; primeros?: string; medir?: string }
const lineas = (s: string | undefined) => (s ?? "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
const partes = (l: string) => l.split("|").map((x) => x.trim());

export function editarEstrategia(id: string, c: EdicionEstrategia, quien: "jay" | "luna"): Estrategia {
  const e = leerEstrategia(id);
  if (!e) throw new Error("Todavía no hay estrategia: ármala primero.");
  const n = limpiar({
    ...e,
    ...(c.esencia !== undefined ? { esencia: c.esencia } : {}),
    ...(c.promesa !== undefined ? { promesa: c.promesa } : {}),
    ...(c.mensajes !== undefined ? { mensajes: lineas(c.mensajes) } : {}),
    ...(c.si !== undefined || c.no !== undefined ? { voz: { si: c.si !== undefined ? lineas(c.si) : e.voz.si, no: c.no !== undefined ? lineas(c.no) : e.voz.no } } : {}),
    ...(c.publico !== undefined ? { publico: lineas(c.publico).map(partes).map(([quien2, busca, decide]) => ({ quien: quien2, busca, decide })) } : {}),
    ...(c.canales !== undefined ? { canales: lineas(c.canales).map(partes).map(([canal, para, ritmo]) => ({ canal, para, ritmo })) } : {}),
    ...(c.temas !== undefined ? { temas: lineas(c.temas).map(partes).map(([nombre, idea, ejemplo]) => ({ nombre, idea, ejemplo })) } : {}),
    ...(c.primeros !== undefined ? { primeros: lineas(c.primeros) } : {}),
    ...(c.medir !== undefined ? { medir: lineas(c.medir) } : {}),
  });
  n.por = quien;
  if (n.visible && !estrategiaCompleta(n)) n.visible = false;
  return guardar(id, n);
}

/** Jay o Luna deciden cuándo la ve el cliente en su panel. Incompleta no se muestra. */
export function mostrarEstrategia(id: string, visible: boolean, quien: "jay" | "luna"): Estrategia {
  const e = leerEstrategia(id);
  if (!e) throw new Error("Todavía no hay estrategia: ármala primero.");
  if (visible && !estrategiaCompleta(e)) throw new Error("Le faltan partes: complétala antes de mostrársela al cliente.");
  e.visible = visible;
  e.por = quien;
  return guardar(id, e);
}

/** La estrategia en texto, para que la lean los agentes (contenido, informe) y para copiarla. */
export function textoEstrategia(e: Estrategia | undefined): string {
  if (!e) return "";
  return [
    `ESTRATEGIA DE ${e.negocio.toUpperCase()}`,
    `Qué vende de verdad: ${e.esencia}`,
    `A quién le habla:\n${e.publico.map((p) => `- ${p.quien}. Busca: ${p.busca} Decide: ${p.decide}`).join("\n")}`,
    `Por qué elegirlo: ${e.promesa}`,
    `Los tres mensajes:\n${e.mensajes.map((m) => `- ${m}`).join("\n")}`,
    `Cómo habla: ${e.voz.si.join("; ")}. Nunca: ${e.voz.no.join("; ")}.`,
    `Dónde estar:\n${e.canales.map((c) => `- ${c.canal}: ${c.para} (${c.ritmo})`).join("\n")}`,
    `De qué publicar:\n${e.temas.map((t) => `- ${t.nombre}: ${t.idea} Ej.: ${t.ejemplo}`).join("\n")}`,
    `Primeros 30 días:\n${e.primeros.map((p, i) => `${i + 1}. ${p}`).join("\n")}`,
    `Cómo medir:\n${e.medir.map((m) => `- ${m}`).join("\n")}`,
  ].join("\n\n");
}

/** Los campos de la estrategia tal como se editan: una línea por cosa, con « | » entre las partes de un grupo. */
export function camposEstrategia(e: Estrategia): Required<EdicionEstrategia> {
  return {
    esencia: e.esencia, promesa: e.promesa, mensajes: e.mensajes.join("\n"), si: e.voz.si.join("\n"), no: e.voz.no.join("\n"),
    publico: e.publico.map((p) => `${p.quien} | ${p.busca} | ${p.decide}`).join("\n"),
    canales: e.canales.map((c) => `${c.canal} | ${c.para} | ${c.ritmo}`).join("\n"),
    temas: e.temas.map((t) => `${t.nombre} | ${t.idea} | ${t.ejemplo}`).join("\n"),
    primeros: e.primeros.join("\n"), medir: e.medir.join("\n"),
  };
}
