// La web Unmake (sistema/138): la plantilla de la muestra con los datos del negocio, en vivo.
// Aquí vive lo que comparten la muestra, la web en vivo y el estudio: sus fotos, leer su estado y lo que leen Google y la IA.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { estadoDeTexto, leerMiWeb, carpeta, fotosDeRubro, fotosDePlantilla, plantillaDe, fotosLibres, avisarUso, FOTOS_MAX, idMuestra, leerRemotoBytes, nubeActiva, REL_MIWEB, rotar, type ContenidoMuestra, type EstadoMiWeb, type Prospecto } from "@anonymo/pipeline";
import { nota } from "@/components/muestra/Cielo";

export interface Credito { fuente: string; autores: string[]; enlace: string }

/** Las fotos de su muestra: las que subió el negocio o, si no, las elegidas para su rubro (sistema/131). */
export async function fotosDeMuestra(p: Prospecto): Promise<{ fotos: string[]; creditos: Credito[]; propias: number }> {
  const id = idMuestra(p);
  const sello = encodeURIComponent(p.actualizado.slice(0, 19));
  const propias = Array.from({ length: Math.min(p.fotos ?? 0, FOTOS_MAX) }, (_, i) => `/m/${id}/fotos/${i + 1}?v=${sello}`);
  if (propias.length) return { fotos: propias, creditos: [], propias: propias.length };
  // Las plantillas que comparten rubro con otra traen su propia serie (sistema/215).
  const propia = fotosDePlantilla(plantillaDe(p));
  const elegidas = propia.length ? propia : fotosDeRubro(p.rubro);
  const extra = rotar(elegidas.length ? elegidas : await fotosLibres(p.rubro).catch(() => []), id).slice(0, 10);
  avisarUso(extra);
  const creditos = extra.length ? [{ fuente: extra[0]!.fuente, enlace: extra[0]!.fuente === "Unsplash" ? "https://unsplash.com/?utm_source=unmake&utm_medium=referral" : "https://www.pexels.com", autores: [...new Set(extra.map((x) => x.autor))] }] : [];
  return { fotos: extra.map((x) => x.url), creditos, propias: 0 };
}

async function leer(id: string, rel: string): Promise<Uint8Array | undefined> {
  if (nubeActiva()) return leerRemotoBytes(id, rel);
  const p = join(carpeta(), id, rel);
  return existsSync(p) ? new Uint8Array(readFileSync(p)) : undefined;
}

/** El estado de su web, leído directo de la nube (la web pública no baja el proyecto entero). */
export async function estadoWeb(id: string): Promise<EstadoMiWeb | undefined> {
  if (!/^[a-z0-9_-]+$/.test(id)) return;
  const [b, proyecto] = await Promise.all([leer(id, REL_MIWEB), leer(id, "estado.json").catch(() => undefined)]);
  // Un proyecto en la papelera (sistema/143) deja de mostrar su web; si se restaura, vuelve sola.
  if (proyecto && (JSON.parse(Buffer.from(proyecto).toString("utf8")) as { papelera?: unknown }).papelera) return undefined;
  return b ? estadoDeTexto(Buffer.from(b).toString("utf8")) : undefined;
}

/** Su WhatsApp, listo para wa.me: «099 123 4567» → «593991234567». */
export function whatsappDe(c: Pick<ContenidoMuestra, "telefono">) {
  let d = (c.telefono ?? "").replace(/\D/g, "");
  if (d.startsWith("0")) d = `593${d.slice(1)}`;
  return d.length >= 9 ? d : undefined;
}

