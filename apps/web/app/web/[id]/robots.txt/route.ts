// Quién puede leer la web (sistema/138): todos los buscadores y también la IA (ChatGPT, Claude, Gemini, Perplexity).
import { baseUrl } from "@/lib/base";
import { estadoWeb, urlWeb } from "@/lib/web-unmake";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = await estadoWeb(id).catch(() => undefined);
  const base = e ? urlWeb(e, id, await baseUrl()) : `${await baseUrl()}/web/${id}`;
  const robots = ["*", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended"].map((a) => `User-agent: ${a}\nAllow: /\n`).join("\n");
  return new Response(`${robots}\nSitemap: ${base}/sitemap.xml\n`, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
