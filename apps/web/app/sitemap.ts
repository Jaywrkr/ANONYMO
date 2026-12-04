import type { MetadataRoute } from "next";
import { CASOS } from "@/lib/casos";

const base = () => (process.env.ANONYMO_URL ?? "http://localhost:3000").replace(/\/$/, "");

// Mapa del sitio de Unmake (web/186-187): la portada y los casos en español e inglés, el contacto y la privacidad.
export default function sitemap(): MetadataRoute.Sitemap {
  const ahora = new Date();
  const fila = (r: string, prioridad: number) => ({ url: `${base()}${r === "/" ? "" : r}`, lastModified: ahora, changeFrequency: "weekly" as const, priority: prioridad });
  return [fila("/", 1), fila("/en", 0.9), ...CASOS.map((c) => fila(`/casos/${c.slug}`, 0.8)), ...CASOS.map((c) => fila(`/en/casos/${c.slug}`, 0.7)), fila("/contacto", 0.6), fila("/privacidad", 0.3), fila("/en/privacy", 0.3), fila("/llms.txt", 0.3)];
}
