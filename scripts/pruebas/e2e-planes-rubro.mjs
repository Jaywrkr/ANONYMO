// Los planes, dichos para cada rubro (sistema/253). Los cuatro planes son los mismos, pero cada negocio los lee con sus
// palabras: en la oferta del estudio (para vender), en «Empieza tu web» (al elegir el rubro) y en «Tu plan» de su panel.
// Uso: bash scripts/pruebas/una.sh e2e-planes-rubro [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-planes-rubro";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 30000) => loc.first().waitFor({ timeout: ms }).then(() => true, () => false);

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 950 }, permissions: ["clipboard-read", "clipboard-write"] });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio/);

  // 1 · En Oferta: se busca el rubro y se ve qué hace su web en cada plan.
  await p.goto(`${B}/estudio/oferta`);
  const caja = p.locator("[data-planes-rubro]");
  await caja.scrollIntoViewIfNeeded();
  exigir(await espera(caja) && await caja.locator("[data-rubro-plan]").count() === 18, "en Oferta están los planes por rubro, con los 18 rubros");
  await caja.locator("[data-buscar-rubro]").fill("hotel");
  exigir(await caja.locator("[data-rubro-plan]").count() === 1 && await espera(caja.locator("[data-planes-del-rubro=hospedaje]")), "al buscar «hotel» queda solo ese rubro, ya elegido");
  exigir(/Reserva por noches/.test(await caja.locator("[data-plan-rubro=negocio]").innerText()) && /USD 57,50/.test(await caja.locator("[data-plan-rubro=negocio]").innerText()), "su plan Negocio dice «Reserva por noches», con el precio con IVA");
  exigir(/Todavía no se vende/.test(await caja.locator("[data-plan-rubro=tienda]").innerText()), "Tienda avisa que todavía no se vende");
  await p.screenshot({ path: join(capturas, "1-planes-por-rubro-en-oferta.png") });
  await caja.getByRole("button", { name: "Copiar estos planes para enviar" }).click();
  const copiado = await p.evaluate(() => navigator.clipboard.readText()).catch(() => "");
  exigir(/Planes de la web para hotel/.test(copiado) && /Negocio · USD 57,50/.test(copiado) && !/Jay|Luna/.test(copiado), "«Copiar» deja el texto listo para mandarlo a mano");
  await caja.locator("[data-buscar-rubro]").fill("");
  await caja.locator("[data-rubro-plan=restaurante]").click();
  exigir(/Reserva de mesa/.test(await caja.locator("[data-plan-rubro=negocio]").innerText()), "en restaurante, el mismo plan dice «Reserva de mesa»");

  // 2 · En «Empieza tu web»: al tocar el rubro, el negocio ve lo que hará su web.
  const enlaceCaja = p.locator("[data-enlace-empezar]");
  if (await enlaceCaja.locator("[data-el-enlace]").count() === 0) await enlaceCaja.locator("[data-encender-enlace]").click();
  await espera(enlaceCaja.locator("[data-el-enlace]"));
  const enlace = (await enlaceCaja.locator("[data-el-enlace]").innerText()).trim();
  const cel = await nav.newContext({ ...devices["iPhone 13"] });
  const n = await cel.newPage();
  n.on("pageerror", (e) => fallas.push(`error en empezar: ${e.message}`));
  await n.goto(enlace.replace(/^https?:\/\/[^/]+/, B));
  exigir(await espera(n.locator("[data-empezar-solo]")) && await n.locator("[data-planes-empezar]").count() === 0, "antes de elegir rubro no se muestran planes");
  await n.locator("[data-rubro=restaurante]").click();
  const pe = n.locator("[data-planes-empezar=restaurante]");
  exigir(await espera(pe) && await pe.locator("li").count() === 3 && /Reserva de mesa/.test(await pe.innerText()) && /tu restaurante/.test(await pe.innerText()), "al tocar «Restaurante» ve los tres planes que se venden, con «Reserva de mesa»");
  await n.locator("[data-rubro=hospedaje]").click();
  exigir(await espera(n.locator("[data-planes-empezar=hospedaje]")) && /Reserva por noches/.test(await n.locator("[data-planes-empezar]").innerText()), "al cambiar a hospedaje cambia a «Reserva por noches»");
  exigir(await n.evaluate(() => document.documentElement.scrollWidth) <= 392, "cabe en el celular");
  await n.locator("[data-planes-empezar]").scrollIntoViewIfNeeded();
  await n.screenshot({ path: join(capturas, "2-planes-al-empezar-celular.png") });

  // 3 · En su panel: «Tu plan» con las palabras de su negocio.
  const hotel = await p.evaluate(async () => {
    const j = (u, m, b) => fetch(u, { method: m, headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json());
    const c = await j("/estudio/clientes/prueba", "POST", { nombre: "Hostal Río Prueba", rubro: "hospedaje", telefono: "099 555 0801" });
    if (!c.id) return { error: JSON.stringify(c) };
    await j(`/estudio/clientes/${c.id}`, "PATCH", { aprobar: true });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { estado: "contactado" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { quiereAMano: true });
    const v = await j(`/estudio/clientes/${c.id}/venta`, "POST", { accion: "pago" });
    return { proyecto: v.prospecto?.proyectoId };
  });
  exigir(!!hotel.proyecto, `un hospedaje de prueba tiene su web (${hotel.proyecto ?? hotel.error})`);
  await p.goto(`${B}/estudio/${hotel.proyecto}/web`);
  await p.getByRole("button", { name: "Poner en vivo" }).click();
  await espera(p.locator("[role=status]:has-text('en vivo')"));
  const panel = new URL(await p.locator("a[href*='/mi-web?t=']").first().getAttribute("href"), B).href;
  const c = await cel.newPage();
  c.on("pageerror", (e) => fallas.push(`error en su panel: ${e.message}`));
  await c.goto(`${panel}&ver=plan`);
  const planes = c.locator("[data-planes-cliente]");
  exigir(await espera(planes) && await planes.locator("[data-para-ti]").count() === 4, "en «Tu plan», cada plan trae lo que hace en su negocio");
  exigir(/En tu hospedaje/.test(await planes.locator("[data-plan=negocio] [data-para-ti]").innerText()) && /Reserva por noches/.test(await planes.locator("[data-plan=negocio] [data-para-ti]").innerText()), "Negocio dice «En tu hospedaje: Reserva por noches…»");
  exigir(/parqueadero|mascotas/.test(await planes.locator("[data-plan=atencion] [data-para-ti]").innerText()), "Atención dice qué responde el asistente de un hospedaje");
  exigir(await c.evaluate(() => document.documentElement.scrollWidth) <= 392, "su panel cabe en el celular");
  await planes.locator("[data-plan=negocio]").scrollIntoViewIfNeeded();
  await c.screenshot({ path: join(capturas, "3-tu-plan-en-el-panel-celular.png") });
} finally { await nav.close(); }
console.log(fallas.length ? `\nFallas:\n- ${fallas.join("\n- ")}` : "\nTodo bien.");
process.exit(fallas.length ? 1 : 0);
