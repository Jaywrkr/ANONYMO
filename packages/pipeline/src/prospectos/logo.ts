// El color del logo de un negocio (sistema/171): se busca su logo en su web (la imagen que dice «logo», el ícono de
// iPhone o el favicon), se baja chiquito y se cuenta su color. Sin librerías: los SVG se leen como texto y los PNG con
// un lector mínimo (node:zlib). JPG, WEBP e ICO se saltan: si no hay un logo que se pueda leer, sigue el resto.
import { inflateSync } from "node:zlib";
import { colorDeImagen, esColorDeMarca } from "./paleta.ts";

const BYTES_MAX = 600_000;

/** Solo direcciones públicas: nunca la red interna del servidor (salvo en las pruebas). */
export function direccionPublica(url: string) {
  try {
    const u = new URL(url);
    if (!/^https?:$/.test(u.protocol)) return false;
    if (process.env.ANONYMO_PERMITIR_LOCAL === "1") return true;
    const h = u.hostname.toLowerCase();
    if (h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") || h.includes(":")) return false;
    if (/^\d+\.\d+\.\d+\.\d+$/.test(h)) {
      const [a, b] = h.split(".").map(Number) as [number, number];
      if (a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127)) return false;
    }
    return true;
  } catch {
    return false;
  }
}

/** Dónde puede estar su logo, del más probable al menos. */
export function candidatosLogo(html: string, base: string): string[] {
  const abs = (x: string) => { try { return new URL(x.replace(/&amp;/g, "&"), base).href; } catch { return undefined; } };
  const out: string[] = [];
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = m[0];
    if (!/logo/i.test(tag)) continue;
    const src = tag.match(/\s(?:data-)?src=["']([^"']+)["']/i)?.[1];
    if (src && /\.(png|svg)(\?|$)/i.test(src)) out.push(src);
  }
  const enlaces = [...html.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]);
  const rel = (t: string) => t.match(/rel=["']([^"']+)["']/i)?.[1]?.toLowerCase() ?? "";
  const href = (t: string) => t.match(/href=["']([^"']+)["']/i)?.[1];
  for (const t of enlaces) if (rel(t).includes("apple-touch-icon")) { const h = href(t); if (h) out.push(h); }
  for (const t of enlaces) if (/(^|\s)icon(\s|$)/.test(rel(t))) { const h = href(t); if (h && /\.(png|svg)(\?|$)/i.test(h)) out.push(h); }
  return [...new Set(out.map(abs).filter((x): x is string => !!x && direccionPublica(x)))].slice(0, 3);
}

const largo = (c: string) => (c.length === 4 ? "#" + [...c.slice(1)].map((x) => x + x).join("") : c).toUpperCase();

