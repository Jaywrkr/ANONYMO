import type { MetadataRoute } from "next";
import { CASOS } from "@/lib/casos";

const base = () => (process.env.ANONYMO_URL ?? "http://localhost:3000").replace(/\/$/, "");

// Mapa del sitio de Unmake (web/186): la portada, cada caso con su página y el contacto.
export default function sitemap(): MetadataRoute.Sitemap {
  const ahora = new Date();
  const fila = (r: string, prioridad: number) => ({ url: `${base()}${r === "/" ? "" : r}`, lastModified: ahora, changeFrequency: "weekly" as const, priority: prioridad });
  return [fila("/", 1), ...CASOS.map((c) => fila(`/casos/${c.slug}`, 0.8)), fila("/contacto", 0.6), fila("/llms.txt", 0.3)];
}
