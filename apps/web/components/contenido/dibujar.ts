// Dibuja una pieza de contenido en un lienzo de 1080 × 1350 (sistema/228): la misma función hace la miniatura del panel
// y la imagen que el cliente guarda, así lo que ve es exactamente lo que publica. Usa sus colores (la piel) y su letra.
// Cada forma tiene su composición: aire a los lados, un solo gesto de color y su nombre abajo, chico.
import type { PielContenido, PiezaContenido } from "@anonymo/pipeline";
import type { LetraPlantilla } from "@/lib/letra-plantilla";

/** El nombre de cada forma (igual que NOMBRE_FORMATO del pipeline, que no puede cargarse en el navegador). */
export const NOMBRE_FORMA: Record<PiezaContenido["formato"], string> = { frase: "Frase", titular: "Portada", lista: "Lista", pregunta: "Pregunta", resena: "Reseña", invitacion: "Invitación" };

export const ANCHO = 1080;
export const ALTO = 1350;
const M = 112; // margen a los lados
const UTIL = ANCHO - M * 2;

export interface MarcaPieza { nombre: string; direccion: string; pieles: [PielContenido, PielContenido, PielContenido]; letra: Pick<LetraPlantilla, "titulo" | "cuerpo"> }

type Ctx = CanvasRenderingContext2D;
const fTitulo = (l: MarcaPieza["letra"], px: number) => `${l.titulo.cursiva ? "italic " : ""}${l.titulo.peso} ${px}px "${l.titulo.familia}", Georgia, serif`;
const fCuerpo = (l: MarcaPieza["letra"], px: number, peso = l.cuerpo.peso) => `${peso} ${px}px "${l.cuerpo.familia}", "Helvetica Neue", Arial, sans-serif`;

/** Parte un texto en renglones que caben en el ancho, con la letra que ya tiene puesta el lienzo. */
function renglones(c: Ctx, texto: string, ancho: number): string[] {
  const out: string[] = [];
  let linea = "";
  for (const palabra of texto.split(/\s+/).filter(Boolean)) {
    const prueba = linea ? `${linea} ${palabra}` : palabra;
    if (linea && c.measureText(prueba).width > ancho) { out.push(linea); linea = palabra; } else linea = prueba;
  }
  if (linea) out.push(linea);
  return out;
}

/** Busca el tamaño más grande con que el texto cabe en la caja. */
function ajustar(c: Ctx, texto: string, fuente: (px: number) => string, ancho: number, alto: number, max: number, min: number, interlinea: number, maxRenglones = 9) {
  for (let px = max; px >= min; px -= 4) {
    c.font = fuente(px);
    const r = renglones(c, texto, ancho);
    if (r.length <= maxRenglones && r.length * px * interlinea <= alto && r.every((x) => c.measureText(x).width <= ancho)) return { px, r };
  }
  // Si ni con el mínimo cabe (una palabra muy larga, una letra muy ancha), se sigue achicando: nunca se corta el texto.
  for (let px = min - 4; px >= 28; px -= 4) {
    c.font = fuente(px);
    const r = renglones(c, texto, ancho);
    if (r.length * px * interlinea <= alto && r.every((x) => c.measureText(x).width <= ancho)) return { px, r };
  }
  c.font = fuente(28);
  return { px: 28, r: renglones(c, texto, ancho) };
}

function escribir(c: Ctx, r: string[], x: number, y: number, px: number, interlinea: number) {
  r.forEach((linea, i) => c.fillText(linea, x, y + i * px * interlinea));
  return y + r.length * px * interlinea;
}

function estrella(c: Ctx, cx: number, cy: number, r: number) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, d = i % 2 ? r * 0.44 : r; c.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); }
  c.closePath(); c.fill();
}

function pastilla(c: Ctx, x: number, y: number, w: number, h: number) {
  c.beginPath(); c.roundRect(x, y, w, h, h / 2);
}

