import { CASOS, casoPorSlug } from "@/lib/casos";
import { htmlCaso } from "@/lib/caso-html";

// El caso en inglés (web/187): unmake.studio/en/casos/coresolutions.
export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return CASOS.map((c) => ({ slug: c.slug }));
}

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const c = casoPorSlug((await params).slug);
  if (!c) return new Response("Not found", { status: 404 });
  return new Response(htmlCaso(c, true), { headers: { "content-type": "text/html; charset=utf-8" } });
}
