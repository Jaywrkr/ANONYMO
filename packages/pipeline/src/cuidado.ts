// Cuidar a los clientes (sistema/152): lo que hace que su mensualidad se sienta. Cada mes, su informe con un consejo; antes
// de cada feriado o fecha fuerte de Ecuador, un aviso listo para su web; y lo que tiene pendiente (preguntas sin responder,
// turnos pedidos). Hoy se manda con un toque por WhatsApp; con la API de WhatsApp Business, se podrá mandar solo.
import { guardarEstadoMiWeb, leerMiWeb, type EstadoMiWeb } from "./miweb.ts";
import { nombreDelMes, type resumenVisitas } from "./visitas.ts";

export interface Fecha { clave: string; nombre: string; dia: Date; tipo: "feriado" | "comercial" }

/** Domingo de Pascua (algoritmo de Meeus), a mediodía UTC para no cruzar de día en Ecuador. */
function pascua(a: number) {
  const b = a % 19, c = Math.floor(a / 100), d = a % 100, e = Math.floor(c / 4), f = c % 4, g = Math.floor((c + 8) / 25), h = Math.floor((c - g + 1) / 3);
  const i = (19 * b + c - e - h + 15) % 30, k = Math.floor(d / 4), l = d % 4, m = (32 + 2 * f + 2 * k - i - l) % 7, n = Math.floor((b + 11 * i + 22 * m) / 451);
  const mes = Math.floor((i + m - 7 * n + 114) / 31), dia = ((i + m - 7 * n + 114) % 31) + 1;
  return new Date(Date.UTC(a, mes - 1, dia, 12));
}
const dia = (a: number, m: number, d: number) => new Date(Date.UTC(a, m - 1, d, 12));
const mas = (x: Date, n: number) => new Date(x.getTime() + n * 86_400_000);
/** El n-ésimo domingo de un mes (Día de la Madre: 2.º de mayo; del Padre: 3.º de junio). */
const domingo = (a: number, m: number, n: number) => { const p = dia(a, m, 1); return mas(p, ((7 - p.getUTCDay()) % 7) + (n - 1) * 7); };

/** Los feriados nacionales y de Cuenca, y las fechas que mueven ventas, de un año. */
export function fechasDelAnio(a: number): Fecha[] {
  const p = pascua(a);
  const f = (clave: string, nombre: string, d: Date, tipo: Fecha["tipo"] = "feriado"): Fecha => ({ clave: `${clave}-${a}`, nombre, dia: d, tipo });
  return [
    f("anio-nuevo", "Año Nuevo", dia(a, 1, 1)),
    f("san-valentin", "San Valentín", dia(a, 2, 14), "comercial"),
    f("carnaval", "Carnaval", mas(p, -48)),
    f("viernes-santo", "Viernes Santo", mas(p, -2)),
    f("trabajo", "el Día del Trabajo", dia(a, 5, 1)),
    f("madre", "el Día de la Madre", domingo(a, 5, 2), "comercial"),
    f("pichincha", "la Batalla de Pichincha", dia(a, 5, 24)),
    f("padre", "el Día del Padre", domingo(a, 6, 3), "comercial"),
    f("primer-grito", "el Primer Grito de Independencia", dia(a, 8, 10)),
    f("guayaquil", "la Independencia de Guayaquil", dia(a, 10, 9)),
    f("difuntos", "el Día de Difuntos", dia(a, 11, 2)),
    f("cuenca", "la Independencia de Cuenca", dia(a, 11, 3)),
    f("navidad", "Navidad", dia(a, 12, 25)),
  ].sort((x, y) => x.dia.getTime() - y.dia.getTime());
}

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
export const fechaBonita = (d: Date) => `el ${DIAS[d.getUTCDay()]} ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}`;

/** La próxima fecha en los próximos `dias` (14 por defecto): el momento de proponerle un aviso. */
export function proximaFecha(ahora = new Date(), dias = 14): (Fecha & { faltan: number }) | undefined {
  const hoy = new Date(ahora.toLocaleString("en-US", { timeZone: "America/Guayaquil" }));
  const h = dia(hoy.getFullYear(), hoy.getMonth() + 1, hoy.getDate());
  for (const x of [...fechasDelAnio(hoy.getFullYear()), ...fechasDelAnio(hoy.getFullYear() + 1)]) {
    const faltan = Math.round((x.dia.getTime() - h.getTime()) / 86_400_000);
    if (faltan >= 0 && faltan <= dias) return { ...x, faltan };
  }
  return undefined;
}

