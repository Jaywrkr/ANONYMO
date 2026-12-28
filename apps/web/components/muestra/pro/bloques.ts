// Las secciones hechas de listas, en un solo lugar (sistema/194). Antes cada una tenía su contenido escrito en el código
// (precios de ejemplo, temas de Refugio, ocasiones de Mantel…) y el cliente no podía cambiarlo. Ahora:
//  - lo que el cliente escribió vive en contenido.bloques[id] (pipeline: prospectos/bloques.ts);
//  - sin eso, sale el de su rubro (de ejemplo), de aquí;
//  - cada sección declara su esquema (qué pide cada fila) y el editor arma un solo panel para todas.
// Para agregar una sección de listas nueva: su id en IDEAS (o un Extra nuevo en extras.ts), su nombre en lib/secciones.ts y
// listo: el editor ya sabe editarla. La prueba bloques.test.ts avisa si falta algo.
import type { Bloque, ContenidoMuestra } from "@anonymo/pipeline";
import { EXTRAS, type Extra } from "./extras";
import { grupoDe, TEXTOS, type Grupo } from "./textos";

export type Campo = { etiqueta: string; max: number; ejemplo?: string; largo?: boolean; /** Se sube una foto en vez de escribir (sistema/204). */ foto?: boolean };
export interface Esquema {
  /** Qué pide cada fila. */
  campos: Campo[];
  /** Cuántas filas puede tener. 0 = solo se edita el título. */
  max: number;
  /** Lleva bajada editable. */
  intro?: boolean;
  /** Una fila se puede destacar (el plan del medio). */
  destacable?: boolean;
  /** Una línea de ayuda arriba del panel. */
  ayuda?: string;
  /** Cómo se llama cada fila («Plan», «Tema»…). */
  fila: string;
}

// ——— Las secciones del rubro (extras.ts): «rubro-0», «rubro-1»… en el orden de su grupo. ———

const ESQUEMA_EXTRA: Record<Extra["tipo"], Omit<Esquema, "campos"> & { campos: Campo[] | ((x: Extra) => Campo[]) }> = {
  tarjetas: { fila: "Tarjeta", max: 6, intro: true, campos: [{ etiqueta: "Nombre", max: 40 }, { etiqueta: "En una línea", max: 120, largo: true }] },
  estilos: { fila: "Estilo", max: 8, intro: true, campos: [{ etiqueta: "Nombre", max: 30 }, { etiqueta: "En una línea", max: 100 }] },
  lista: { fila: "Punto", max: 10, intro: true, campos: [{ etiqueta: "Texto", max: 80 }] },
  linea: { fila: "Paso", max: 10, intro: true, campos: [{ etiqueta: "Cuándo", max: 20 }, { etiqueta: "Qué", max: 40 }, { etiqueta: "Detalle", max: 120, largo: true }] },
  semana: { fila: "Fila", max: 8, intro: true, ayuda: "Una fila por hora (o por comida). Deja «—» donde no hay nada.", campos: (x) => [{ etiqueta: "Hora", max: 14 }, ...("columnas" in x ? x.columnas : []).map((c) => ({ etiqueta: c, max: 24 }))] },
  precios: { fila: "Plan", max: 4, intro: true, destacable: true, ayuda: "Tus precios reales. Lo que incluye, separado por comas.", campos: [{ etiqueta: "Nombre", max: 30 }, { etiqueta: "Precio", max: 20, ejemplo: "USD 35" }, { etiqueta: "Por", max: 30, ejemplo: "al mes" }, { etiqueta: "Qué incluye", max: 160, largo: true, ejemplo: "Acceso libre, todas las clases" }] },
};

export function aBloque(x: Extra): Bloque {
  const base = { titulo: x.titulo, ...(x.intro ? { intro: x.intro } : {}), ...("nota" in x && x.nota ? { nota: x.nota } : {}) };
  switch (x.tipo) {
    case "tarjetas": case "estilos": return { ...base, filas: x.items.map(([a, b]) => [a, b]) };
    case "lista": return { ...base, filas: x.items.map((t) => [t]) };
    case "linea": return { ...base, filas: x.items.map((f) => [...f]) };
    case "semana": return { ...base, columnas: [...x.columnas], filas: x.filas.map(([f, cs]) => [f, ...cs]) };
    case "precios": return { ...base, filas: x.items.map((i) => [i.nombre, i.precio, i.detalle, i.incluye.join(", ")]), ...(x.items.findIndex((i) => i.destacado) >= 0 ? { destacado: x.items.findIndex((i) => i.destacado) } : {}) };
  }
}

