// Primero se conversa (sistema/255), con nube.sh recién levantado. Por defecto el negocio no arma ni paga su web solo:
// «La quiero» abre el WhatsApp de Unmake y el negocio aparece como interesado. El editor queda para después del pago.
// En Oferta, el estudio puede encender el camino de «armarla solo» cuando lo quiera.
// Uso: node scripts/pruebas/e2e-conversar.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-conversar";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 30000) => loc.first().waitFor({ timeout: ms }).then(() => true, () => false);

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 950 } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio/);

  // 0 · En Oferta, el estudio ve cómo se vende: nace en «conversar primero».
  await p.goto(`${B}/estudio/oferta`);
  const modo = p.locator("[data-autoservicio]");
  exigir(await espera(modo) && await modo.getAttribute("data-autoservicio") === "no" && await p.locator("[data-modo-venta=conversar]").getAttribute("aria-checked") === "true", "en Oferta, «La quiero» nace en conversar primero por WhatsApp");
  await modo.scrollIntoViewIfNeeded();
  await p.screenshot({ path: join(capturas, "1-oferta-como-se-vende.png") });

  // 1 · Un negocio de prueba con su muestra enviada.
  const muestra = await p.evaluate(async () => {
    const j = (u, m, b) => fetch(u, { method: m, headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json());
    const c = await j("/estudio/clientes/prueba", "POST", { nombre: "Barberia Conversa Prueba", rubro: "barbería", telefono: "099 555 0255" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { aprobar: true });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { estado: "contactado" });
    const html = await (await fetch("/estudio/clientes/nuevos?q=Barberia%20Conversa")).text();
    return (html.match(/\/m\/barberia-conversa-prueba-[a-z0-9]+/) ?? [""])[0];
  });
  exigir(!!muestra, `hay un negocio de prueba con su muestra (${muestra})`);

  // 2 · El negocio, en su celular: «La quiero» abre el WhatsApp de Unmake, sin caminos ni editor.
  const cel = await nav.newContext({ ...devices["iPhone 13"] });
  await cel.route("https://wa.me/**", (r) => r.fulfill({ status: 200, contentType: "text/html", body: "whatsapp falso" }));
  const c = await cel.newPage();
  c.on("pageerror", (e) => fallas.push(`error en el celular: ${e.message}`));
  await c.addInitScript(() => { const abrir = window.open; window.open = (u, ...r) => { window.__wa = String(u); return abrir ? null : null; }; });
  await c.goto(`${B}${muestra}`);
  await c.locator("[data-saludo]").click({ timeout: 3000 }).catch(() => {});
  await c.waitForTimeout(800);
  exigir(/Hablamos por WhatsApp|La dejamos lista contigo/.test(await c.locator("body").innerText()), "la muestra dice que la dejamos lista con él, no que la arme solo");
  await c.screenshot({ path: join(capturas, "2-muestra-celular.png") });
  await c.locator("[data-la-quiero]").click();
  const fue = await Promise.race([
    c.waitForFunction(() => !!window.__wa, null, { timeout: 4000 }).then(() => c.evaluate(() => window.__wa)),
    c.waitForURL(/wa\.me/, { timeout: 4000 }).then(() => c.url()),
  ]).catch(() => "");
  // Con el número de Unmake puesto abre su WhatsApp; sin número (como en esta prueba), le dice que responda al chat donde le llegó.
  const dijo = await c.locator("body").innerText();
  exigir(/^https:\/\/wa\.me\/\d+/.test(fue) || /Responde al WhatsApp/.test(dijo), `«La quiero» lo manda a conversar por WhatsApp (${String(fue).slice(0, 48) || "sin número: le pide responder al chat"})`);
  exigir(await c.locator("[data-caminos]").count() === 0, "sin los dos caminos: no se le ofrece armarla ni pagar solo");
  const directo = await c.request.post(`${B}${muestra}/empezar`, { data: {} });
  exigir(directo.status() === 403 && /WhatsApp/.test((await directo.json().catch(() => ({}))).error ?? ""), `y nadie crea su web saltándose la conversación (${directo.status()})`);

  // 3 · En el estudio el negocio queda como interesado.
  const quiere = await p.evaluate(async () => (await (await fetch("/estudio/clientes/nuevos?q=Barberia%20Conversa")).text()));
  exigir(/quiere|La quiere|interesad/i.test(quiere), "en el estudio el negocio queda marcado como que la quiere");

  // 4 · El estudio enciende «armarla solo» y la muestra vuelve a ofrecer los dos caminos.
  await p.goto(`${B}/estudio/oferta`);
  await p.locator("[data-modo-venta=solo]").click();
  exigir(await espera(p.locator("[data-autoservicio=si]")), "el estudio enciende «que la arme y pague solo» y dice que quedó");
  const c2 = await (await nav.newContext({ ...devices["iPhone 13"] })).newPage();
  await c2.goto(`${B}${muestra}`);
  await c2.locator("[data-saludo]").click({ timeout: 3000 }).catch(() => {});
  await c2.waitForTimeout(800);
  await c2.locator("[data-la-quiero]").click();
  exigir(await espera(c2.locator("[data-caminos]")), "con el camino encendido, «La quiero» vuelve a abrir los dos caminos");
  await p.locator("[data-modo-venta=conversar]").click();
  exigir(await espera(p.locator("[data-autoservicio=no]")), "y se apaga igual de fácil");
} catch (e) { fallas.push(`se cortó: ${e.message}`); }
finally { await nav.close(); }
if (fallas.length) { console.log(`\nFallas (${fallas.length}):`); for (const f of fallas) console.log(`- ${f}`); process.exit(1); }
console.log("\nTodo bien: primero se conversa.");
