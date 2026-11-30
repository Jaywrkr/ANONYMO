// Las fotos de la muestra (sistema/130): primero las del propio negocio en Google Maps, después fotos libres de Pexels
// que calcen con su rubro. Así la muestra abre con algo suyo, no con un bloque de color.
// Google no deja guardar sus fotos: se pide la lista por el id del lugar (con caché corta) y cada foto se pide al abrirla.
import { clavePlaces } from "./buscar-lugares.ts";

const urlPlaces = () => process.env.GOOGLE_PLACES_URL?.trim() || "https://places.googleapis.com";
const urlPexels = () => process.env.PEXELS_URL?.trim() || "https://api.pexels.com";
export const clavePexels = () => process.env.PEXELS_API_KEY?.trim() || undefined;

/** Una foto del negocio en Google: su nombre interno (para pedirla), tamaño y quién la subió. */
export interface FotoGoogle { nombre: string; ancho: number; alto: number; autor: string; delDueno: boolean }
/** Una foto libre: la dirección directa y el crédito al fotógrafo. */
export interface FotoLibre { url: string; ancho: number; alto: number; autor: string; enlace: string }

const HORAS = 6 * 3600_000;
const cache = new Map<string, { hasta: number; valor: unknown }>();
async function conCache<T>(clave: string, fn: () => Promise<T>): Promise<T> {
  const c = cache.get(clave);
  if (c && c.hasta > Date.now()) return c.valor as T;
  const valor = await fn();
  cache.set(clave, { hasta: Date.now() + HORAS, valor });
  return valor;
}

const normal = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/**
 * Las mejores fotos del negocio en Google (hasta 6): primero las que subió el dueño, después las horizontales y grandes.
 * Sin clave o si Google falla, ninguna: la muestra sigue con lo que haya.
 */
export async function fotosDelLugar(idLugar: string, nombreNegocio: string, f: typeof fetch = fetch): Promise<FotoGoogle[]> {
  const clave = clavePlaces();
  if (!clave || !/^[A-Za-z0-9_-]{10,}$/.test(idLugar)) return [];
  return conCache(`g:${idLugar}`, async () => {
    try {
      const r = await f(`${urlPlaces()}/v1/places/${idLugar}`, { headers: { "x-goog-api-key": clave, "x-goog-fieldmask": "photos" }, signal: AbortSignal.timeout(8000) });
      if (!r.ok) return [];
      const j = (await r.json()) as { photos?: { name: string; widthPx?: number; heightPx?: number; authorAttributions?: { displayName?: string }[] }[] };
      const negocio = normal(nombreNegocio);
      const todas = (j.photos ?? []).map((p) => {
        const autor = p.authorAttributions?.[0]?.displayName ?? "";
        const a = normal(autor);
        return { nombre: p.name, ancho: p.widthPx ?? 0, alto: p.heightPx ?? 0, autor, delDueno: !!a && (negocio.includes(a) || a.includes(negocio.split(" ").slice(0, 2).join(" "))) };
      }).filter((p) => p.nombre && p.ancho >= 600);
      const puntos = (p: FotoGoogle) => (p.delDueno ? 4 : 0) + (p.ancho >= p.alto ? 2 : 0) + (p.ancho >= 1200 ? 1 : 0);
      return todas.sort((x, y) => puntos(y) - puntos(x)).slice(0, 6);
    } catch {
      return [];
    }
  });
}

/** La dirección de una foto de Google, lista para mostrar (vence sola: no se guarda). */
export async function urlFotoGoogle(nombre: string, ancho = 1600, f: typeof fetch = fetch): Promise<string | undefined> {
  const clave = clavePlaces();
  if (!clave || !/^places\/[A-Za-z0-9_-]+\/photos\/[A-Za-z0-9_-]+$/.test(nombre)) return undefined;
  return conCache(`u:${nombre}:${ancho}`, async () => {
    try {
      const r = await f(`${urlPlaces()}/v1/${nombre}/media?maxWidthPx=${ancho}&skipHttpRedirect=true`, { headers: { "x-goog-api-key": clave }, signal: AbortSignal.timeout(8000) });
      if (!r.ok) return undefined;
      return ((await r.json()) as { photoUri?: string }).photoUri;
    } catch {
      return undefined;
    }
  });
}

/** Qué buscar en Pexels para cada rubro: escenas del oficio, no caras posando. */
const BUSQUEDAS: [RegExp, string][] = [
  [/odont|dent|ortodon/, "dental clinic interior"],
  [/dermat/, "dermatology skincare clinic"],
  [/psic|terap(ia)? (de )?pareja|salud mental/, "therapy room calm"],
  [/pediat|ni[nñ]os/, "pediatric clinic colorful"],
  [/fisio|rehabil|kinesi/, "physiotherapy clinic"],
  [/nutri/, "healthy food nutrition"],
  [/oftalm|optic|óptic/, "optometry eyewear"],
  [/abogad|legal|notar/, "law office books"],
  [/barber/, "barbershop interior"],
  [/peluq|salon|spa|estet|belleza|u[nñ]as/, "beauty salon interior"],
  [/veterin/, "veterinary clinic dog"],
  [/m[eé]dic|cl[ií]nica|doctor|salud/, "modern medical clinic"],
];
export const busquedaDe = (rubro: string) => BUSQUEDAS.find(([r]) => r.test(normal(rubro)))?.[1] ?? `${normal(rubro)} interior`;

/** Fotos libres de Pexels para el rubro (hasta 6, horizontales). Sin clave, ninguna. */
export async function fotosLibres(rubro: string, f: typeof fetch = fetch): Promise<FotoLibre[]> {
  const clave = clavePexels();
  if (!clave) return [];
  const q = busquedaDe(rubro);
  return conCache(`p:${q}`, async () => {
    try {
      const r = await f(`${urlPexels()}/v1/search?query=${encodeURIComponent(q)}&orientation=landscape&size=large&per_page=12`, { headers: { authorization: clave }, signal: AbortSignal.timeout(8000) });
      if (!r.ok) return [];
      const j = (await r.json()) as { photos?: { width: number; height: number; url: string; photographer: string; src: { large2x?: string; large?: string } }[] };
      return (j.photos ?? []).filter((p) => p.src?.large2x || p.src?.large).slice(0, 6).map((p) => ({ url: (p.src.large2x ?? p.src.large)!, ancho: p.width, alto: p.height, autor: p.photographer, enlace: p.url }));
    } catch {
      return [];
    }
  });
}

/** Para que cada negocio del mismo rubro no abra con la misma foto libre: un orden fijo según su id. */
export function rotar<T>(xs: T[], semilla: string): T[] {
  if (!xs.length) return xs;
  let h = 0;
  for (const c of semilla) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const i = h % xs.length;
  return [...xs.slice(i), ...xs.slice(0, i)];
}
