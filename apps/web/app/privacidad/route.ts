import { htmlPrivacidad } from "@/lib/privacidad-html";

// Política de privacidad (web/187): HTML puro, hecho al publicar.
export const dynamic = "force-static";

export function GET() {
  return new Response(htmlPrivacidad(false), { headers: { "content-type": "text/html; charset=utf-8" } });
}
