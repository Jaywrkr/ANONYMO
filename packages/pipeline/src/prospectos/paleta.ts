// Los colores de cada muestra (sistema/85). Regla de Jay: se respeta el color del negocio; si no se sabe, va el de su rubro.
// De dónde sale el color del negocio: el que Jay pone a mano, o el que su web declara (theme-color) o más usa en su CSS.
// De un solo color sale la paleta completa de cada plantilla, con contraste comprobado para que el texto siempre se lea.
import type { PlantillaMuestra, Prospecto } from "./tipos.ts";

export type Tono = "salud" | "legal" | "belleza" | "otro";

export interface Paleta {
  /** El papel: el fondo donde va el contenido. */
  fondo: string;
  tinta: string;
  /** El color de la marca. */
  bloque: string;
  sobreBloque: string;
  /** El color que salta: botones y sellos. */
  acento: string;
  sobreAcento: string;
  suave: string;
  texto: string;
  linea: string;
  /** Los tres colores del cielo que hace de imagen mientras el negocio no sube sus fotos. */
  cielo: [string, string, string];
}

/** El color de cada rubro cuando no se conoce el del negocio. */
export const COLOR_RUBRO: Record<Tono, string> = { salud: "#0B5D5A", legal: "#172B5E", belleza: "#7A1E46", otro: "#1E3FCF" };

export const colorValido = (c: unknown): c is string => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c);