function deBloque(base: Extra, b: Bloque): Extra {
  const comun = { titulo: b.titulo, intro: b.intro };
  const f = (r: string[], i: number) => r[i] ?? "";
  switch (base.tipo) {
    case "tarjetas": return { ...comun, tipo: "tarjetas", items: b.filas.map((r) => [f(r, 0), f(r, 1)]) };
    case "estilos": return { ...comun, tipo: "estilos", items: b.filas.map((r) => [f(r, 0), f(r, 1)]) };
    case "lista": return { ...comun, tipo: "lista", items: b.filas.map((r) => f(r, 0)) };
    case "linea": return { ...comun, tipo: "linea", items: b.filas.map((r) => [f(r, 0), f(r, 1), f(r, 2)]) };
    case "semana": { const cols = b.columnas?.length ? b.columnas : base.columnas; return { ...comun, tipo: "semana", nota: b.nota ?? "", columnas: cols, filas: b.filas.map((r) => [f(r, 0), cols.map((_, j) => f(r, j + 1) || "—")]) }; }
    case "precios": return { ...comun, tipo: "precios", nota: b.nota ?? "", items: b.filas.map((r, i) => ({ nombre: f(r, 0), precio: f(r, 1), detalle: f(r, 2), incluye: f(r, 3).split(/\s*[,·]\s*/).filter(Boolean), destacado: i === b.destacado })) };
  }
}

/** Las secciones del rubro de este negocio, ya con lo que el cliente escribió. `ejemplo`: todavía son las de muestra. */
export function extrasDe(c: Pick<ContenidoMuestra, "rubro" | "bloques">): { id: string; x: Extra; ejemplo: boolean }[] {
  return (EXTRAS[grupoDe(c.rubro)] ?? []).map((base, i) => {
    const id = `rubro-${i}`;
    const suyo = c.bloques?.[id];
    return { id, x: suyo ? deBloque(base, suyo) : base, ejemplo: !suyo };
  });
}

// ——— Las secciones propias de cada plantilla (sistema/189–193). ———

const fila1 = (xs: string[]) => xs.map((x) => [x]);

/** Qué llevar a la primera reunión según el área (Toga): solo arma el ejemplo; después el abogado lo cambia. */
function carpetaDe(area: string): string[] {
  const a = area.toLowerCase();
  if (/famil|divorc|aliment|custodia|herencia|sucesi/.test(a)) return ["Su cédula", "Partidas de matrimonio o de nacimiento de los hijos", "Lo que ya le hayan notificado y su fecha", "Una lista de bienes o gastos si aplica"];
  if (/labor|trabaj|despid|empleo/.test(a)) return ["Su cédula", "Contrato o roles de pago", "Aviso de salida o liquidación si hay", "Fechas de ingreso y salida"];
  if (/penal|delit|denunc/.test(a)) return ["Su cédula", "La denuncia o la notificación", "Nombres de testigos si hay", "Cualquier prueba: fotos o mensajes"];
  if (/tribut|sri|impuest|contab/.test(a)) return ["RUC y cédula", "Las notificaciones del SRI", "Declaraciones de los últimos años", "Facturas o comprobantes relacionados"];
  if (/societ|empres|mercantil|corporat/.test(a)) return ["RUC", "Escritura de constitución", "Nombramientos vigentes", "El contrato o documento en discusión"];
  if (/civil|contrat|inmobil|propiedad|arriend/.test(a)) return ["Su cédula", "El contrato o la escritura", "Mensajes o cartas con la otra parte", "Pagos o recibos relacionados"];
  return ["Su cédula", "Los documentos relacionados", "Lo que le hayan notificado y su fecha", "Sus preguntas anotadas"];
}

type Idea = { esquema: Esquema; porDefecto: (c: Pick<ContenidoMuestra, "rubro" | "servicios">) => Bloque };