const DIAS: Record<string, string[]> = { lunes: ["Monday"], martes: ["Tuesday"], miercoles: ["Wednesday"], jueves: ["Thursday"], viernes: ["Friday"], sabado: ["Saturday"], domingo: ["Sunday"] };
const ORDEN = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"];
const sinTilde = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
/** «Lunes a viernes» → los días en inglés de schema.org. */
function diasDe(texto: string): string[] {
  const t = sinTilde(texto);
  const rango = t.match(/(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\s+a\s+(lunes|martes|miercoles|jueves|viernes|sabado|domingo)/);
  if (rango) { const a = ORDEN.indexOf(rango[1]!), b = ORDEN.indexOf(rango[2]!); return ORDEN.slice(a, b + 1).flatMap((d) => DIAS[d]!); }
  return ORDEN.filter((d) => t.includes(d)).flatMap((d) => DIAS[d]!);
}

/** El tipo de negocio de schema.org que mejor le queda. */
function tipoDe(rubro: string) {
  const r = sinTilde(rubro);
  if (/odont|dental|dentist/.test(r)) return "Dentist";
  if (/psicolog|terapeut/.test(r)) return "Psychologist";
  if (/medic|doctor|pediatr|dermatolog|clinica|fisioter/.test(r)) return "MedicalClinic";
  if (/abogad|legal|notar|contad/.test(r)) return "LegalService";
  if (/barber/.test(r)) return "BarberShop";
  if (/belleza|salon|spa|estetic|unas/.test(r)) return "BeautySalon";
  if (/restaurant/.test(r)) return "Restaurant";
  if (/hamburgues|comida|pizz|food|cafe|cafeteria|panader/.test(r)) return "FoodEstablishment";
  if (/gimnasio|gym|crossfit/.test(r)) return "ExerciseGym";
  if (/guarder|ninos|infantil/.test(r)) return "ChildCare";
  if (/taller|mecanic|auto/.test(r)) return "AutoRepair";
  return "LocalBusiness";
}

/** Los datos del negocio para Google y la IA (schema.org). Solo lo que se sabe: nada inventado. */
export function datosNegocio(c: ContenidoMuestra, url: string) {
  const negocio: Record<string, unknown> = {
    "@context": "https://schema.org", "@type": tipoDe(c.rubro), name: c.nombre, description: c.bajada, url,
    address: { "@type": "PostalAddress", streetAddress: c.direccion || undefined, addressLocality: c.ciudad, addressCountry: "EC" },
    telephone: c.telefono || undefined,
    hasMap: c.mapa || undefined,
    openingHoursSpecification: c.horarioReal ? c.horario.flatMap(([dias, horas]) => {
      const m = horas.match(/(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/);
      return m ? [{ "@type": "OpeningHoursSpecification", dayOfWeek: diasDe(dias), opens: m[1], closes: m[2] }] : [];
    }) : undefined,
    makesOffer: c.servicios.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s } })),
    aggregateRating: c.estrellas && c.resenas ? { "@type": "AggregateRating", ratingValue: c.estrellas, reviewCount: c.resenas } : undefined,
  };
  return JSON.stringify(negocio);
}

/** Las preguntas frecuentes que se pueden contestar con lo que se sabe del negocio. */
export function preguntasFrecuentes(c: ContenidoMuestra): [string, string][] {
  const q: [string, string][] = [];
  if (c.direccion) q.push([`¿Dónde queda ${c.nombre}?`, `En ${c.direccion}, ${c.ciudad}.`]);
  if (c.horarioReal && c.horario.length) q.push(["¿Qué horario tienen?", c.horario.map(([d, h]) => `${d}: ${h}`).join(". ") + "."]);
  if (c.servicios.length) q.push(["¿Qué servicios ofrecen?", `${c.servicios.join(", ")}.`]);
  if (c.telefono) q.push(["¿Cómo agendo o pregunto algo?", `Por WhatsApp o llamando al ${c.telefono}.`]);
  if (c.estrellas && c.resenas) q.push(["¿Qué opinan sus clientes?", `Tienen ${nota(c.estrellas)} de 5 en Google con ${c.resenas} reseñas.`]);
  return q;
}

export const datosPreguntas = (q: [string, string][]) => JSON.stringify({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: q.map(([n, r]) => ({ "@type": "Question", name: n, acceptedAnswer: { "@type": "Answer", text: r } })),
});

/** El resumen en texto para la IA (llms.txt). */
export function resumenIA(c: ContenidoMuestra, url: string) {
  const l = [`# ${c.nombre}`, "", `> ${c.bajada}`, "", `${c.rubro} en ${c.ciudad}.`];
  if (c.direccion) l.push(`- Dirección: ${c.direccion}, ${c.ciudad}`);
  if (c.telefono) l.push(`- Teléfono y WhatsApp: ${c.telefono}`);
  if (c.horarioReal) l.push(`- Horario: ${c.horario.map(([d, h]) => `${d} ${h}`).join("; ")}`);
  if (c.servicios.length) l.push(`- Servicios: ${c.servicios.join(", ")}`);
  if (c.estrellas && c.resenas) l.push(`- En Google: ${nota(c.estrellas)} de 5 con ${c.resenas} reseñas`);
  if (c.mapa) l.push(`- Mapa: ${c.mapa}`);
  l.push(`- Web: ${url}`);
  for (const [q, r] of preguntasFrecuentes(c)) l.push("", `## ${q}`, r);
  return l.join("\n") + "\n";
}

