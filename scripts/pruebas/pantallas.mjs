// Capturas de todas las pantallas de la venta y del cliente (sistema/153), en computadora y celular, con datos de prueba
// en cada etapa: para revisarlas como diseño (espacio, jerarquía, botones, flujo). Con nube.sh levantado.
// Uso: node scripts/pruebas/pantallas.mjs [carpeta]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const dir = process.argv[2] ?? "/tmp/anonymo-pruebas/pantallas";
mkdirSync(dir, { recursive: true });
const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.route(/unsplash\.com/, (r) => r.fulfill({ status: 200, contentType: "image/svg+xml", body: "<svg xmlns='http://www.w3.org/2000/svg' width='800' height='1000'><rect width='100%' height='100%' fill='#9a8f80'/></svg>" }));
const p = await ctx.newPage();
await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);

// Datos: una barbería recién contactada, un odontólogo que pidió su web y un restaurante con su web en vivo.
const datos = await p.evaluate(async () => {
  const j = (u, m, b) => fetch(u, { method: m, headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json());
  const nuevo = async (nombre, rubro, tel) => (await j("/estudio/clientes/prueba", "POST", { nombre, rubro, telefono: tel })).id;
  const a = await nuevo("Barbería Norte Prueba", "barbería", "099 555 0101");
  await j(`/estudio/clientes/${a}`, "PATCH", { aprobar: true }); await j(`/estudio/clientes/${a}`, "PATCH", { estado: "contactado" });
  const b = await nuevo("Dental Andes Prueba", "odontólogo", "099 555 0102");
  await j(`/estudio/clientes/${b}`, "PATCH", { aprobar: true }); await j(`/estudio/clientes/${b}`, "PATCH", { estado: "contactado" }); await j(`/estudio/clientes/${b}`, "PATCH", { quiereAMano: true });
  const c = await nuevo("Casa Olivo Prueba", "restaurante", "099 555 0103");
  await j(`/estudio/clientes/${c}`, "PATCH", { aprobar: true }); await j(`/estudio/clientes/${c}`, "PATCH", { estado: "contactado" }); await j(`/estudio/clientes/${c}`, "PATCH", { quiereAMano: true });
  const v = await j(`/estudio/clientes/${c}/venta`, "POST", { accion: "pago" });
  const info = await j(`/estudio/clientes/${a}`, "GET");
  return { a, b, c, proyecto: v.prospecto?.proyectoId, muestra: info.prospecto?.muestra };
});
await p.goto(`${B}/estudio/${datos.proyecto}/web`);
await p.locator("button[value=activar]").click();
await p.locator("button[value=apagar]").waitFor();
const crudo = await p.locator("[data-panel-cliente] a[href*=\"/portal/\"]").first().getAttribute("href");
const panel = crudo ? (({ pathname, search }) => pathname + search)(new URL(crudo, B)) : undefined;
const propuesta = datos.muestra?.replace("/m/", "/p/");

const PANTALLAS = [
  ["01-inicio", "/estudio"],
  ["02-hoy", "/estudio/clientes/hoy"],
  ["03-hoy-cobrar", "/estudio/clientes/hoy?paso=cobrar"],
  ["04-hoy-publicar", "/estudio/clientes/hoy?paso=publicar"],
  ["05-embudo", "/estudio/clientes"],
  ["06-lista-iman", "/estudio/clientes/nuevos"],
  ["07-muestras", "/estudio/clientes/muestras"],
  ["07b-por-etapa", "/estudio/clientes/tablero"],
  ["03b-hoy-cuidar", "/estudio/clientes/hoy?paso=cuidar"],
  ["08-plantillas", "/estudio/clientes/plantillas"],
  ["09-guia", `/estudio/clientes/guia?id=${datos.b}`],
  ["10-proyecto", `/estudio/${datos.proyecto}`],
  ["11-su-web", `/estudio/${datos.proyecto}/web`],
  ["12-editor", `/estudio/${datos.proyecto}/web/editar`],
  ["13-informe", `/estudio/${datos.proyecto}/web/informe`],
  ["14-panel-cliente", panel],
  ["14b-panel-editar", panel && panel + "&ver=editar"],
  ["14c-panel-asistente", panel && panel + "&ver=asistente"],
  ["14d-panel-resenas", panel && panel + "&ver=resenas"],
  ["15-portal", panel?.replace("/mi-web", "")],
  ["16-muestra", datos.muestra?.replace(B, "")],
  ["17-propuesta", propuesta?.replace(B, "")],
  ["18-web", `/web/${datos.proyecto}`],
];
for (const [nombre, ruta] of PANTALLAS) {
  if (!ruta) { console.log(`sin ruta: ${nombre}`); continue; }
  for (const [aparato, vp] of [["pc", { width: 1440, height: 900 }], ["cel", { width: 390, height: 844 }]]) {
    await p.setViewportSize(vp);
    const r = await p.goto(`${B}${ruta}`).catch(() => null);
    await p.waitForTimeout(ruta.startsWith("/m/") ? 3200 : 1500);
    await p.screenshot({ path: join(dir, `${nombre}-${aparato}.png`), fullPage: true }).catch(() => {});
    if (r && r.status() >= 400) console.log(`${nombre}: ${r.status()}`);
  }
}
console.log(JSON.stringify({ ...datos, panel }));
await nav.close();