/** Quién atiende, de ejemplo (sistema/204): una persona inventada por rubro, sin foto (va su inicial), hasta que el cliente
 *  pone a su gente. Nombre, qué hace y su formación: es lo que el Jurado echaba de menos («falta la persona detrás»). */
const EQUIPO_EJEMPLO: Record<Grupo, string[][]> = {
  odontologia: [["Dra. Carolina Vélez", "Odontóloga · Ortodoncia", "Doce años cuidando sonrisas de familias enteras. Explica cada paso antes de empezar y no apura a nadie."]],
  psicologia: [["Ps. María José Andrade", "Psicóloga clínica", "Máster en terapia cognitivo-conductual. Acompaña ansiedad, duelos y temas de pareja, a tu ritmo y sin juicios."]],
  yoga: [["Daniela Ordóñez", "Profesora · Pilates reformer", "Certificada en pilates clínico. Corrige con paciencia y lleva la cuenta de tu avance."], ["Mateo Crespo", "Yoga y movilidad", "Diez años enseñando yoga. Sus clases de la tarde son las más pedidas."]],
  spa: [["Valeria Andrade", "Cosmetóloga · Faciales", "Diez años leyendo pieles. Te explica qué usa y por qué."], ["Sofía Peña", "Masajista", "Manos firmes y mucha calma. Ajusta la presión a lo que pidas."]],
  dermatologia: [["Dra. Elena Palacios", "Dermatóloga", "Especialista en piel sensible, acné y manchas. Te dice qué funciona y qué no hace falta comprar."]],
  pediatria: [["Dr. Andrés Cordero", "Pediatra", "Les explica a los papás con calma y a los niños con juegos. Conoce a cada familia por su nombre."]],
  fisioterapia: [["Lcda. Paula Ortiz", "Fisioterapeuta deportiva", "Diez años recuperando espaldas, rodillas y lesiones de deportistas, con ejercicios que puedes hacer en casa."]],
  medicina: [["Dr. Felipe Calle", "Medicina familiar", "Atiende a toda la familia, de los abuelos a los nietos, y te explica las cosas claras."]],
  guarderia: [["Lcda. Daniela Peña", "Directora · Educación inicial", "Cuida que cada niño llegue feliz y se vaya con algo nuevo aprendido."], ["Lcda. Sofía Rojas", "Sala Caminantes", "Juego, música y primeras palabras, con paciencia."]],
  gimnasio: [["Mateo Rivera", "Entrenador · Fuerza", "Certificado en entrenamiento funcional. Arma tu plan desde el primer día y corrige cada movimiento."], ["Sofía Merchán", "Entrenadora · HIIT y spinning", "Clases que se sienten, sin que nadie se quede atrás."]],
  comida: [["Diego Jara", "Cocinero y dueño", "Empezó con una plancha en una feria. Hoy sigue haciendo cada pedido al momento."]],
  restaurante: [["Valeria Ochoa", "Chef y dueña", "Cocina de producto: trabaja con agricultores de la zona y cambia la carta con la temporada."]],
  barberia: [["Kevin Morales", "Barbero · Degradados", "Ocho años en la silla. Su especialidad: fades limpios y barba con navaja."], ["Sebastián Loja", "Barbero · Clásicos", "Cortes de tijera y afeitado a la antigua."]],
  belleza: [["Gabriela Sarmiento", "Estilista · Color", "Formada en colorimetría. Encuentra el tono que te queda, no el que está de moda."], ["Camila Ruiz", "Uñas y cejas", "Detalle, paciencia y diseños a tu medida."]],
  legal: [["Ab. Juan Pablo Vega", "Socio · Familia y herencias", "Quince años llevando casos de familia. Honorarios claros desde la primera reunión."], ["Ab. Lucía Arévalo", "Laboral y contratos", "Revisa su caso con usted, sin términos que no se entienden."]],
  taller: [["Luis Guamán", "Maestro soldador", "Veinte años de oficio en estructuras, puertas y rejas. Mide dos veces y corta una."]],
  tienda: [["Camila Vega", "Dueña", "Elige cada cosa que entra a la tienda y te dice cuál te conviene, aunque sea la más barata."]],
  hospedaje: [["Rosa y Martín", "Dueños de casa", "Reciben a cada huésped en persona y saben a dónde mandarte según lo que te guste."]],
  veterinaria: [["Dra. Paula Ordóñez", "Médica veterinaria", "Atiende perros y gatos con paciencia. Te explica todo antes de hacer nada."]],
  inmobiliaria: [["Andrés Moscoso", "Asesor inmobiliario", "Conoce la ciudad calle por calle. Te muestra solo lo que calza con lo que buscas."]],
  cursos: [["Daniela Crespo", "Profesora", "Enseña desde cero y con ejemplos. Nadie se queda atrás en su clase."]],
  domicilio: [["Jorge Pauta", "Técnico", "Quince años arreglando casas. Te dice el precio antes de tocar nada."]],
  general: [["Ana Torres", "Fundadora", "Empezó este negocio para hacer las cosas bien y sigue atendiendo en persona."]],
};

