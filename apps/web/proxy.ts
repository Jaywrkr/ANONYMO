// Primer filtro.
// 1. Dominios propios de las webs Unmake (sistema/141): si el pedido llega por «clinicasol.com», se muestra su web.
// 2. El estudio: sin sesión válida, a /entrar. Las páginas y acciones vuelven a revisar (lib/estudio.ts).
import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, leerSesion, sesionConfigurada } from "./lib/sesion";

/** Los dominios de Unmake y de Vercel: aquí nunca se busca la web de un cliente. */
const propio = (host: string) => /(^|\.)(unmake\.studio|vercel\.app)$/.test(host) || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(host)
  || host === (process.env.ANONYMO_URL ?? "").replace(/^https?:\/\//, "").replace(/[:/].*$/, "");

/** Qué web es cada dominio. Se recuerda 5 minutos para no preguntar en cada pedido. */
const recuerdo = new Map<string, { id: string | null; hasta: number }>();
async function webDe(host: string, origen: string) {
  const ya = recuerdo.get(host);
  if (ya && ya.hasta > Date.now()) return ya.id;
  try {
    const r = await fetch(`${origen}/api/dominio?h=${encodeURIComponent(host)}`, { cache: "no-store" });
    const id = r.ok ? ((await r.json()) as { id: string | null }).id : null;
    recuerdo.set(host, { id, hasta: Date.now() + 5 * 60_000 });
    return id;
  } catch {
    return null;
  }
}

/** Lo de su web que vive en la raíz de su dominio. */
const RAIZ: Record<string, string> = { "/": "", "/llms.txt": "/llms.txt", "/robots.txt": "/robots.txt", "/sitemap.xml": "/sitemap.xml", "/icon": "/icon", "/apple-icon": "/apple-icon", "/opengraph-image": "/opengraph-image" };

/** Lo que no puede ser una web en unmake.studio: son del estudio (igual que en lib/web-unmake.ts). */
const RESERVADOS = new Set(["www", "estudio", "app", "api", "admin", "portal", "mail", "correo", "jay", "luna", "unmake", "web", "m", "p", "w"]);

export default async function proxy(req: NextRequest) {
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").toLowerCase().replace(/:\d+$/, "").replace(/^www\./, "");
  const ruta = req.nextUrl.pathname;
  // Su web en <id>.unmake.studio (sistema/143): el nombre del proyecto es el subdominio. Sin estudio ni nada de Unmake ahí.
  const sub = /^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)\.unmake\.studio$/.exec(host)?.[1];
  if (sub && !RESERVADOS.has(sub)) {
    const destino = RAIZ[ruta];
    if (destino !== undefined) return NextResponse.rewrite(new URL(`/web/${sub}${destino}`, req.nextUrl));
    if (/^\/(estudio|entrar|imprimir|portal|m|p|web)(\/|$)/.test(ruta)) return new NextResponse("No encontrado", { status: 404 });
    return NextResponse.next();
  }
  if (host && !propio(host)) {
    const destino = RAIZ[ruta];
    if (destino !== undefined) {
      const id = await webDe(host, req.nextUrl.origin);
      if (id) return NextResponse.rewrite(new URL(`/web/${id}${destino}`, req.nextUrl));
    }
    // En su dominio no hay estudio ni nada de Unmake.
    if (/^\/(estudio|entrar|imprimir|portal|m|p)(\/|$)/.test(ruta)) return new NextResponse("No encontrado", { status: 404 });
    return NextResponse.next();
  }
  if (!/^\/(estudio|imprimir)(\/|$)/.test(ruta)) return NextResponse.next();
  const local = process.env.NODE_ENV === "development";
  // Sin claves: en local se entra directo; en línea la página da 404 por su cuenta.
  if (!sesionConfigurada()) return NextResponse.next();
  if (!local && process.env.ESTUDIO !== "1") return NextResponse.next();
  if (await leerSesion(req.cookies.get(COOKIE)?.value)) return NextResponse.next();
  const entrar = new URL("/entrar", req.nextUrl);
  entrar.searchParams.set("a", req.nextUrl.pathname);
  return NextResponse.redirect(entrar);
}

// Todo menos los archivos internos de Next y las fotos: el filtro decide por dominio y ruta.
export const config = { matcher: ["/((?!_next/|favicon\\.ico).*)"] };
