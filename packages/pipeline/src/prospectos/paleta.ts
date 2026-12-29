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

/**
 * El color típico de cada oficio (sistema/171), cuando no se sabe el del negocio: el que un cliente de ese rubro reconoce
 * como «de lo suyo». Regla de Jay: nada de una barbería rosa. Se usa en todas las plantillas salvo la propia del rubro,
 * que ya trae sus colores pensados para él.
 */
export const COLOR_OFICIO: Record<string, string> = {
  odontologia: "#1B62A8", // azul clínico
  medicina: "#0B6E8A", // azul petróleo
  dermatologia: "#9C6B5A", // piel, terracota suave
  psicologia: "#4C7D58", // verde salvia
  pediatria: "#2A8FC1", // celeste
  guarderia: "#E3972A", // amarillo naranja
  tienda: "#B4553A", // terracota, cálido de vitrina
  hospedaje: "#3F6B5C", // verde de montaña
  veterinaria: "#2E7D6B", // verde de clínica, amable
  inmobiliaria: "#3A5A78", // azul piedra, serio
  cursos: "#C2532D", // ladrillo, de aula
  domicilio: "#1F5FA8", // azul de overol
  fisioterapia: "#0B7A6E", // verde azulado
  gimnasio: "#D84F1E", // naranja energía
  comida: "#C62F2F", // rojo
  restaurante: "#2F5D46", // verde botella
  barberia: "#A87B3A", // latón, dorado viejo
  belleza: "#9A4D6A", // malva
  legal: "#1B2F6B", // azul marino
  taller: "#D8641E", // naranja de obra
};

export const colorValido = (c: unknown): c is string => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c);

