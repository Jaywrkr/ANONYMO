// Agrega o quita el dominio propio de un cliente en el proyecto de Vercel (sistema/157), para que Jay no tenga que
// hacerlo a mano. Necesita VERCEL_TOKEN (y VERCEL_PROYECTO / VERCEL_EQUIPO, con valores por defecto). Sin la clave no
// hace nada y la pantalla muestra el paso manual.
const PROYECTO = () => process.env.VERCEL_PROYECTO ?? "prj_ppb9zhWyVXFwacJ90AsRsq7AalAa";
const EQUIPO = () => process.env.VERCEL_EQUIPO ?? "team_wRgcLCRUOPA8bcpYIpvZZ042";

export const vercelConectado = () => !!process.env.VERCEL_TOKEN;

async function llamar(metodo: string, ruta: string, cuerpo?: unknown) {
  const r = await fetch(`https://api.vercel.com${ruta}${ruta.includes("?") ? "&" : "?"}teamId=${EQUIPO()}`, {
    method: metodo,
    headers: { authorization: `Bearer ${process.env.VERCEL_TOKEN}`, "content-type": "application/json" },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    signal: AbortSignal.timeout(10000),
  });
  if (r.ok || r.status === 404) return;
  const j = (await r.json().catch(() => ({}))) as { error?: { code?: string; message?: string } };
  // Ya estaba en este proyecto: está bien.
  if (j.error?.code === "domain_already_in_use_by_project" || /already (exists|in use) .*this project/i.test(j.error?.message ?? "")) return;
  throw new Error(`Vercel no aceptó el dominio: ${j.error?.message ?? r.status}`);
}

/** Pone el dominio y su www (que lleva al dominio) en el proyecto. */
export async function agregarEnVercel(dominio: string) {
  if (!vercelConectado()) return false;
  await llamar("POST", `/v10/projects/${PROYECTO()}/domains`, { name: dominio });
  await llamar("POST", `/v10/projects/${PROYECTO()}/domains`, { name: `www.${dominio}`, redirect: dominio, redirectStatusCode: 308 });
  return true;
}

/** Lo saca del proyecto (cuando se quita o se cambia por otro). */
export async function quitarDeVercel(dominio: string) {
  if (!vercelConectado()) return;
  await llamar("DELETE", `/v9/projects/${PROYECTO()}/domains/www.${dominio}`);
  await llamar("DELETE", `/v9/projects/${PROYECTO()}/domains/${dominio}`);
}