export const IDEAS: Record<string, Idea> = {
  empezar: {
    esquema: { fila: "Tema", max: 8, ayuda: "Lo que la persona toca, el mensaje que se arma y lo que la web le responde.", campos: [{ etiqueta: "Tema", max: 40 }, { etiqueta: "Lo que dice el mensaje", max: 120, largo: true }, { etiqueta: "Lo que le responde la web", max: 160, largo: true }] },
    porDefecto: () => ({ titulo: "¿Qué te trae por aquí?", filas: [
      ["Ansiedad", "Últimamente siento mucha ansiedad", "La ansiedad se puede trabajar. No necesitas explicarlo todo en el primer mensaje."],
      ["Tristeza que no se va", "Hace un tiempo me siento triste y sin ganas", "Sentirte así no es debilidad. Es una buena razón para hablar con alguien."],
      ["Estrés", "El estrés me está superando", "Hacer una pausa también se aprende. Empezamos por entender qué te pesa más."],
      ["Mi relación de pareja", "Quisiera trabajar temas de pareja", "Pueden venir juntos, o puedes empezar tú."],
      ["Un duelo", "Estoy pasando por una pérdida", "No hay una forma correcta de vivir un duelo. Te acompañamos a tu ritmo."],
      ["No sé bien qué me pasa", "No sé bien qué me pasa, pero quisiera hablar con alguien", "No hace falta saberlo. Para eso es la primera conversación."],
    ] }),
  },
  proximo: {
    esquema: { fila: "Cada cuánto", max: 4, ayuda: "Los estilos salen de tu sección «Estilos» (o de tus servicios). Aquí, cada cuántas semanas.", campos: [{ etiqueta: "Semanas", max: 2, ejemplo: "3" }] },
    porDefecto: () => ({ titulo: "Tu próximo corte", filas: fila1(["2", "3", "4"]) }),
  },
  semana: {
    esquema: { fila: "Objetivo", max: 5, ayuda: "Las clases salen de tu «Horario de clases». Aquí, para qué le sirve cada una.", campos: [{ etiqueta: "Objetivo", max: 30 }, { etiqueta: "Clases que le sirven, separadas por comas", max: 120, largo: true }] },
    porDefecto: () => ({ titulo: "Arma tu semana", filas: [["Bajar de peso", "HIIT, Spinning, Funcional"], ["Ganar fuerza", "Fuerza, Box, Funcional"], ["Moverme mejor", "Movilidad, Funcional"], ["Empezar de cero", "Funcional, Movilidad, Spinning"]] }),
  },
  crece: {
    esquema: { fila: "Etapa", max: 6, ayuda: "Hasta qué edad (en años) va cada etapa, de menor a mayor.", campos: [{ etiqueta: "Hasta (años)", max: 2, ejemplo: "3" }, { etiqueta: "Qué le toca", max: 40 }, { etiqueta: "Detalle", max: 120, largo: true }] },
    porDefecto: (c) => grupoDe(c.rubro) === "guarderia"
      ? { titulo: "¿En qué sala estaría?", filas: [["1", "Sala Bebés", "Cuidado uno a uno, siestas a su ritmo."], ["2", "Sala Caminantes", "Primeros pasos, juego y palabras."], ["3", "Sala Exploradores", "Colores, música y mucha curiosidad."], ["6", "Sala Prekínder", "Listos para la escuela, jugando."]] }
      : { titulo: "¿Cuándo le toca su control?", filas: [["1", "Cada mes", "Peso, talla, desarrollo y vacunas al día."], ["3", "Cada tres meses", "Lenguaje, alimentación y sueño."], ["6", "Cada seis meses", "Crecimiento, visión y preparación para la escuela."], ["13", "Una vez al año", "Control completo y certificado escolar."]] },
  },
  reunion: {
    esquema: { fila: "Área", max: 8, ayuda: "Cada área y lo que conviene traer a la primera reunión, separado por comas.", campos: [{ etiqueta: "Área", max: 40 }, { etiqueta: "Qué traer, separado por comas", max: 160, largo: true }] },
    porDefecto: (c) => ({ titulo: "Llegue con todo lo que hace falta.", filas: (c.servicios.length ? c.servicios : ["Consulta"]).slice(0, 8).map((a) => [a, carpetaDe(a).join(", ")]) }),
  },
  arma: { esquema: { fila: "Momento", max: 5, campos: [{ etiqueta: "Momento", max: 24, ejemplo: "En la tarde" }] }, porDefecto: () => ({ titulo: "Arma tu visita.", filas: fila1(["En la mañana", "En la tarde", "El sábado"]) }) },
  reservar: { esquema: { fila: "Ocasión", max: 6, ayuda: "La primera es la de siempre: no se menciona en el mensaje.", campos: [{ etiqueta: "Ocasión", max: 24 }] }, porDefecto: () => ({ titulo: "Reserva tu mesa.", filas: fila1(["Cena", "Cumpleaños", "Aniversario", "Negocios"]) }) },
  orden: { esquema: { fila: "Lugar", max: 5, campos: [{ etiqueta: "Lugar", max: 24 }] }, porDefecto: () => ({ titulo: "Llena tu orden de trabajo.", filas: fila1(["Casa", "Oficina", "Local"]) }) },
  equipo: {
    esquema: { fila: "Persona", max: 6, intro: true, ayuda: "Quién atiende: con nombre, qué hace y su formación. Una foto de frente da confianza; sin foto va su inicial.", campos: [{ etiqueta: "Nombre", max: 40, ejemplo: "Dra. Ana Pérez" }, { etiqueta: "Qué hace", max: 60, ejemplo: "Odontóloga · Ortodoncia" }, { etiqueta: "Formación y experiencia", max: 160, largo: true }, { etiqueta: "Foto", max: 160, foto: true }] },
    porDefecto: (c) => ({ titulo: TEXTOS[grupoDe(c.rubro)].equipo.titulo, nota: "Equipo de ejemplo", filas: EQUIPO_EJEMPLO[grupoDe(c.rubro)].map((f) => [...f, ""]) }),
  },
  // «¿Cómo está tu piel?» de Rocío (sistema/210): se toca cómo se siente la piel y la web propone un tratamiento.
  piel: {
    esquema: { fila: "Cómo se siente", max: 6, ayuda: "Lo que la persona toca, el tratamiento que le propones y por qué.", campos: [{ etiqueta: "Cómo se siente la piel", max: 32 }, { etiqueta: "Tratamiento que propones", max: 48 }, { etiqueta: "Por qué", max: 140, largo: true }] },
    porDefecto: () => ({ titulo: "¿Cómo está tu piel hoy?", filas: [
      ["Tirante y seca", "Facial de hidratación profunda", "Le devolvemos el agua que perdió y sales con la piel suave al tacto."],
      ["Brillosa", "Limpieza facial profunda", "Abrimos y limpiamos los poros sin resecar, para que el brillo no vuelva en dos horas."],
      ["Sensible o roja", "Facial calmante", "Productos suaves, sin perfume, y frío para bajar la rojez."],
      ["Con manchas", "Plan para manchas", "Varias sesiones cortas y protector diario. Te decimos cuánto tarda antes de empezar."],
      ["Cansada", "Ritual de luz", "Masaje facial, exfoliación suave y una mascarilla que se nota al salir."],
    ] }),
  },
  // «Encuentra tu clase» de Pausa (sistema/211): se toca lo que se busca y la web propone la clase y su horario.
  clase: {
    esquema: { fila: "Lo que busca", max: 6, ayuda: "Lo que la persona toca, la clase que le propones, cuándo es y por qué.", campos: [{ etiqueta: "Lo que busca", max: 28 }, { etiqueta: "Clase", max: 40 }, { etiqueta: "Cuándo", max: 48 }, { etiqueta: "Por qué", max: 140, largo: true }] },
    porDefecto: () => ({ titulo: "Encuentra tu clase.", filas: [
      ["Fuerza", "Pilates reformer", "Lunes, miércoles y viernes · 7:00 y 18:00", "Trabaja todo el cuerpo con resistencia, sin impacto en las rodillas."],
      ["Flexibilidad", "Yoga flow", "Martes y jueves · 7:00 y 19:00", "Movimiento con la respiración; cada semana llegas un poco más lejos."],
      ["Calma", "Yoga suave y meditación", "Miércoles · 19:30", "Una hora lenta para bajar el ritmo del día."],
      ["Postura", "Mat pilates", "Martes y jueves · 12:30", "Fortalece el centro y la espalda; ideal si pasas el día sentada."],
      ["Empezar desde cero", "Clase de prueba", "Sábado · 9:00", "Grupo de principiantes: conoces el estudio y te decimos por dónde seguir."],
    ] }),
  },
  antojo: { esquema: { fila: "", max: 0, ayuda: "Los platos salen de tus servicios." , campos: [] }, porDefecto: () => ({ titulo: "¿No sabes qué pedir?", filas: [] }) },
};

