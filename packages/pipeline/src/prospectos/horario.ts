// El horario en Cuenca (sistema/138 y 149), sin nada del servidor: también lo usa la portada viva en el navegador.

/** El día de la semana en Cuenca, lunes = 0. */
export const diaCuenca = (ahora: Date) => (new Date(ahora.toLocaleString("en-US", { timeZone: "America/Guayaquil" })).getDay() + 6) % 7;

const DIAS_SEMANA = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"];
/** Las horas de hoy en Cuenca según el horario agrupado («Lunes a viernes», «9:00 – 18:00»). Un día que no aparece está cerrado (sistema/138). */
export function hoySegun(horario: [string, string][], ahora = new Date()): string {
  const hoy = diaCuenca(ahora);
  const limpio = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  for (const [dias, horas] of horario) {
    const t = limpio(dias);
    if (/todos los dias|toda la semana|lunes a domingo/.test(t)) return horas;
    const r = t.match(/(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\s+a\s+(lunes|martes|miercoles|jueves|viernes|sabado|domingo)/);
    if (r && hoy >= DIAS_SEMANA.indexOf(r[1]!) && hoy <= DIAS_SEMANA.indexOf(r[2]!)) return horas;
    if (!r && t.split(/[^a-z]+/).includes(DIAS_SEMANA[hoy]!)) return horas;
  }
  return "Cerrado";
}

/** Las franjas de unas horas, en minutos del día: «9:00 – 13:00 y 15:00 – 19:00» → [[540, 780], [900, 1140]] (sistema/149). */
export function franjas(horas: string): [number, number][] {
  if (/24 horas/i.test(horas)) return [[0, 1440]];
  const min = (h: string, m: string, ampm?: string) => {
    let x = Number(h) % 24;
    const t = (ampm ?? "").replace(/[^ap]/gi, "").toLowerCase();
    if (t === "p" && x < 12) x += 12;
    if (t === "a" && x === 12) x = 0;
    return x * 60 + Number(m);
  };
  const out: [number, number][] = [];
  const re = /(\d{1,2})[:.](\d{2})\s*([ap]\.?\s*m\.?)?\s*[–-]\s*(\d{1,2})[:.](\d{2})\s*([ap]\.?\s*m\.?)?/gi;
  for (const m of horas.matchAll(re)) {
    const a = min(m[1]!, m[2]!, m[3] ?? m[6]), b0 = min(m[4]!, m[5]!, m[6]);
    const b = b0 <= a ? 1440 : b0; // pasa de la medianoche: hasta la medianoche
    out.push([a, b]);
  }
  return out;
}

const hora = (m: number) => (m >= 1440 ? "medianoche" : `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`);
const NOMBRE_DIA = ["el lunes", "el martes", "el miércoles", "el jueves", "el viernes", "el sábado", "el domingo"];

/** ¿Está abierto ahora, en Cuenca? Para la portada viva (sistema/149): «Abierto ahora · cierra a las 19:00», «Abre hoy a las
 *  15:00», «Cerrado · abre mañana a las 9:00». Sin horario que se pueda leer, undefined. */
export function estadoAhora(horario: [string, string][], ahora = new Date()): { abierto: boolean; texto: string } | undefined {
  const local = new Date(ahora.toLocaleString("en-US", { timeZone: "America/Guayaquil" }));
  const m = local.getHours() * 60 + local.getMinutes();
  const hoy = franjas(hoySegun(horario, ahora));
  const ya = hoy.find(([a, b]) => a <= m && m < b);
  if (ya) {
    if (ya[0] === 0 && ya[1] === 1440) return { abierto: true, texto: "Abierto ahora · las 24 horas" };
    const falta = ya[1] - m;
    return { abierto: true, texto: falta <= 60 ? `Abierto ahora · cierra en ${falta} min` : `Abierto ahora · cierra a las ${hora(ya[1])}` };
  }
  const luego = hoy.find(([a]) => a > m);
  if (luego) {
    const falta = luego[0] - m;
    return { abierto: false, texto: falta <= 60 ? `Cerrado · abre en ${falta} min` : `Abre hoy a las ${hora(luego[0])}` };
  }
  for (let d = 1; d <= 7; d++) {
    const otro = new Date(ahora.getTime() + d * 86_400_000);
    const f = franjas(hoySegun(horario, otro));
    if (f.length) return { abierto: false, texto: `Cerrado · abre ${d === 1 ? "mañana" : NOMBRE_DIA[diaCuenca(otro)]} a las ${hora(f[0]![0])}` };
  }
  return undefined;
}

