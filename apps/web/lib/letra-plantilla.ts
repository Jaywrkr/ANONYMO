// La letra de cada plantilla, para dibujar las piezas de contenido del cliente con la misma de su web (sistema/228).
// Título y cuerpo, y cómo cargar sus archivos solo cuando hacen falta (cada web usa una o dos familias).
import type { PlantillaMuestra } from "@anonymo/pipeline";

export interface LetraPlantilla {
  titulo: { familia: string; peso: number; cursiva?: boolean; mayus?: boolean; /** Qué tan apretado va el interlineado del título. */ alto?: number };
  cuerpo: { familia: string; peso: number };
  cargar: () => Promise<unknown>;
}

const t = (familia: string, peso: number, extra: Partial<LetraPlantilla["titulo"]> = {}) => ({ familia, peso, ...extra });
const c = (familia: string, peso = 400) => ({ familia, peso });

export const LETRAS: Record<PlantillaMuestra, LetraPlantilla> = {
  sonrisa: { titulo: t("Outfit Variable", 600), cuerpo: c("Outfit Variable"), cargar: () => import("@fontsource-variable/outfit/wght.css") },
  refugio: { titulo: t("Hanken Grotesk Variable", 600), cuerpo: c("Hanken Grotesk Variable"), cargar: () => import("@fontsource-variable/hanken-grotesk/wght.css") },
  rocio: { titulo: t("Italiana", 400, { alto: 1.12 }), cuerpo: c("Jost Variable"), cargar: () => Promise.all([import("@fontsource/italiana/400.css"), import("@fontsource-variable/jost/wght.css")]) },
  ocaso: { titulo: t("Newsreader Variable", 300, { alto: 1.1 }), cuerpo: c("Figtree Variable"), cargar: () => Promise.all([import("@fontsource-variable/newsreader/opsz.css"), import("@fontsource-variable/figtree/wght.css")]) },
  arcilla: { titulo: t("Gloock", 400, { alto: 1.1 }), cuerpo: c("DM Sans Variable"), cargar: () => Promise.all([import("@fontsource/gloock/400.css"), import("@fontsource-variable/dm-sans/wght.css")]) },
  bruma: { titulo: t("Archivo Variable", 600), cuerpo: c("Archivo Variable"), cargar: () => import("@fontsource-variable/archivo/wght.css") },
  pausa: { titulo: t("Albert Sans Variable", 500), cuerpo: c("Albert Sans Variable"), cargar: () => import("@fontsource-variable/albert-sans/wght.css") },
  esmalte: { titulo: t("Figtree Variable", 700), cuerpo: c("Figtree Variable"), cargar: () => import("@fontsource-variable/figtree/wght.css") },
  piedra: { titulo: t("Work Sans Variable", 400), cuerpo: c("Work Sans Variable"), cargar: () => import("@fontsource-variable/work-sans/wght.css") },
  brotes: { titulo: t("Fredoka Variable", 600), cuerpo: c("Nunito Variable"), cargar: () => Promise.all([import("@fontsource-variable/fredoka/wght.css"), import("@fontsource-variable/nunito/wght.css")]) },
  brasa: { titulo: t("Anton", 400, { mayus: true, alto: 1.08 }), cuerpo: c("Space Grotesk Variable"), cargar: () => Promise.all([import("@fontsource/anton/400.css"), import("@fontsource-variable/space-grotesk/wght.css")]) },
  mantel: { titulo: t("Cormorant Garamond Variable", 400, { cursiva: true, alto: 1.08 }), cuerpo: c("Jost Variable"), cargar: () => Promise.all([import("@fontsource-variable/cormorant-garamond/wght-italic.css"), import("@fontsource-variable/jost/wght.css")]) },
  atelier: { titulo: t("Bodoni Moda Variable", 400, { alto: 1.1 }), cuerpo: c("Albert Sans Variable"), cargar: () => Promise.all([import("@fontsource-variable/bodoni-moda/opsz.css"), import("@fontsource-variable/albert-sans/wght.css")]) },
  navaja: { titulo: t("Oswald Variable", 600, { mayus: true, alto: 1.12 }), cuerpo: c("Oswald Variable", 300), cargar: () => import("@fontsource-variable/oswald/wght.css") },
  pulso: { titulo: t("Archivo Variable", 800), cuerpo: c("Archivo Variable"), cargar: () => import("@fontsource-variable/archivo/wght.css") },
  toga: { titulo: t("Libre Caslon Text", 400, { alto: 1.14 }), cuerpo: c("Hanken Grotesk Variable"), cargar: () => Promise.all([import("@fontsource/libre-caslon-text/400.css"), import("@fontsource-variable/hanken-grotesk/wght.css")]) },
  taller: { titulo: t("Familjen Grotesk Variable", 600), cuerpo: c("Familjen Grotesk Variable"), cargar: () => import("@fontsource-variable/familjen-grotesk/wght.css") },
  nitido: { titulo: t("Schibsted Grotesk Variable", 700), cuerpo: c("Schibsted Grotesk Variable"), cargar: () => import("@fontsource-variable/schibsted-grotesk/wght.css") },
  grafico: { titulo: t("Bricolage Grotesque Variable", 800), cuerpo: c("DM Sans Variable"), cargar: () => Promise.all([import("@fontsource-variable/bricolage-grotesque/wdth.css"), import("@fontsource-variable/dm-sans/wght.css")]) },
  sereno: { titulo: t("Italiana", 400, { alto: 1.12 }), cuerpo: c("Karla Variable"), cargar: () => Promise.all([import("@fontsource/italiana/400.css"), import("@fontsource-variable/karla/wght.css")]) },
  mosaico: { titulo: t("Gloock", 400, { alto: 1.1 }), cuerpo: c("Work Sans Variable"), cargar: () => Promise.all([import("@fontsource/gloock/400.css"), import("@fontsource-variable/work-sans/wght.css")]) },
  revista: { titulo: t("Fraunces Variable", 800, { alto: 1.04 }), cuerpo: c("Outfit Variable"), cargar: () => Promise.all([import("@fontsource-variable/fraunces/full.css"), import("@fontsource-variable/outfit/wght.css")]) },
  noche: { titulo: t("Syne Variable", 800, { mayus: true, alto: 1.06 }), cuerpo: c("Sora Variable"), cargar: () => Promise.all([import("@fontsource-variable/syne/wght.css"), import("@fontsource-variable/sora/wght.css")]) },
};