export function dibujarPieza(c: Ctx, p: PiezaContenido, m: MarcaPieza) {
  const k = m.pieles[p.piel] ?? m.pieles[0];
  const l = m.letra;
  const alto = l.titulo.alto ?? 1.06;
  const T = (s: string) => (l.titulo.mayus ? s.toUpperCase() : s);
  c.save();
  c.textBaseline = "alphabetic";
  c.textAlign = "left";
  c.fillStyle = k.fondo;
  c.fillRect(0, 0, ANCHO, ALTO);
  const pie = ALTO - 104;

  if (p.formato === "frase") {
    // Una idea sola, abajo a la izquierda; arriba, una barra corta de su acento.
    c.fillStyle = k.vivo; c.fillRect(M, 132, 120, 12);
    c.fillStyle = k.tinta;
    const { px, r } = ajustar(c, T(p.titular), (s) => fTitulo(l, s), UTIL, 760, 136, 68, alto, 8);
    escribir(c, r, M, pie - 150 - (r.length - 1) * px * alto, px, alto);
  } else if (p.formato === "titular") {
    // La portada: el título arriba y un arco de su acento que entra por la esquina.
    c.fillStyle = k.vivo; c.beginPath(); c.arc(ANCHO + 40, ALTO + 40, 420, 0, Math.PI * 2); c.fill();
    c.fillStyle = k.tinta;
    const { px, r } = ajustar(c, T(p.titular), (s) => fTitulo(l, s), UTIL, 620, 128, 64, alto, 7);
    let y = escribir(c, r, M, 150 + px, px, alto);
    if (p.lineas[0]) {
      c.fillStyle = k.suave; c.font = fCuerpo(l, 48);
      escribir(c, renglones(c, p.lineas[0], UTIL - 120).slice(0, 3), M, y + 28, 48, 1.32);
    }
  } else if (p.formato === "lista") {
    // Un título y sus puntos, numerados con su acento y separados por una línea fina.
    c.fillStyle = k.tinta;
    const { px, r } = ajustar(c, T(p.titular), (s) => fTitulo(l, s), UTIL, 300, 100, 60, alto, 3);
    let y = escribir(c, r, M, 132 + px, px, alto) - px * alto + 84;
    const n = p.lineas.length;
    const paso = Math.min(228, (pie - 96 - y) / n);
    const cuerpo = paso > 200 ? 58 : paso > 160 ? 54 : paso > 132 ? 48 : 42;
    p.lineas.forEach((linea, i) => {
      c.globalAlpha = 0.22; c.fillStyle = k.tinta; c.fillRect(M, y, UTIL, 2); c.globalAlpha = 1;
      c.fillStyle = k.vivo; c.font = fTitulo(l, cuerpo + 14); c.fillText(String(i + 1), M, y + paso / 2 + cuerpo * 0.42);
      c.fillStyle = k.tinta; c.font = fCuerpo(l, cuerpo);
      const rr = renglones(c, linea, UTIL - 100).slice(0, 2);
      escribir(c, rr, M + 100, y + paso / 2 + cuerpo * 0.36 - (rr.length - 1) * cuerpo * 0.6, cuerpo, 1.2);
      y += paso;
    });
  } else if (p.formato === "pregunta") {
    // La pregunta grande; la respuesta, después de una línea, en su acento.
    c.fillStyle = k.vivo; c.font = fTitulo(l, 300); c.textAlign = "right"; c.fillText("?", ANCHO - M + 12, 350); c.textAlign = "left";
    c.fillStyle = k.tinta;
    c.font = fCuerpo(l, 54);
    const resp = p.lineas[0] ? renglones(c, p.lineas[0], UTIL).slice(0, 3) : [];
    const altoResp = resp.length ? 120 + resp.length * 54 * 1.28 : 0;
    const { px, r } = ajustar(c, T(p.titular), (s) => fTitulo(l, s), UTIL, pie - 70 - 440 - altoResp, 116, 56, alto, 6);
    const y = escribir(c, r, M, 440 + px, px, alto) - px * alto + 64;
    if (resp.length) {
      c.globalAlpha = 0.22; c.fillRect(M, y, UTIL, 2); c.globalAlpha = 1;
      c.font = fCuerpo(l, 54);
      escribir(c, resp, M, y + 92, 54, 1.28);
    }
  } else if (p.formato === "resena") {
    // Cinco estrellas, sus palabras y quién las dijo.
    c.fillStyle = k.vivo;
    for (let i = 0; i < 5; i++) estrella(c, M + 28 + i * 70, 170, 28);
    c.fillStyle = k.tinta;
    const cita = l.titulo.mayus ? (s: number) => fCuerpo(l, s, 500) : (s: number) => fTitulo(l, s);
    const inter = l.titulo.mayus ? 1.3 : Math.max(alto, 1.2);
    const { px, r } = ajustar(c, `«${p.titular}»`, cita, UTIL, 660, l.titulo.mayus ? 64 : 76, 44, inter, 12);
    const y = escribir(c, r, M, 300 + px, px, inter);
    c.fillStyle = k.suave; c.font = fCuerpo(l, 42);
    c.fillText(`${p.lineas[0] ?? "Reseña"} · en Google`, M, Math.min(y + 30, pie - 110));
  } else {
    // La invitación: qué hacer, en una línea, y su dirección en una pastilla.
    c.fillStyle = k.tinta;
    const { px, r } = ajustar(c, T(p.titular), (s) => fTitulo(l, s), UTIL, 440, 140, 64, alto, 5);
    let y = escribir(c, r, M, 300 + px, px, alto) - px * alto + 60;
    if (p.lineas[0]) { c.font = fCuerpo(l, 52); y = escribir(c, renglones(c, p.lineas[0], UTIL).slice(0, 2), M, y + 40, 52, 1.3); }
    if (m.direccion) {
      c.font = fCuerpo(l, 42, 500);
      const w = Math.min(UTIL, c.measureText(m.direccion).width + 104);
      c.fillStyle = k.tinta; pastilla(c, M, pie - 200, w, 100); c.fill();
      c.fillStyle = k.fondo; c.fillText(m.direccion, M + 52, pie - 200 + 65, w - 104);
    }
  }

  // Su nombre, abajo y chico.
  c.fillStyle = k.suave; c.font = fCuerpo(l, 36, 500); c.textAlign = "left";
  c.fillText(m.nombre, M, pie + 12, p.formato === "titular" ? UTIL - 330 : UTIL);
  c.restore();
}

/** Pide al navegador las dos letras antes de dibujar: si no, el primer dibujo sale con la de reserva. */
export async function letrasListas(l: MarcaPieza["letra"]) {
  if (typeof document === "undefined" || !document.fonts) return;
  await Promise.all([
    document.fonts.load(`${l.titulo.cursiva ? "italic " : ""}${l.titulo.peso} 80px "${l.titulo.familia}"`, "Aáñ¿?"),
    document.fonts.load(`${l.cuerpo.peso} 40px "${l.cuerpo.familia}"`, "Aáñ¿?"),
    document.fonts.load(`500 40px "${l.cuerpo.familia}"`, "Aáñ¿?"),
  ]).catch(() => undefined);
}