export function aHsl(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
export function hsl(h: number, s: number, l: number): string {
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
export type OrigenColor = "cliente" | "mano" | "logo" | "web" | "rubro";
export function colorDe(p: Pick<Prospecto, "color" | "colorCliente" | "revision">, tono: Tono): { color: string; origen: OrigenColor } {
  if (p.colorCliente && esColorDeMarca(p.colorCliente)) return { color: p.colorCliente.toUpperCase(), origen: "cliente" };
  if (p.color && esColorDeMarca(p.color)) return { color: p.color.toUpperCase(), origen: "mano" };
  // El color de su logo (sistema/171) pesa más que el que más se repite en su CSS: el CSS puede ser de una plantilla ajena.
  const deLogo = p.revision?.estado === "ok" ? p.revision.colorLogo : undefined;
  if (deLogo && esColorDeMarca(deLogo)) return { color: deLogo, origen: "logo" };
  const deWeb = p.revision?.estado === "ok" ? p.revision.color : undefined;
  if (deWeb && esColorDeMarca(deWeb)) return { color: deWeb, origen: "web" };
  return { color: COLOR_RUBRO[tono], origen: "rubro" };
}

/** Las paletas afinadas a mano de «Color» y «Sereno» para el color de cada rubro (sistema/84). */
const AFINADAS: Partial<Record<PlantillaMuestra, Record<Tono, Paleta>>> = {};

/** La receta de cada plantilla: de un color de marca, su paleta completa. */
/** Las plantillas pro nuevas (sistema/133) guardan su base y ponen el color de la marca donde va el acento. */
const conMarca = (base: () => Paleta, clave: "acento" | "bloque", l: number) => (h: number, s: number): Paleta => {
  const b = base();
  const col = hsl(h, Math.min(0.9, Math.max(0.5, s)), l);
  return clave === "acento" ? { ...b, acento: col, sobreAcento: sobre(col, "#FFFFFF", "#111111") } : { ...b, bloque: col, sobreBloque: sobre(col, "#FFFFFF", "#111111") };
};

/** Para las monocromas (Esmalte, Piedra): el color del negocio entra apenas, en los fondos suaves y el acento (sistema/215). */
function conTinte(b: Paleta, h: number, s: number): Paleta {
  if (!Number.isFinite(h)) return b;
  const sat = Math.min(0.45, Math.max(0.18, (s || 0.4) * 0.6));
  return { ...b, suave: hsl(h, sat, 0.93), acento: hsl(h, sat + 0.15, 0.34) };
}

const RECETA: Record<PlantillaMuestra, (h: number, s: number) => Paleta> = {
  brotes: conMarca(() => NEUTRAS.brotes, "bloque", 0.6),
  brasa: conMarca(() => NEUTRAS.brasa, "bloque", 0.5),
  mantel: conMarca(() => NEUTRAS.mantel, "acento", 0.62),
  atelier: conMarca(() => NEUTRAS.atelier, "acento", 0.45),
  navaja: conMarca(() => NEUTRAS.navaja, "acento", 0.64),
  pulso: conMarca(() => NEUTRAS.pulso, "acento", 0.6),
  toga: conMarca(() => NEUTRAS.toga, "acento", 0.32),
  taller: conMarca(() => NEUTRAS.taller, "acento", 0.36),
  // Ocaso (sistema/214): la noche de Haumind: gris azulado, casi negro y un verde agua para la acción.
  // Desde sistema/255 el color del negocio tiñe toda la web y no solo los botones: con el acento nada más, quien elegía azul
  // veía una web arcilla con dos botones azules. Cada plantilla conserva sus claros y oscuros; cambia el tono.
  ocaso: (h, s) => {
    if (!Number.isFinite(h)) return NEUTRAS.ocaso;
    const sat = Math.min(0.6, Math.max(0.3, s * 0.8)), tinta = hsl(h, 0.14, 0.08), acento = hsl(h, sat, 0.29), fondo = hsl(h, 0.1, 0.94);
    return { fondo, tinta, bloque: hsl(h, 0.2, 0.1), sobreBloque: fondo, acento, sobreAcento: "#FFFFFF", suave: hsl(h, 0.18, 0.88), texto: hsl(h, 0.08, 0.38), linea: tinta + "22", cielo: [hsl(h, 0.24, 0.83), hsl(h, 0.2, 0.63), fondo] };
  },
  // Esmalte (sistema/214): blanco puro y negro; el color está en las fotos. Con marca, su color tiñe apenas los fondos suaves y el punto de «abierto» (sistema/215).
  esmalte: (h, s) => conTinte(NEUTRAS.esmalte, h, s),
  // Piedra (sistema/214): gris piedra y negro, como Mineral. Con marca, su color tiñe apenas los fondos suaves y el punto de «abierto» (sistema/215).
  piedra: (h, s) => conTinte(NEUTRAS.piedra, h, s),
  // Arcilla (sistema/214): arena y arcilla, como OOMA; el color del negocio entra en el acento.
  arcilla: (h, s) => {
    if (!Number.isFinite(h)) return NEUTRAS.arcilla;
    const sat = Math.min(0.55, Math.max(0.28, s * 0.75)), tinta = hsl(h, sat * 0.45, 0.13), fondo = hsl(h, sat * 0.4, 0.91), bloque = hsl(h, sat * 0.9, 0.68);
    return { fondo, tinta, bloque, sobreBloque: tinta, acento: hsl(h, sat, 0.29), sobreAcento: "#FFFFFF", suave: hsl(h, sat * 0.45, 0.85), texto: hsl(h, sat * 0.25, 0.36), linea: tinta + "24", cielo: [hsl(h, sat * 0.6, 0.8), bloque, fondo] };
  },
  // Bruma (sistema/214): blanco y casi negro; el color del negocio tiñe la franja honda y los fondos suaves.
  // Sin la bruma pastel (sistema/222), el color del negocio va en la franja honda («¿Cómo está tu piel hoy?») y en los fondos suaves.
  bruma: (h) => { const b = NEUTRAS.bruma; return Number.isFinite(h) ? { ...b, bloque: hsl(h, 0.32, 0.27), suave: hsl(h, 0.22, 0.95), cielo: [hsl(h, 0.55, 0.84), hsl((h + 40) % 360, 0.6, 0.86), b.cielo[2]!] } : b; },
  // Pausa (sistema/213): gris muy claro, casi negro y un color vivo en la tarjeta que invita (lima, como Momentus); con marca, su color claro.
  pausa: conMarca(() => NEUTRAS.pausa, "acento", 0.74),
  // Rocío (sistema/210): monocroma, como Deon Libra u OOMA: todo en el color de la marca, del más claro al más hondo.
  rocio: (h, s) => {
    const sat = Math.min(0.5, Math.max(0.22, s * 0.7)), tinta = hsl(h, sat * 0.6, 0.12), acento = hsl(h, sat, 0.36);
    return { fondo: hsl(h, sat * 0.35, 0.94), tinta, bloque: hsl(h, sat * 0.8, 0.3), sobreBloque: hsl(h, sat * 0.35, 0.95), acento, sobreAcento: sobre(acento, "#FFFFFF", tinta), suave: hsl(h, sat * 0.45, 0.88), texto: hsl(h, sat * 0.25, 0.34), linea: tinta + "24", cielo: [hsl(h, sat * 0.5, 0.82), hsl(h, sat * 0.7, 0.6), hsl(h, sat * 0.35, 0.95)] };
  },
  // Sonrisa wellness (sistema/209): piedra cálida y casi negro, como una marca de cuidado; el color del negocio, apagado, en el acento.
  // Sonrisa (sistema/213): blanco, celeste muy suave y azul marino, como Orthosense; el color del negocio tiñe el celeste.
  // Sin color del negocio (sistema/222): pino hondo, papel cálido y durazno; el Jurado veía el marino con celeste como el azul de clínica de siempre.
  sonrisa: (h) => {
    if (!Number.isFinite(h)) return NEUTRAS.sonrisa;
    const tono = h, tinta = hsl(tono + 6, 0.55, 0.13), acento = hsl(tono - 14, 0.62, 0.7);
    return { fondo: "#FFFFFF", tinta, bloque: hsl(tono + 10, 0.66, 0.24), sobreBloque: "#FFFFFF", acento, sobreAcento: tinta, suave: hsl(tono - 14, 0.62, 0.95), texto: hsl(tono, 0.14, 0.42), linea: tinta + "1C", cielo: [hsl(tono - 14, 0.5, 0.9), hsl(tono - 14, 0.4, 0.72), "#FFFFFF"] };
  },


  // Refugio (sistema/213): papel cálido, casi negro y un verde oliva; el color del negocio entra apagado en el oliva.
  refugio: (h, s) => {
    if (!Number.isFinite(h)) return NEUTRAS.refugio;
    const sat = Math.min(0.4, Math.max(0.2, s * 0.5)), tinta = hsl(h, 0.08, 0.09), fondo = hsl(h, 0.2, 0.96);
    return { fondo, tinta, bloque: hsl(h, sat, 0.31), sobreBloque: fondo, acento: hsl(h, sat + 0.04, 0.29), sobreAcento: "#FFFFFF", suave: hsl(h, 0.16, 0.89), texto: hsl(h, 0.04, 0.4), linea: tinta + "2A", cielo: [hsl(h, 0.18, 0.84), hsl(h, sat * 0.7, 0.6), fondo] };
  },

  nitido: (h, s) => { const b = conMarca(() => NEUTRAS.nitido, "acento", 0.44)(h, s); return { ...b, bloque: b.acento, sobreBloque: b.sobreAcento }; },
  grafico: conMarca(() => NEUTRAS.grafico, "bloque", 0.5),
  sereno: conMarca(() => NEUTRAS.sereno, "acento", 0.38),
  mosaico: conMarca(() => NEUTRAS.mosaico, "acento", 0.36),
  revista: conMarca(() => NEUTRAS.revista, "bloque", 0.36),
  noche: conMarca(() => NEUTRAS.noche, "acento", 0.62),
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
  ocaso: { fondo: "#EEF0F0", tinta: "#121417", bloque: "#121417", sobreBloque: "#EDEFF0", acento: "#2C6E63", sobreAcento: "#FFFFFF", suave: "#DCE3E6", texto: "#5B6469", linea: "#12141722", cielo: ["#C9D6DD", "#8FA6B2", "#EEF0F0"] },
  esmalte: { fondo: "#FFFFFF", tinta: "#2B2B2B", bloque: "#2B2B2B", sobreBloque: "#FFFFFF", acento: "#2B2B2B", sobreAcento: "#FFFFFF", suave: "#ECECEC", texto: "#666666", linea: "#2B2B2B22", cielo: ["#EFEFEF", "#D8D8D8", "#FFFFFF"] },
  piedra: { fondo: "#FFFFFF", tinta: "#161616", bloque: "#161616", sobreBloque: "#F3F3F1", acento: "#161616", sobreAcento: "#FFFFFF", suave: "#ECECEA", texto: "#6B6B69", linea: "#16161624", cielo: ["#E4E4E1", "#C9C9C5", "#F3F3F1"] },
  arcilla: { fondo: "#F1E8DC", tinta: "#2B1D16", bloque: "#C9775A", sobreBloque: "#2B1D16", acento: "#A4502F", sobreAcento: "#FFFFFF", suave: "#E8D9C8", texto: "#6B574B", linea: "#2B1D1624", cielo: ["#E6C7B0", "#C9775A", "#F1E8DC"] },
  bruma: { fondo: "#FFFFFF", tinta: "#141218", bloque: "#3A3550", sobreBloque: "#FFFFFF", acento: "#141218", sobreAcento: "#FFFFFF", suave: "#F2EFF4", texto: "#625D6B", linea: "#14121820", cielo: ["#BFE3D8", "#F3C9B8", "#FFFFFF"] },
  pausa: { fondo: "#F0F1EF", tinta: "#141414", bloque: "#141414", sobreBloque: "#F0F1EF", acento: "#E3F36B", sobreAcento: "#141414", suave: "#DCE4EC", texto: "#686B6E", linea: "#14141420", cielo: ["#DCE4EC", "#B9C6D3", "#F0F1EF"] },
  rocio: { fondo: "#F1E9E3", tinta: "#2A1712", bloque: "#6E3A2C", sobreBloque: "#F6EEE9", acento: "#A0563F", sobreAcento: "#FFFFFF", suave: "#E7D6CC", texto: "#6A5149", linea: "#2A171224", cielo: ["#E2C6B8", "#C08A74", "#F6EEE9"] },
  sonrisa: { fondo: "#FBF8F4", tinta: "#16201B", bloque: "#1F3A31", sobreBloque: "#FBF8F4", acento: "#E7A287", sobreAcento: "#16201B", suave: "#F1EAE1", texto: "#58615B", linea: "#16201B1E", cielo: ["#EFE2D4", "#E7A287", "#FBF8F4"] },
  refugio: { fondo: "#F6F4F0", tinta: "#181715", bloque: "#5B6640", sobreBloque: "#F6F4F0", acento: "#5E6E3E", sobreAcento: "#FFFFFF", suave: "#E7E3DB", texto: "#6A6863", linea: "#1817152A", cielo: ["#DAD5CC", "#9AA47E", "#F6F4F0"] },
  nitido: { fondo: "#F2F0EB", tinta: "#111111", bloque: "#D42D17", sobreBloque: "#FFFFFF", acento: "#D42D17", sobreAcento: "#FFFFFF", suave: "#E4E1DA", texto: "#55524C", linea: "#11111124", cielo: ["#E4E1DA", "#8A867E", "#F2F0EB"] },
  grafico: { fondo: "#F6F2FF", tinta: "#1A1033", bloque: "#6234F0", sobreBloque: "#FFFFFF", acento: "#FF4FA3", sobreAcento: "#1A1033", suave: "#ECE5FF", texto: "#585070", linea: "#1A103322", cielo: ["#FFB86B", "#6D3BFF", "#2EE6D6"] },
  sereno: { fondo: "#EFEBE4", tinta: "#2B2A27", bloque: "#D9D2C5", sobreBloque: "#2B2A27", acento: "#6E5F4B", sobreAcento: "#FFFFFF", suave: "#E6E0D6", texto: "#625E57", linea: "#2B2A2722", cielo: ["#DCD5C8", "#A99E8C", "#EFEBE4"] },
  mosaico: { fondo: "#F1E7D6", tinta: "#2A211B", bloque: "#2F4A3A", sobreBloque: "#F7EEDD", acento: "#C04A27", sobreAcento: "#FFFFFF", suave: "#FBF4E7", texto: "#65574A", linea: "#2A211B22", cielo: ["#E8D5B5", "#9C7A55", "#FBF4E7"] },
  revista: { fondo: "#F6E8D0", tinta: "#3B1F10", bloque: "#B8441A", sobreBloque: "#FFF3E2", acento: "#F2B33D", sobreAcento: "#3B1F10", suave: "#EFD9B5", texto: "#6B4731", linea: "#3B1F1024", cielo: ["#7A3B1F", "#E2622B", "#F2B33D"] },
  noche: { fondo: "#07060B", tinta: "#F3F0FF", bloque: "#13101C", sobreBloque: "#F3F0FF", acento: "#FF2E88", sobreAcento: "#07060B", suave: "#0F0D16", texto: "#A59FB8", linea: "#F3F0FF1F", cielo: ["#7B2FFF", "#FF2E88", "#00E0FF"] },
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

// Color de acento (sistema/216): un segundo color, opcional. Sin elegir, es una variación del principal (el mismo tono,
// más claro si el principal es oscuro y más oscuro si es claro). Jay puede ponerle una variación o uno llamativo.

/** El color principal de una paleta: el de la marca si tiene color; si es gris, el más oscuro. */
function principalDe(k: Pick<Paleta, "bloque" | "acento" | "tinta">): string {
  for (const x of [k.bloque, k.acento]) if (colorValido(x) && aHsl(x)[1] > 0.12 && aHsl(x)[2] > 0.08 && aHsl(x)[2] < 0.92) return x;
  return colorValido(k.bloque) ? k.bloque : k.tinta.slice(0, 7);
}

/** Las variaciones del principal que se ofrecen en el editor: más claro, más oscuro y apagado. */
export function variacionesDe(k: Pick<Paleta, "bloque" | "acento" | "tinta">): { nombre: string; color: string }[] {
  const [h, s, l] = aHsl(principalDe(k));
  const sat = s < 0.05 ? 0 : Math.max(s, 0.3);
  return [
    { nombre: "Más claro", color: hsl(h, sat, Math.min(0.86, Math.max(l + 0.3, 0.72))) },
    { nombre: "Más oscuro", color: hsl(h, sat, Math.max(0.2, Math.min(l - 0.3, 0.32))) },
    { nombre: "Apagado", color: hsl(h, sat * 0.35, Math.min(0.78, Math.max(0.55, l))) },
  ];
}

/** Colores llamativos para marcas que se atreven (un verde neón en una psicóloga, por qué no). */
export const LLAMATIVOS: { nombre: string; color: string }[] = [
  { nombre: "Verde neón", color: "#5CF26B" },
  { nombre: "Lima", color: "#D9F24B" },
  { nombre: "Rosa", color: "#FF5FA8" },
  { nombre: "Naranja", color: "#FF7A2E" },
  { nombre: "Celeste", color: "#4FC9FF" },
];

/**
 * El color de acento de una web: el que eligió Jay o, sin elegir, la variación del principal que contrasta con él.
 * `vivo` va de relleno (puntos, sellos, flores); `sobreVivo`, el texto encima; `vivoTexto`, el mismo color para usarlo
 * como letra sobre el fondo de la página, oscurecido o aclarado lo justo para que se lea (3 a 1, letra grande).
 */
export function acentoDe(k: Paleta, elegido?: string): { vivo: string; sobreVivo: string; vivoTexto: string } {
  const [h, s, l] = aHsl(principalDe(k));
  const vivo = elegido && colorValido(elegido) ? elegido.toUpperCase() : s < 0.05 ? hsl(0, 0, l < 0.5 ? 0.9 : 0.2) : hsl(h, Math.max(s, 0.35), l < 0.5 ? Math.min(0.8, l + 0.34) : Math.max(0.3, l - 0.34));
  const [vh, vs, vl] = aHsl(vivo);
  const fondo = colorValido(k.fondo) ? k.fondo : "#FFFFFF";
  const claroElFondo = luz(fondo) > 0.4;
  let vivoTexto = vivo;
  for (let i = 0, ll = vl; i < 12 && contraste(fondo, vivoTexto) < 3; i++) { ll += claroElFondo ? -0.05 : 0.05; vivoTexto = hsl(vh, vs, ll); }
  return { vivo, sobreVivo: sobre(vivo, "#FFFFFF", "#111111"), vivoTexto };
}
