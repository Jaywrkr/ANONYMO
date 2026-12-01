// Los dominios propios de las webs Unmake (sistema/141): «clinicasol.com» → el proyecto de su web.
// Un solo índice chico (_dominios/indice/dominios.json) que lee el primer filtro de cada pedido para saber qué web mostrar.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { carpeta } from "./almacen.ts";
import { leerSuelto, nubeActiva, subirSuelto } from "./nube.ts";

const REL = "_dominios/indice/dominios.json";
const local = () => join(carpeta(), REL);

/** «https://www.ClinicaSol.com/» → «clinicasol.com». Undefined si no parece un dominio. */
export function limpiarDominio(x: string): string | undefined {
  const d = x.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "");
  return /^(?!-)[a-z0-9-]{1,63}(\.[a-z0-9-]{1,63})*\.[a-z]{2,}$/.test(d) && !/(^|\.)(unmake\.studio|vercel\.app|localhost)$/.test(d) ? d : undefined;
}

export async function leerDominios(): Promise<Record<string, string>> {
  try {
    if (nubeActiva()) { const b = await leerSuelto(REL); return b ? JSON.parse(Buffer.from(b).toString("utf8")) : {}; }
    return existsSync(local()) ? JSON.parse(readFileSync(local(), "utf8")) : {};
  } catch { return {}; }
}

/** Une (o suelta, con null) un dominio a un proyecto. Un dominio es de un solo proyecto. */
export async function unirDominio(id: string, dominio: string | null): Promise<Record<string, string>> {
  const m = await leerDominios();
  for (const [d, p] of Object.entries(m)) if (p === id) delete m[d];
  if (dominio) {
    if (m[dominio] && m[dominio] !== id) throw new Error(`El dominio ${dominio} ya es de otra web.`);
    m[dominio] = id;
  }
  const json = JSON.stringify(m, null, 1);
  if (nubeActiva()) await subirSuelto(REL, new TextEncoder().encode(json), "application/json");
  else { mkdirSync(join(carpeta(), "_dominios", "indice"), { recursive: true }); writeFileSync(`${local()}.tmp`, json); renameSync(`${local()}.tmp`, local()); }
  return m;
}