function aHsl(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hsl(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360; s = Math.min(1, Math.max(0, s)); l = Math.min(1, Math.max(0, l));
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return "#" + [r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, "0")).join("").toUpperCase();
}
const luz = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f((n >> 16) & 255) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255);
};
/** Contraste WCAG entre dos colores (1 a 21). */
export const contraste = (a: string, b: string) => { const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
/** De dos textos posibles, el que mejor se lee sobre ese fondo. */
const sobre = (fondo: string, claro: string, oscuro: string) => (contraste(fondo, claro) >= contraste(fondo, oscuro) ? claro : oscuro);

/** Un color sirve de marca si tiene color de verdad: ni blanco, ni negro, ni gris. */
export function esColorDeMarca(hex: string) {
  if (!colorValido(hex)) return false;
  const [, s, l] = aHsl(hex);
  return s >= 0.18 && l >= 0.08 && l <= 0.92;
}

/** El color de marca que se ve en el HTML de su web: el theme-color o, si no, el que más repite su CSS. */
export function colorEnHtml(html: string): string | undefined {
  const largo = (c: string) => (c.length === 4 ? "#" + [...c.slice(1)].map((x) => x + x).join("") : c).toUpperCase();
  const tema = html.match(/<meta[^>]+name=["'](?:theme-color|msapplication-TileColor)["'][^>]+content=["'](#[0-9a-f]{3}(?:[0-9a-f]{3})?)["']/i)?.[1];
  if (tema && esColorDeMarca(largo(tema))) return largo(tema);
  const cuenta = new Map<string, number>();
  for (const m of html.matchAll(/(?:background(?:-color)?|color|fill|border-color|--[\w-]+)\s*:\s*(#[0-9a-f]{6}|#[0-9a-f]{3})\b/gi)) {
    const c = largo(m[1]!);
    if (esColorDeMarca(c)) cuenta.set(c, (cuenta.get(c) ?? 0) + 1);
  }
  const [mejor] = [...cuenta].sort((a, b) => b[1] - a[1]);
  return mejor && mejor[1] >= 3 ? mejor[0] : undefined;
}

/** El color de este negocio, y de dónde salió. */
export type OrigenColor = "cliente" | "mano" | "web" | "rubro";
export function colorDe(p: Pick<Prospecto, "color" | "colorCliente" | "revision">, tono: Tono): { color: string; origen: OrigenColor } {
  if (p.colorCliente && esColorDeMarca(p.colorCliente)) return { color: p.colorCliente.toUpperCase(), origen: "cliente" };
  if (p.color && esColorDeMarca(p.color)) return { color: p.color.toUpperCase(), origen: "mano" };
  const deWeb = p.revision?.estado === "ok" ? p.revision.color : undefined;
  if (deWeb && esColorDeMarca(deWeb)) return { color: deWeb, origen: "web" };
  return { color: COLOR_RUBRO[tono], origen: "rubro" };
}

/** Las paletas afinadas a mano de «Color» y «Sereno» para el color de cada rubro (sistema/84). */
const AFINADAS: Partial<Record<PlantillaMuestra, Record<Tono, Paleta>>> = {
  grafico: {
    salud: { fondo: "#F3FAF7", tinta: "#07302F", bloque: "#0B5D5A", sobreBloque: "#E9FFF8", acento: "#FFD23F", sobreAcento: "#07302F", suave: "#D6F0E7", texto: "#3F5F5C", linea: "#07302F22", cielo: ["#9FF0D2", "#16A39A", "#FFE48A"] },
    legal: { fondo: "#F4F5F8", tinta: "#0F1B38", bloque: "#172B5E", sobreBloque: "#EEF2FF", acento: "#F2B84B", sobreAcento: "#0F1B38", suave: "#DCE2F2", texto: "#47506A", linea: "#0F1B3822", cielo: ["#9DB4FF", "#2B48A8", "#F7D38A"] },
    belleza: { fondo: "#FFF5F1", tinta: "#3A0F23", bloque: "#7A1E46", sobreBloque: "#FFECE6", acento: "#FFB38A", sobreAcento: "#3A0F23", suave: "#FBDDD6", texto: "#6E4553", linea: "#3A0F2322", cielo: ["#FFB7C8", "#C2456F", "#FFD9A8"] },
    otro: { fondo: "#F3F6FB", tinta: "#0B1740", bloque: "#1E3FCF", sobreBloque: "#EEF3FF", acento: "#B9F3C8", sobreAcento: "#0B1740", suave: "#DBE4FA", texto: "#46507A", linea: "#0B174022", cielo: ["#A9C0FF", "#3558E6", "#C9F7D6"] },
  },
  sereno: {
    salud: { fondo: "#F1F5F1", tinta: "#1C2B27", bloque: "#3C6B5C", sobreBloque: "#F1F5F1", acento: "#1C2B27", sobreAcento: "#F1F5F1", suave: "#DFE9E1", texto: "#56665F", linea: "#1C2B2726", cielo: ["#D6E8DA", "#8FBFA9", "#F4E6C3"] },
    legal: { fondo: "#F2F2EE", tinta: "#22241F", bloque: "#5A5B3A", sobreBloque: "#F2F2EE", acento: "#22241F", sobreAcento: "#F2F2EE", suave: "#E3E3D9", texto: "#5E6056", linea: "#22241F26", cielo: ["#DCDAC6", "#A5A680", "#EFE6CF"] },
    belleza: { fondo: "#F8F1EF", tinta: "#30211F", bloque: "#8F4B55", sobreBloque: "#F8F1EF", acento: "#30211F", sobreAcento: "#F8F1EF", suave: "#F0DEDA", texto: "#6C5753", linea: "#30211F26", cielo: ["#F3D2CC", "#D49AA0", "#F7E5D3"] },
    otro: { fondo: "#F0F3F5", tinta: "#1C2328", bloque: "#3D5868", sobreBloque: "#F0F3F5", acento: "#1C2328", sobreAcento: "#F0F3F5", suave: "#DEE5EA", texto: "#55626B", linea: "#1C232826", cielo: ["#CFDDE5", "#93AEBD", "#ECE4D2"] },
  },
};

/** La receta de cada plantilla: de un color de marca, su paleta completa. */
/** Las plantillas pro nuevas (sistema/133) guardan su base y ponen el color de la marca donde va el acento. */
const conMarca = (base: () => Paleta, clave: "acento" | "bloque", l: number) => (h: number, s: number): Paleta => {
  const b = base();
  const col = hsl(h, Math.min(0.9, Math.max(0.5, s)), l);
  return clave === "acento" ? { ...b, acento: col, sobreAcento: sobre(col, "#FFFFFF", "#111111") } : { ...b, bloque: col, sobreBloque: sobre(col, "#FFFFFF", "#111111") };
};

const RECETA: Record<PlantillaMuestra, (h: number, s: number) => Paleta> = {
  brotes: conMarca(() => NEUTRAS.brotes, "bloque", 0.6),
  brasa: conMarca(() => NEUTRAS.brasa, "bloque", 0.5),
  mantel: conMarca(() => NEUTRAS.mantel, "acento", 0.62),
  atelier: conMarca(() => NEUTRAS.atelier, "acento", 0.45),
  navaja: conMarca(() => NEUTRAS.navaja, "acento", 0.64),
  pulso: conMarca(() => NEUTRAS.pulso, "acento", 0.6),
  toga: conMarca(() => NEUTRAS.toga, "acento", 0.32),
  taller: conMarca(() => NEUTRAS.taller, "acento", 0.36),
  sonrisa: (h, s) => {
    const tinta = hsl(h, 0.5, 0.09), acento = hsl(h, Math.min(0.85, Math.max(0.55, s)), 0.46);
    return { fondo: hsl(h, 0.3, 0.955), tinta, bloque: hsl(h, 0.45, 0.13), sobreBloque: hsl(h, 0.35, 0.94), acento, sobreAcento: sobre(acento, "#FFFFFF", tinta), suave: hsl(h, 0.3, 0.9), texto: hsl(h, 0.15, 0.35), linea: tinta + "1F", cielo: [hsl(h, 0.5, 0.85), hsl(h, 0.5, 0.55), hsl(h, 0.3, 0.95)] };
  },
  refugio: (h, s) => {
    const tinta = hsl(h, 0.12, 0.15), acento = hsl(h, Math.min(0.5, Math.max(0.25, s * 0.7)), 0.5);
    return { fondo: hsl(38, 0.3, 0.93), tinta, bloque: hsl(h, 0.18, 0.24), sobreBloque: hsl(38, 0.3, 0.93), acento, sobreAcento: sobre(acento, "#FFFFFF", tinta), suave: hsl(38, 0.25, 0.87), texto: hsl(30, 0.08, 0.38), linea: tinta + "22", cielo: [hsl(h, 0.25, 0.8), hsl(h, 0.2, 0.55), hsl(38, 0.3, 0.9)] };
  },
  nitido: (h, s) => {
    const tinta = hsl(h, 0.2, 0.07), bloque = hsl(h, Math.min(0.85, Math.max(0.45, s)), 0.36);
    return { fondo: hsl(h, 0.1, 0.985), tinta, bloque, sobreBloque: sobre(bloque, "#FFFFFF", tinta), acento: bloque, sobreAcento: sobre(bloque, "#FFFFFF", tinta), suave: hsl(h, 0.14, 0.95), texto: hsl(h, 0.07, 0.36), linea: tinta + "1F", cielo: [hsl(h, 0.4, 0.86), hsl(h, 0.45, 0.5), hsl(h, 0.2, 0.94)] };
  },
  grafico: (h, s) => {
    const tinta = hsl(h, 0.55, 0.11), bloque = hsl(h, Math.min(0.85, Math.max(0.5, s)), 0.24), acento = hsl(h + 200, 0.92, 0.72);
    return { fondo: hsl(h, 0.4, 0.97), tinta, bloque, sobreBloque: hsl(h, 0.7, 0.96), acento, sobreAcento: tinta, suave: hsl(h, 0.38, 0.9), texto: hsl(h, 0.2, 0.34), linea: tinta + "22", cielo: [hsl(h, 0.78, 0.8), hsl(h, 0.66, 0.42), hsl(h + 200, 0.9, 0.8)] };
  },
  sereno: (h, s) => {
    const fondo = hsl(h, 0.14, 0.95), tinta = hsl(h, 0.22, 0.14);
    return { fondo, tinta, bloque: hsl(h, Math.min(0.4, Math.max(0.22, s * 0.6)), 0.36), sobreBloque: fondo, acento: tinta, sobreAcento: fondo, suave: hsl(h, 0.18, 0.89), texto: hsl(h, 0.09, 0.38), linea: tinta + "26", cielo: [hsl(h, 0.32, 0.87), hsl(h, 0.3, 0.66), hsl(44, 0.55, 0.86)] };
  },
  mosaico: (h, s) => {
    const tinta = hsl(h, 0.45, 0.1), bloque = hsl(h, Math.min(0.85, Math.max(0.55, s)), 0.4), acento = hsl(h + 160, 0.85, 0.74);
    return { fondo: hsl(h, 0.3, 0.985), tinta, bloque, sobreBloque: sobre(bloque, "#FFFFFF", tinta), acento, sobreAcento: tinta, suave: hsl(h, 0.28, 0.91), texto: hsl(h, 0.16, 0.36), linea: tinta + "1F", cielo: [hsl(h, 0.8, 0.8), hsl(h, 0.7, 0.5), hsl(h + 160, 0.85, 0.8)] };
  },
  revista: (h, s) => {
    const tinta = hsl(h, 0.12, 0.07), bloque = hsl(h, Math.min(0.9, Math.max(0.65, s)), 0.46);
    return { fondo: hsl(h, 0.08, 0.985), tinta, bloque, sobreBloque: sobre(bloque, "#FFFFFF", tinta), acento: tinta, sobreAcento: hsl(h, 0.08, 0.985), suave: hsl(h, 0.1, 0.93), texto: hsl(h, 0.06, 0.36), linea: tinta, cielo: [hsl(h, 0.85, 0.7), hsl(h, 0.8, 0.46), hsl(h + 30, 0.9, 0.62)] };
  },
  noche: (h, s) => {
    const fondo = hsl(h, 0.3, 0.06), acento = hsl(h, Math.min(0.95, Math.max(0.7, s)), 0.7);
    return { fondo, tinta: hsl(h, 0.35, 0.95), bloque: hsl(h, 0.4, 0.13), sobreBloque: hsl(h, 0.35, 0.95), acento, sobreAcento: fondo, suave: hsl(h, 0.3, 0.1), texto: hsl(h, 0.16, 0.68), linea: "#FFFFFF24", cielo: [hsl(h, 0.9, 0.58), hsl(h, 0.55, 0.12), hsl(h + 70, 0.85, 0.55)] };
  },
};

/** Si un texto no llega a leerse bien sobre su fondo (4,5 a 1), se cambia por blanco o casi negro, el que mejor se lea. */
const legible = (fondo: string, texto: string) => (contraste(fondo, texto) >= 4.5 ? texto : sobre(fondo, "#FFFFFF", "#0B0B0C"));

/** La paleta de una muestra: con el color del negocio si se conoce; si no, la del rubro. */
export function paletaDe(plantilla: PlantillaMuestra, tono: Tono, color?: string): Paleta {
  const propio = color && esColorDeMarca(color) && color.toUpperCase() !== COLOR_RUBRO[tono];
  if (!propio && AFINADAS[plantilla]) return AFINADAS[plantilla]![tono];
  const [h, s] = aHsl(propio ? color! : COLOR_RUBRO[tono]);
  const k = RECETA[plantilla](h, s);
  // Ninguna receta se da por buena sin comprobar: con cualquier color de marca, todo texto tiene que leerse.
  return { ...k, sobreBloque: legible(k.bloque, k.sobreBloque), sobreAcento: legible(k.acento, k.sobreAcento), texto: legible(k.fondo, k.texto), tinta: contraste(k.fondo, k.tinta) >= 7 ? k.tinta : sobre(k.fondo, "#FFFFFF", "#0B0B0C") };
}

/** Las muestras sin color propio (sistema/94): blanco, negro y gris, diseñadas a propósito. Un color equivocado molesta más que ninguno. */
export const NEUTRAS: Record<PlantillaMuestra, Paleta> = {
  brotes: { fondo: "#FFF7EC", tinta: "#1E1B4B", bloque: "#FF6B4A", sobreBloque: "#1E1B4B", acento: "#FFC83D", sobreAcento: "#1E1B4B", suave: "#FFE9CF", texto: "#4B4763", linea: "#1E1B4B22", cielo: ["#8FD3FF", "#B79CFF", "#7EE2B8"] },
  brasa: { fondo: "#121110", tinta: "#F6EFE3", bloque: "#C9281C", sobreBloque: "#FFFFFF", acento: "#FFC21A", sobreAcento: "#121110", suave: "#1E1C1A", texto: "#B9AFA2", linea: "#F6EFE324", cielo: ["#3A2A20", "#E2382B", "#FFC21A"] },
  mantel: { fondo: "#111D18", tinta: "#EFE8DA", bloque: "#172A22", sobreBloque: "#EFE8DA", acento: "#C9A96A", sobreAcento: "#111D18", suave: "#16261F", texto: "#ABA594", linea: "#EFE8DA22", cielo: ["#2B3D33", "#55705F", "#C9A96A"] },
  atelier: { fondo: "#F6EEE9", tinta: "#2B1B18", bloque: "#3B2521", sobreBloque: "#F6EEE9", acento: "#A4544A", sobreAcento: "#FFFFFF", suave: "#EEDFD7", texto: "#75615B", linea: "#2B1B1822", cielo: ["#EBCFC4", "#C9958A", "#F6EEE9"] },
  navaja: { fondo: "#0F0E0D", tinta: "#EDE6DA", bloque: "#1A1816", sobreBloque: "#EDE6DA", acento: "#C2953F", sobreAcento: "#0F0E0D", suave: "#171513", texto: "#A1998D", linea: "#EDE6DA22", cielo: ["#2A2622", "#5A5148", "#C2953F"] },
  pulso: { fondo: "#0B0C0E", tinta: "#F4F5F2", bloque: "#15171B", sobreBloque: "#F4F5F2", acento: "#C6F432", sobreAcento: "#0B0C0E", suave: "#121418", texto: "#9EA2A8", linea: "#F4F5F222", cielo: ["#1E2228", "#3B4148", "#C6F432"] },
  toga: { fondo: "#F5F1E8", tinta: "#14213D", bloque: "#14213D", sobreBloque: "#F5F1E8", acento: "#7A1F2B", sobreAcento: "#F5F1E8", suave: "#EAE3D3", texto: "#575D6B", linea: "#14213D24", cielo: ["#D8D2C2", "#8A93A8", "#F5F1E8"] },
  taller: { fondo: "#E8E6E1", tinta: "#151515", bloque: "#1E1E1E", sobreBloque: "#E8E6E1", acento: "#FF5A1F", sobreAcento: "#151515", suave: "#DAD7D0", texto: "#55534F", linea: "#15151526", cielo: ["#C9C6BF", "#7A7770", "#FF5A1F"] },
  // Las plantillas pro (sistema/132) traen sus colores pensados para su rubro, no blanco y negro.
  sonrisa: { fondo: "#EEF3F6", tinta: "#0A1A26", bloque: "#0E2433", sobreBloque: "#E8F1F6", acento: "#2563EB", sobreAcento: "#FFFFFF", suave: "#DCE7EE", texto: "#4A5D6B", linea: "#0A1A261F", cielo: ["#CFE3EF", "#7FA9C4", "#F2F7FA"] },
  refugio: { fondo: "#F2ECE3", tinta: "#2A2520", bloque: "#3B4536", sobreBloque: "#F2ECE3", acento: "#8C9B7C", sobreAcento: "#1F1B17", suave: "#E6DDD0", texto: "#6B625A", linea: "#2A252022", cielo: ["#D9DFCF", "#9AA88A", "#F2ECE3"] },
  nitido: { fondo: "#FFFFFF", tinta: "#0A0A0A", bloque: "#0A0A0A", sobreBloque: "#FFFFFF", acento: "#0A0A0A", sobreAcento: "#FFFFFF", suave: "#F4F4F3", texto: "#5C5C59", linea: "#0A0A0A1F", cielo: ["#E4E4E1", "#8A8A86", "#F4F4F2"] },
  grafico: { fondo: "#F4F4F2", tinta: "#111111", bloque: "#1A1A1A", sobreBloque: "#F4F4F2", acento: "#FFFFFF", sobreAcento: "#111111", suave: "#E6E6E2", texto: "#4A4A47", linea: "#11111122", cielo: ["#E2E2DE", "#6E6E6A", "#F7F7F5"] },
  sereno: { fondo: "#F3F3F1", tinta: "#1A1A19", bloque: "#3A3A38", sobreBloque: "#F3F3F1", acento: "#1A1A19", sobreAcento: "#F3F3F1", suave: "#E4E4E0", texto: "#5A5A57", linea: "#1A1A1926", cielo: ["#E4E4E0", "#A6A6A1", "#F1F1EE"] },
  mosaico: { fondo: "#FAFAF9", tinta: "#0F0F0F", bloque: "#2A2A29", sobreBloque: "#FFFFFF", acento: "#DADAD5", sobreAcento: "#0F0F0F", suave: "#EDEDEA", texto: "#4E4E4B", linea: "#0F0F0F1F", cielo: ["#DCDCD8", "#7A7A76", "#F0F0EC"] },
  revista: { fondo: "#FAFAF8", tinta: "#0D0D0D", bloque: "#0D0D0D", sobreBloque: "#FAFAF8", acento: "#0D0D0D", sobreAcento: "#FAFAF8", suave: "#ECECE8", texto: "#4F4F4C", linea: "#0D0D0D", cielo: ["#CFCFCB", "#5E5E5A", "#EAEAE6"] },
  noche: { fondo: "#0C0C0C", tinta: "#F2F2F0", bloque: "#1A1A1A", sobreBloque: "#F2F2F0", acento: "#F2F2F0", sobreAcento: "#0C0C0C", suave: "#151515", texto: "#A3A3A0", linea: "#FFFFFF24", cielo: ["#5A5A58", "#141414", "#8A8A86"] },
};

/** La paleta de una muestra: con un color de marca, la de ese color; sin color, la neutra. Corre también en el celular del cliente. */
export function paletaMuestra(plantilla: PlantillaMuestra, tono: Tono, color?: string): Paleta {
  return color && esColorDeMarca(color) ? paletaDe(plantilla, tono, color) : NEUTRAS[plantilla];
}

/** Colores para que el negocio pruebe su muestra (sistema/94): todos pasan como color de marca y se leen bien en las cinco plantillas. */
export const COLORES_PRUEBA: { nombre: string; color: string }[] = [
  { nombre: "Azul marino", color: "#1B2F6B" },
  { nombre: "Azul", color: "#1E5BC6" },
  { nombre: "Celeste", color: "#2A8FC1" },
  { nombre: "Verde azulado", color: "#0B6E69" },
  { nombre: "Verde", color: "#2E7D3E" },
  { nombre: "Vino", color: "#7A1E3A" },
  { nombre: "Rojo", color: "#C62F2F" },
  { nombre: "Naranja", color: "#D8641E" },
  { nombre: "Dorado", color: "#B8892A" },
  { nombre: "Morado", color: "#5B3A9B" },
  { nombre: "Rosa", color: "#C24B7E" },
];

/** El color de marca de una imagen (el logo que sube el negocio), ya reducida a píxeles RGBA: el que más se repite entre los que tienen color. */
export function colorDeImagen(pixeles: ArrayLike<number>): string | undefined {
  const cuenta = new Map<string, number>();
  for (let i = 0; i + 3 < pixeles.length; i += 4) {
    if (pixeles[i + 3]! < 128) continue;
    // Se agrupa de a 24 niveles para que los bordes suavizados no partan un mismo color en muchos.
    const q = (v: number) => Math.min(255, Math.round(v / 24) * 24);
    const hex = "#" + [pixeles[i]!, pixeles[i + 1]!, pixeles[i + 2]!].map((v) => q(v).toString(16).padStart(2, "0")).join("").toUpperCase();
    if (esColorDeMarca(hex)) cuenta.set(hex, (cuenta.get(hex) ?? 0) + 1);
  }
  const [mejor] = [...cuenta].sort((a, b) => b[1] - a[1]);
  return mejor && mejor[1] >= 6 ? mejor[0] : undefined;
}