/** El color que más usa un SVG en sus rellenos y trazos. */
export function colorDeSvg(svg: string): string | undefined {
  const cuenta = new Map<string, number>();
  const sumar = (c: string) => { if (esColorDeMarca(c)) cuenta.set(c, (cuenta.get(c) ?? 0) + 1); };
  for (const m of svg.matchAll(/(?:fill|stroke|stop-color|color)\s*[:=]\s*["']?\s*(#[0-9a-f]{6}|#[0-9a-f]{3})\b/gi)) sumar(largo(m[1]!));
  for (const m of svg.matchAll(/(?:fill|stroke|stop-color)\s*[:=]\s*["']?\s*rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/gi))
    sumar("#" + [m[1], m[2], m[3]].map((v) => Math.min(255, Number(v)).toString(16).padStart(2, "0")).join("").toUpperCase());
  const [mejor] = [...cuenta].sort((a, b) => b[1] - a[1]);
  return mejor?.[0];
}

/** Lee un PNG de 8 bits (color, color con transparencia o con paleta) y devuelve sus píxeles RGBA, salteando para no pasar de ~6000. */
export function pixelesPng(datos: Uint8Array): Uint8Array | undefined {
  const b = Buffer.from(datos);
  if (b.length < 33 || b.readUInt32BE(0) !== 0x89504e47) return undefined;
  let i = 8, ancho = 0, alto = 0, bits = 0, tipo = 0, entrelazado = 0;
  const idat: Buffer[] = [];
  let paleta: Buffer | undefined, alfa: Buffer | undefined;
  while (i + 8 <= b.length) {
    const n = b.readUInt32BE(i), t = b.toString("latin1", i + 4, i + 8), d = b.subarray(i + 8, i + 8 + n);
    if (t === "IHDR") { ancho = d.readUInt32BE(0); alto = d.readUInt32BE(4); bits = d[8]!; tipo = d[9]!; entrelazado = d[12]!; }
    else if (t === "PLTE") paleta = d;
    else if (t === "tRNS") alfa = d;
    else if (t === "IDAT") idat.push(d);
    else if (t === "IEND") break;
    i += 12 + n;
  }
  const canales = tipo === 2 ? 3 : tipo === 6 ? 4 : tipo === 3 ? 1 : 0;
  if (!canales || bits !== 8 || entrelazado || !ancho || !alto || ancho * alto > 4_000_000) return undefined;
  let crudo: Buffer;
  try { crudo = inflateSync(Buffer.concat(idat)); } catch { return undefined; }
  const fila = ancho * canales;
  if (crudo.length < (fila + 1) * alto) return undefined;
  const actual = Buffer.alloc(fila), previa = Buffer.alloc(fila);
  const paso = Math.max(1, Math.floor(Math.sqrt((ancho * alto) / 6000)));
  const out: number[] = [];
  for (let y = 0; y < alto; y++) {
    const f = crudo[y * (fila + 1)]!, linea = crudo.subarray(y * (fila + 1) + 1, (y + 1) * (fila + 1));
    for (let x = 0; x < fila; x++) {
      const a = x >= canales ? actual[x - canales]! : 0, arriba = previa[x]!, c = x >= canales ? previa[x - canales]! : 0;
      let v = linea[x]!;
      if (f === 1) v += a;
      else if (f === 2) v += arriba;
      else if (f === 3) v += (a + arriba) >> 1;
      else if (f === 4) { const p = a + arriba - c, pa = Math.abs(p - a), pb = Math.abs(p - arriba), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? arriba : c; }
      actual[x] = v & 255;
    }
    if (y % paso === 0) {
      for (let x = 0; x < ancho; x += paso) {
        const o = x * canales;
        if (tipo === 3) {
          const k = actual[o]!;
          if (!paleta || k * 3 + 2 >= paleta.length) continue;
          out.push(paleta[k * 3]!, paleta[k * 3 + 1]!, paleta[k * 3 + 2]!, alfa && k < alfa.length ? alfa[k]! : 255);
        } else out.push(actual[o]!, actual[o + 1]!, actual[o + 2]!, tipo === 6 ? actual[o + 3]! : 255);
      }
    }
    actual.copy(previa);
  }
  return Uint8Array.from(out);
}

/** El color de marca de un logo ya bajado, si se puede leer. */
export function colorDeArchivoLogo(datos: Uint8Array, tipo = ""): string | undefined {
  const inicio = Buffer.from(datos.subarray(0, 200)).toString("utf8");
  if (/svg/i.test(tipo) || /<svg\b/i.test(inicio)) return colorDeSvg(Buffer.from(datos).toString("utf8"));
  const px = pixelesPng(datos);
  return px ? colorDeImagen(px) : undefined;
}

/** Busca su logo en el HTML de su web y devuelve su color. Nunca falla: sin logo legible, nada. */
export async function colorDelLogo(html: string, base: string, f: typeof fetch = fetch, esperaMs = 5000): Promise<string | undefined> {
  for (const url of candidatosLogo(html, base).slice(0, 2)) {
    try {
      const r = await f(url, { redirect: "follow", signal: AbortSignal.timeout(esperaMs), headers: { accept: "image/png,image/svg+xml,image/*;q=0.5" } });
      if (!r.ok) continue;
      const largoDecl = Number(r.headers.get("content-length") ?? 0);
      if (largoDecl > BYTES_MAX) continue;
      const datos = new Uint8Array(await r.arrayBuffer());
      if (datos.length > BYTES_MAX) continue;
      const color = colorDeArchivoLogo(datos, r.headers.get("content-type") ?? "");
      if (color) return color;
    } catch { /* sigue con el próximo */ }
  }
  return undefined;
}
