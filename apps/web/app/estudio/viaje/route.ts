// La guía de decisiones del viaje (sistema/261): 70 preguntas para decidir entre socios, una por pantalla.
// Solo con sesión del estudio. El celular la guarda (sw-estudio.js) y después abre sin internet.
import { redirect } from "next/navigation";
import { quienEsta } from "@/lib/estudio";
import { VIAJE_HTML } from "@/lib/viaje-html";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await quienEsta())) redirect("/entrar");
  return new Response(VIAJE_HTML, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
}