/** Lo que no puede ser el nombre de una web en unmake.studio (sistema/143): son del estudio. */
export const SUBDOMINIOS_RESERVADOS = new Set(["www", "estudio", "app", "api", "admin", "portal", "mail", "correo", "jay", "luna", "unmake", "web", "m", "p", "w"]);

/** Su web vive en <id>.unmake.studio mientras no tenga dominio propio (sistema/143). Solo en línea y con un nombre que sirva. */
export const subdominioDe = (id: string, base: string) =>
  /(^|\.)unmake\.studio$/.test(base.replace(/^https?:\/\//, "").replace(/[:/].*$/, "")) && /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(id) && !SUBDOMINIOS_RESERVADOS.has(id)
    ? `${id}.unmake.studio` : undefined;

/** La dirección pública de su web: su dominio propio si lo tiene (sistema/141); si no, <id>.unmake.studio; en local, /web/<id>. */
export const urlWeb = (e: Pick<EstadoMiWeb, "dominio">, id: string, base: string) => {
  if (e.dominio) return `https://${e.dominio}`;
  const sub = subdominioDe(id, base);
  return sub ? `https://${sub}` : `${base}/web/${id}`;
};

/** Un proyecto que salió de una muestra (sistema/143): su web ya existe y no pasa por el plan de los agentes (sistema/153). */
export const esWebDeMuestra = (p: { pedido: { descripcion?: string } }) => !!p.pedido.descripcion?.includes("PARTE DE SU MUESTRA");
/** Viene de su muestra y su web ya está creada (sistema/153): no hay plan de agentes que mostrar, lo suyo es «Su web». */
export const yaEsSuWeb = (p: { pedido: { id: string; descripcion?: string } }) => esWebDeMuestra(p) && !!leerMiWeb(p.pedido.id)?.plantilla;

/** La nota de calidad antes de publicar (sistema/165): lo que hace que su web funcione, la encuentre Google y se vea suya.
 *  Se mide una sola vez, al publicar, con lo que ya está guardado: no gasta nada. «grave» frena la publicación. */
export function notaDeCalidad(w: { contenido: ContenidoMuestra; fotos: string[] }) {
  const c = w.contenido;
  const ejemploModulo = !!(c.modulos?.catalogo?.ejemplo || c.modulos?.cotizador?.ejemplo);
  const puntos = [
    { ok: !!whatsappDe(c), texto: "Su WhatsApp", falta: "Falta su WhatsApp: los botones no llevan a ningún lado", grave: true },
    { ok: !!c.direccion?.trim() && !!c.ciudad?.trim(), texto: "Dirección y ciudad", falta: "Falta su dirección: Google no sabe dónde está", grave: true },
    { ok: !!c.horarioReal, texto: "Horario confirmado", falta: "El horario es de ejemplo", grave: false },
    { ok: !!c.propia, texto: "Sus servicios", falta: "Los servicios son de ejemplo para su rubro", grave: false },
    { ok: w.fotos.some((f) => f.includes("/fotos/")), texto: "Fotos de su negocio", falta: "Las fotos son de ejemplo", grave: false },
    { ok: (c.bajada ?? "").length >= 50 && (c.bajada ?? "").length <= 180, texto: "Descripción para Google", falta: "La descripción para Google es muy corta o muy larga", grave: false },
    { ok: !ejemploModulo, texto: "Precios del catálogo", falta: "Los precios del catálogo o cotizador son de ejemplo", grave: true },
  ];
  const nota = Math.round((puntos.filter((p) => p.ok).length / puntos.length) * 10);
  return { nota, faltan: puntos.filter((p) => !p.ok).map((p) => ({ texto: p.falta, grave: p.grave })), graves: puntos.some((p) => !p.ok && p.grave) };
}
