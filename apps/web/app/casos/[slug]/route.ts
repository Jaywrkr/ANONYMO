import { CASOS, casoPorSlug } from "@/lib/casos";
import { htmlCaso } from "@/lib/caso-html";

// Cada caso con su propia dirección (web/186): unmake.studio/casos/coresolutions. HTML puro, hecho al publicar.
export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return CASOS.map((c) => ({ slug: c.slug }));
}

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const c = casoPorSlug((await params).slug);
  if (!c) return new Response("No encontrado", { status: 404 });
  return new Response(htmlCaso(c), { headers: { "content-type": "text/html; charset=utf-8" } });
}