/** El aviso para su web y el mensaje para proponérselo. En un feriado se pregunta si abre; en una fecha comercial, se invita. */
export function avisoDeTemporada(f: Fecha, negocio: string) {
  const cuando = fechaBonita(f.dia);
  const aviso = f.tipo === "feriado" ? `Por ${f.nombre}, ${cuando}: atención especial. Escríbenos para confirmar.` : `Se viene ${f.nombre} (${cuando}). ¡Te esperamos!`;
  const mensaje = f.tipo === "feriado"
    ? `Hola ${negocio}, se viene ${f.nombre} (${cuando}). ¿Van a atender ese día? Si quieres, les ponemos un aviso arriba de su web para que sus clientes lo sepan.`
    : `Hola ${negocio}, se viene ${f.nombre} (${cuando}), una buena fecha para vender. ¿Quieren que pongamos un aviso o una promo arriba de su web? Nos dicen el texto y queda listo hoy.`;
  return { aviso: aviso.slice(0, 90), mensaje };
}

type Resumen = ReturnType<typeof resumenVisitas>;

/** Un consejo concreto según cómo le fue y cómo está su web. Uno solo: el que más mueve. */
export function consejoDelMes(r: Resumen, web: { fotosDeEjemplo: boolean; sinRespuesta: number; horarioDeEjemplo: boolean }) {
  if (web.sinRespuesta > 0) return `Tu asistente no supo responder ${web.sinRespuesta} ${web.sinRespuesta === 1 ? "pregunta" : "preguntas"}: respóndelas en tu panel y la próxima vez lo hará solo.`;
  if (web.fotosDeEjemplo) return "Sube fotos de tu local y de tu equipo: las webs con fotos propias reciben más mensajes.";
  if (web.horarioDeEjemplo) return "Confírmanos tu horario: así tu web dice si estás abierto ahora.";
  if (r.visita >= 20 && r.conversion < 3) return "Mucha gente entra pero pocos escriben: probemos una promo o un aviso arriba de tu web.";
  if (r.visita < 20) return "Comparte el enlace de tu web en tu Instagram y en tu estado de WhatsApp: es la forma más rápida de que llegue más gente.";
  return "Pide reseñas a tus clientes contentos con el código QR de tu panel: es lo que más pesa en Google.";
}

/** El mensaje del informe del mes, listo para mandar por WhatsApp. */
export function mensajeInforme(negocio: string, mes: string, r: Resumen, consejo: string, panel?: string) {
  const comparar = r.antes && r.antes.visita ? ` (${r.visita >= r.antes.visita ? "+" : ""}${Math.round(((r.visita - r.antes.visita) / r.antes.visita) * 100)} % que el mes anterior)` : "";
  const lineas = [
    `Hola ${negocio}, este es el resumen de su web en ${nombreDelMes(mes)}:`,
    `• ${r.visita} ${r.visita === 1 ? "visita" : "visitas"}${comparar}`,
    `• ${r.whatsapp} les escribieron por WhatsApp${r.llamada ? ` y ${r.llamada} llamaron` : ""}`,
    ...(r.pregunta ? [`• ${r.pregunta} ${r.pregunta === 1 ? "pregunta" : "preguntas"} a su asistente`] : []),
    "",
    `Un consejo para este mes: ${consejo}`,
    ...(panel ? ["", `Su panel: ${panel}`] : []),
  ];
  return lineas.join("\n");
}

/** Anota que ya se hizo algo del cuidado («informe:2026-11», «temporada:navidad-2026»), para no repetirlo.
 *  La web la llama dentro de conNube, como los demás cambios de una web. */
export function marcarCuidado(id: string, clave: string, quien: "jay" | "luna"): EstadoMiWeb {
  if (!/^(informe:\d{4}-\d{2}|temporada:[a-z-]+-\d{4}|google:(consola|perfil))$/.test(clave)) throw new Error("No se reconoce qué marcar.");
  const e = leerMiWeb(id);
  if (!e) throw new Error("Esta web no existe.");
  const hecho = { ...(e.cuidado ?? {}), [clave]: { cuando: new Date().toISOString(), quien } };
  // Solo lo de los últimos 24: no crece sin fin.
  // Lo de Google (sistema/161) se hace una vez y se guarda siempre; lo demás, solo lo de los últimos 24.
  const fijos = Object.entries(hecho).filter(([k]) => k.startsWith("google:"));
  e.cuidado = Object.fromEntries([...fijos, ...Object.entries(hecho).filter(([k]) => !k.startsWith("google:")).sort((a, b) => b[1].cuando.localeCompare(a[1].cuando)).slice(0, 24)]);
  guardarEstadoMiWeb(id, e);
  return e;
}