/** El bloque de una sección propia de la plantilla: el del cliente o el de ejemplo. */
export function bloqueDe(c: Pick<ContenidoMuestra, "rubro" | "servicios" | "bloques">, id: string): Bloque {
  return c.bloques?.[id] ?? IDEAS[id]?.porDefecto(c) ?? { titulo: "", filas: [] };
}

/** Qué se edita de una sección de listas (o undefined si no es una). */
export function esquemaDe(c: Pick<ContenidoMuestra, "rubro">, id: string): Esquema | undefined {
  if (IDEAS[id]) return IDEAS[id]!.esquema;
  const m = /^rubro-(\d+)$/.exec(id);
  const base = m ? EXTRAS[grupoDe(c.rubro)]?.[Number(m[1])] : undefined;
  if (!base) return undefined;
  const e = ESQUEMA_EXTRA[base.tipo];
  return { ...e, campos: typeof e.campos === "function" ? e.campos(base) : e.campos };
}

/** El bloque que se edita, sea del rubro o propio. */
export function bloqueEditable(c: Pick<ContenidoMuestra, "rubro" | "servicios" | "bloques">, id: string): Bloque {
  if (IDEAS[id]) return bloqueDe(c, id);
  const e = extrasDe(c).find((x) => x.id === id);
  return c.bloques?.[id] ?? (e ? aBloque(e.x) : { titulo: "", filas: [] });
}

