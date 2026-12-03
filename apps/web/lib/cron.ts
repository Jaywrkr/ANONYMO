// Tareas programadas de Vercel (sistema/170): solo pasan con CRON_SECRET, comparado sin dar pistas por el tiempo.
// Sin CRON_SECRET no se abren a nadie.
import { timingSafeEqual } from "node:crypto";

export function cronValido(req: Request) {
  const secreto = process.env.CRON_SECRET;
  if (!secreto) return false;
  const a = Buffer.from(req.headers.get("authorization") ?? "");
  const b = Buffer.from(`Bearer ${secreto}`);
  return a.length === b.length && timingSafeEqual(a, b);
}
