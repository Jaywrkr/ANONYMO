// Hoy (sistema/144), con nube.sh recién levantado: el recorrido entero de una venta en una sola pantalla.
// Negocio de prueba → Revisar (A) → Enviar → el negocio toca «La quiero» → Cobrar → «Ya pagó» crea su web → Publicar → su panel.
// Uso: node scripts/pruebas/e2e-hoy.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-hoy";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 20000) => loc.waitFor({ timeout: ms }).then(() => true, () => false);

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1360, height: 950 } });
  await ctx.route("https://wa.me/**", (r) => r.fulfill({ status: 200, body: "whatsapp falso" }));
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="luna"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-luna"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);

  // Clientes abre en Hoy.
  await p.click("aside nav >> a:has-text('Clientes')");
  await p.waitForURL(/clientes\/hoy/);
  exigir(await espera(p.locator("nav[aria-label='Pasos de hoy'] [data-paso]").first()) && await p.locator("nav[aria-label='Pasos de hoy'] [data-paso]").count() === 4, "Clientes abre en Hoy, con sus cuatro pasos");

  // Un negocio de prueba.
  await p.goto(`${B}/estudio/clientes/nuevos`);
  await p.click("button:has-text('+ Negocio de prueba')");
  await p.getByLabel("Nombre del negocio de prueba").fill("Barberia Hoy Prueba");
  await p.getByLabel("Tu WhatsApp").fill("099 555 0001");
  await p.click("button:has-text('Crear negocio de prueba')");
  await espera(p.locator("ul[aria-label=Negocios] > li", { hasText: "Barberia Hoy Prueba" }));

  // 1 · Revisar: abre solo en ese paso, la muestra grande, y A la aprueba.
  await p.goto(`${B}/estudio/clientes/hoy`);
  exigir(await espera(p.locator("[data-revisar]")) && await p.locator("[data-paso=revisar][aria-current=step]").count() === 1, "sin nadie por cobrar, Hoy abre en «Revisar»");
  exigir(/Barberia Hoy Prueba/.test(await p.locator("[data-revisar] h2").innerText()), "la prueba va primero");
  exigir(/previa=1/.test(await p.locator("[data-revisar] iframe").getAttribute("src") ?? ""), "la muestra se ve sin la cortina de entrada");
  await p.screenshot({ path: join(capturas, "1-revisar.png") });
  await p.keyboard.press("a");
  exigir(await espera(p.locator("[role=status]:has-text('queda lista para enviar')")), "la tecla A la aprueba y lo dice");

  // 2 · Enviar.
  await p.click("[data-paso=enviar]");
  await p.waitForURL(/paso=enviar/);
  exigir(await espera(p.locator("article h2", { hasText: "Barberia Hoy Prueba" })), "aparece en «Enviar»");
  const [wa] = await Promise.all([ctx.waitForEvent("page"), p.locator("a:has-text('Enviar por WhatsApp')").click()]);
  await wa.close();
  exigir(await espera(p.locator("[role=status]:has-text('Enviado')")), "enviar lo marca y sigue");
  const muestra = await p.evaluate(async () => {
    const r = await fetch("/estudio/clientes/hoy?paso=enviar"); return r.ok;
  });
  exigir(muestra, "la pantalla sigue respondiendo");

  // El negocio abre su muestra y toca «La quiero» (desde otro celular, sin sesión).
  const lista = await p.evaluate(async () => (await (await fetch("/estudio/clientes/ahora", { cache: "no-store" })).json()));
  void lista;
  const enlace = await p.evaluate(async () => {
    const html = await (await fetch("/estudio/clientes/nuevos?q=Barberia%20Hoy")).text();
    return (html.match(/\/m\/barberia-hoy-prueba-[a-z0-9]+/) ?? [""])[0];
  });
  exigir(!!enlace, `se encuentra el enlace de su muestra (${enlace})`);
  // La tarjeta de WhatsApp (sistema/145): su nombre en el título y una imagen hecha para él.
  const html = await (await fetch(`${B}${enlace}`)).text();
  exigir(/og:title" content="Barberia Hoy Prueba: así podría verse su web"/.test(html) && /og:image" content="[^"]*\/opengraph-image/.test(html), "la vista previa de WhatsApp lleva su nombre y su imagen");
  const img = await fetch(`${B}${enlace}/opengraph-image`);
  exigir(img.status === 200 && (img.headers.get("content-type") ?? "").includes("image/png"), "la imagen con su nombre se genera");
  const cel = await nav.newContext({ ...devices["iPhone 13"] });
  const c = await cel.newPage();
  await c.goto(`${B}${enlace}`);
  await c.waitForTimeout(1200);
  await c.evaluate(async (u) => { await fetch(`${u}/vista`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ accion: "quiere" }) }); }, enlace);
  await cel.close();

  // 3 · Cobrar: Hoy abre aquí sola, porque es plata esperando.
  await p.goto(`${B}/estudio/clientes/hoy`);
  const cobro = p.locator("[data-cobrar]", { hasText: "Barberia Hoy Prueba" });
  exigir(await espera(cobro) && await p.locator("[data-paso=cobrar][aria-current=step]").count() === 1, "quien tocó «La quiero» abre Hoy en «Cobrar»");
  const href = await cobro.locator("[data-escribir-pago]").getAttribute("href");
  exigir(/wa\.me\/593995550001/.test(href ?? "") && /transferencia/.test(decodeURIComponent(href ?? "")) && /Luna · Unmake/.test(decodeURIComponent(href ?? "")), "el mensaje de pago va a su WhatsApp, habla de la transferencia y lo firma Luna");
  await p.screenshot({ path: join(capturas, "3-cobrar.png") });
  const [wa2] = await Promise.all([ctx.waitForEvent("page"), cobro.locator("[data-escribir-pago]").click()]);
  await wa2.close();
  exigir(await espera(cobro.locator("[role=status]:has-text('Cuando pague')")), "escribirle queda anotado y dice qué sigue");
  await cobro.locator("[data-ya-pago]").click();
  exigir(await espera(cobro.locator("text=¿Llegó la transferencia")), "«Ya pagó» pide confirmar");
  await cobro.locator("[data-confirmar-pago]").click();
  exigir(await espera(p.locator("[role=status]:has-text('Su web ya está creada')"), 60000) && await p.locator("[role=status] a:has-text('Revisarla y publicarla')").isVisible(), "al confirmar el pago se crea su web, sin pedido ni Atlas");

  // 4 · Publicar.
  await p.goto(`${B}/estudio/clientes/hoy`);
  const pub = p.locator("[data-publicar]", { hasText: "Barberia Hoy Prueba" });
  exigir(await espera(pub) && await p.locator("[data-paso=publicar][aria-current=step]").count() === 1, "lo pagado abre Hoy en «Publicar»");
  await p.waitForTimeout(1500);
  await p.screenshot({ path: join(capturas, "4-publicar.png") });
  await pub.locator("[data-publicar-web]").click();
  exigir(await espera(pub.locator("[data-mandar-panel]"), 30000), "publicar la pone en vivo y deja listo el mensaje con su panel");
  const panel = decodeURIComponent(await pub.locator("[data-mandar-panel]").getAttribute("href") ?? "");
  exigir(/wa\.me\/593995550001\?text=/.test(panel) && /mi-web\?t=/.test(panel) && /\/web\//.test(panel), "el mensaje lleva su web y su panel");
  const web = panel.match(/https?:\/\/\S+\/web\/[a-z0-9-]+/)?.[0];
  const v = await (await nav.newContext()).newPage();
  const r = await v.goto(web);
  exigir(r?.status() === 200 && await v.locator("h1").count() > 0, `su web está en vivo (${web})`);
  await v.context().close();

  // Ya no queda nada por hacer con ella.
  await p.goto(`${B}/estudio/clientes/hoy?paso=publicar`);
  exigir(!(await p.locator("[data-publicar]", { hasText: "Barberia Hoy Prueba" }).count()), "una vez publicada, sale de Hoy");

  // En celular cabe.
  const m = await (await nav.newContext({ ...devices["iPhone 13"], storageState: await ctx.storageState() })).newPage();
  await m.goto(`${B}/estudio/clientes/hoy?paso=revisar`);
  await m.waitForSelector("nav[aria-label='Pasos de hoy']");
  exigir(await m.evaluate(() => document.documentElement.scrollWidth) <= 392, "Hoy cabe en el celular");
  await m.screenshot({ path: join(capturas, "5-celular.png") });
  await m.context().close();
} catch (x) {
  fallas.push(`la prueba se cayó: ${x.message}`);
  console.log(`✗ la prueba se cayó: ${x.message}`);
}
await nav.close();
if (fallas.length) { console.log(`\n${fallas.length} fallas:\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