/** Sigue siendo el de ejemplo y lo dice (precios, horarios): conviene que el cliente lo cambie. */
export const sigueDeEjemplo = (c: Pick<ContenidoMuestra, "rubro" | "servicios" | "bloques">, id: string) => !c.bloques?.[id] && !!bloqueEditable(c, id).nota;

/** El horario de clases del gimnasio (su sección «Horario de clases»), por día: mañana (antes de las 12) y noche. */
export function clasesPorDia(c: Pick<ContenidoMuestra, "rubro" | "bloques">): { dias: string[]; manana: string[][]; noche: string[][] } | undefined {
  const s = extrasDe(c).map((e) => e.x).find((x): x is Extract<Extra, { tipo: "semana" }> => x.tipo === "semana" && /clase/i.test(x.titulo));
  if (!s) return undefined;
  const vacia = (t: string) => !t || /^[—-]$/.test(t.trim());
  const de = (antes: boolean) => s.columnas.map((_, d) => s.filas.filter(([h]) => (Number.parseInt(h, 10) < 12) === antes).map(([, cs]) => cs[d] ?? "").filter((t) => !vacia(t)));
  return { dias: s.columnas, manana: de(true), noche: de(false) };
}

/** Los estilos de su sección del rubro (barbería, belleza), si tiene. */
export const estilosDe = (c: Pick<ContenidoMuestra, "rubro" | "bloques">) => extrasDe(c).map((e) => e.x).find((x) => x.tipo === "estilos")?.items.map(([n]) => n).filter(Boolean);
