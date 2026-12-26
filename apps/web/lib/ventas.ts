// Cómo se muestran las ventas en el estudio (sistema/234): fechas en palabras y dinero con formato de Ecuador.
import { hoyEcuador } from "@anonymo/pipeline";

export const usd = (n: number) => `$${n.toLocaleString("es-EC", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
/** «hoy», «mañana», «ayer», «jue 8 ene»: una fecha AAAA-MM-DD dicha como la diría una persona. */
export function diaCorto(fecha: string, hoy = hoyEcuador()): string {
  const d = Math.round((Date.parse(`${fecha}T12:00:00Z`) - Date.parse(`${hoy}T12:00:00Z`)) / 86400000);
  if (d === 0) return "hoy"; if (d === 1) return "mañana"; if (d === -1) return "ayer";
  const f = new Date(`${fecha}T12:00:00Z`);
  return `${DIAS[f.getUTCDay()]} ${f.getUTCDate()} ${MESES[f.getUTCMonth()]}`;
}
export const atrasada = (fecha: string | undefined, hoy = hoyEcuador()) => !!fecha && fecha < hoy;
export const NOMBRE_SOCIO = { jay: "Jay", luna: "Luna" } as const;
