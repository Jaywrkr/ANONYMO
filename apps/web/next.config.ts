import { join } from "node:path";
import type { NextConfig } from "next";
import { loadEnvConfig } from "@next/env";

// Un solo .env.local en la raíz del repo para la web y para la terminal.
loadEnvConfig(join(process.cwd(), "../.."));

const config: NextConfig = {
  transpilePackages: ["@anonymo/agentes", "@anonymo/pipeline"],
  // Herramientas pesadas del pipeline: se cargan desde node_modules, no se empaquetan.
  serverExternalPackages: ["playwright", "playwright-core", "lighthouse", "@axe-core/playwright", "@sparticuz/chromium"],
  outputFileTracingIncludes: {
    "/trabajo/*": ["../../node_modules/@sparticuz/chromium/bin/**/*"],
    // Departamento de video (sistema/62): FFmpeg y la fuente de los números de las miniaturas.
    // El recorrido de una web en video (sistema/122) se arma con FFmpeg al capturarla.
    "/estudio/cliente/*/capturar": ["../../node_modules/ffmpeg-static/ffmpeg", "../../node_modules/ffmpeg-static/package.json"],
    "/estudio/video/*/paso": ["../../node_modules/ffmpeg-static/ffmpeg", "../../node_modules/ffmpeg-static/package.json", "../../packages/pipeline/src/video/fuentes/*"],
  },
  reactStrictMode: true,
  // Cabeceras de seguridad (sistema/170). El estudio, el panel y entrar no se pueden meter dentro de otra web (evita que
  // alguien los disfrace para hacer tocar botones), y el enlace del panel (lleva su clave en ?t=) nunca se pasa a otro sitio.
  async headers() {
    const base = [{ key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }];
    const propio = [{ key: "X-Frame-Options", value: "SAMEORIGIN" }];
    return [
      { source: "/:ruta*", headers: base },
      { source: "/estudio/:ruta*", headers: propio },
      { source: "/entrar", headers: propio },
      // La guía de decisiones (sistema/262): página suelta que no debe salir en buscadores; su guardado sin internet se revisa siempre.
      { source: "/decisiones/:ruta*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/decisiones/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
      { source: "/portal/:ruta*", headers: [...propio, { key: "Referrer-Policy", value: "no-referrer" }] },
      // Velocidad (web/186): las fuentes no cambian de nombre; el navegador las guarda un año.
      { source: "/fuentes/:f*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    ];
  },
  // La web de Unmake es la portada y su banco de animaciones vive en /lab (sistema/102): páginas estáticas en public/.
  // Los experimentos del lab (web/225) también son estáticos: /lab/respira corre entero en el navegador.
  async rewrites() { return { beforeFiles: [{ source: "/", destination: "/unmake.html" }, { source: "/en", destination: "/unmake-en.html" }, { source: "/lab", destination: "/lab.html" }, { source: "/lab/respira", destination: "/respira.html" }], afterFiles: [], fallback: [] }; },
  // Las páginas de la web anterior ya no existen: llevan a la portada.
  async redirects() { return ["/unmake", "/agentes", "/agentes/:r*", "/casos", "/en/casos", "/proceso", "/sistema"].map((source) => ({ source, destination: "/", permanent: false })); },
  // Precios en la web (web/12): solo si decides publicarlos (PRECIOS_PUBLICOS=1 y TARIFA_HORA).
  // Versión del estudio (sistema/34): hora del build y commit, para verlos en la esquina.
  env: {
    NEXT_PUBLIC_TARIFA: process.env.PRECIOS_PUBLICOS === "1" ? (process.env.TARIFA_HORA ?? "") : "",
    NEXT_PUBLIC_BUILD: new Date().toISOString(),
    NEXT_PUBLIC_COMMIT: (process.env.VERCEL_GIT_COMMIT_SHA ?? "").slice(0, 7),
  },
  // Archivos del cliente: en tu máquina viajan con el formulario (hasta 25 MB cada uno); en línea suben directo a la nube (sistema/35).
  experimental: { serverActions: { bodySizeLimit: "120mb" }, proxyClientMaxBodySize: "120mb" },
};

export default config;
