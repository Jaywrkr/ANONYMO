// Lo que dicen de ellos en Google (sistema/171): la nota, cuántas reseñas y dos o tres frases reales arriba de su muestra.
// Se pide UNA vez por negocio (cuando se abre su muestra por primera vez) y se guarda: así no se paga a Google de nuevo.
// Solo frases de reseñas buenas (4 o 5 estrellas), cortas, y siempre con el nombre de quien la escribió, como pide Google.
import { clavePlaces } from "./buscar-lugares.ts";

export interface Opinion { texto: string; autor: string; estrellas: number }
export interface Opiniones { cuando: string; frases: Opinion[] }

const urlPlaces = () => process.env.GOOGLE_PLACES_URL?.trim() || "https://places.googleapis.com";

interface ResenaGoogle { rating?: number; text?: { text?: string; languageCode?: string }; originalText?: { text?: string; languageCode?: string }; authorAttribution?: { displayName?: string } }

/** «María Fernanda López» → «María Fernanda L.»: el nombre como lo muestra Google, sin el apellido completo. */
export function autorCorto(nombre: string) {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length <= 1) return partes[0] ?? "";
  const ultimo = partes.pop()!;
  return `${partes.slice(0, 2).join(" ")} ${ultimo[0]!.toUpperCase()}.`;
}

/** La primera frase que se lee sola: entre 20 y 140 letras. */
export function fraseCorta(texto: string): string | undefined {
  const limpio = texto.replace(/\s+/g, " ").trim();
  if (limpio.length < 20) return undefined;
  if (limpio.length <= 140) return limpio;
  const corte = limpio.slice(0, 140).match(/^.{20,}[.!?](?=\s|$)/)?.[0];
  return corte ?? `${limpio.slice(0, 137).replace(/\s+\S*$/, "")}…`;
}

/** Las mejores frases: de 4 o 5 estrellas, en español primero, sin repetir autor, hasta 3. */
export function elegirOpiniones(resenas: ResenaGoogle[]): Opinion[] {
  const out: Opinion[] = [];
  const vistos = new Set<string>();
  const orden = [...resenas].sort((a, b) => Number((b.originalText ?? b.text)?.languageCode === "es") - Number((a.originalText ?? a.text)?.languageCode === "es") || (b.rating ?? 0) - (a.rating ?? 0));
  for (const r of orden) {
    if ((r.rating ?? 0) < 4) continue;
    const t = r.originalText?.languageCode === "es" ? r.originalText.text : r.text?.text ?? r.originalText?.text;
    const texto = t ? fraseCorta(t) : undefined;
    const autor = autorCorto(r.authorAttribution?.displayName ?? "");
    if (!texto || !autor || vistos.has(autor)) continue;
    vistos.add(autor);
    out.push({ texto, autor, estrellas: r.rating! });
    if (out.length === 3) break;
  }
  return out;
}

/** Pide las reseñas de un lugar a Google. Sin clave o si falla, ninguna (y no se vuelve a pedir hasta dentro de un mes). */
export async function opinionesDelLugar(idLugar: string, f: typeof fetch = fetch): Promise<Opiniones | undefined> {
  const clave = clavePlaces();
  if (!clave || !/^[A-Za-z0-9_-]{10,}$/.test(idLugar)) return undefined;
  try {
    const r = await f(`${urlPlaces()}/v1/places/${idLugar}?languageCode=es`, { headers: { "x-goog-api-key": clave, "x-goog-fieldmask": "reviews" }, signal: AbortSignal.timeout(4000) });
    if (!r.ok) return { cuando: new Date().toISOString(), frases: [] };
    const j = (await r.json()) as { reviews?: ResenaGoogle[] };
    return { cuando: new Date().toISOString(), frases: elegirOpiniones(j.reviews ?? []) };
  } catch {
    return undefined;
  }
}

/** Si hace falta pedirlas: nunca pedidas, o pedidas hace más de un mes y vinieron vacías. */
export const faltanOpiniones = (o: Opiniones | undefined, ahora = Date.now()) => !o || (!o.frases.length && ahora - Date.parse(o.cuando) > 30 * 86_400_000);
