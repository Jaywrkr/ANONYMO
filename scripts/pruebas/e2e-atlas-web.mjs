// Atlas en la portada (web/197): se abre, responde, cierra a WhatsApp, en celular ocupa la pantalla y en inglés habla inglés.
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const CAP = "/tmp/capturas-atlas"; mkdirSync(CAP, { recursive: true });
const ok = (c, m) => { if (!c) { console.error("✗", m); process.exit(1); } console.log("✓", m); };
const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});

for (const [nombre, vista, ruta] of [["escritorio", { width: 1440, height: 900 }, "/"], ["celular", { width: 390, height: 844 }, "/"], ["ingles", { width: 1440, height: 900 }, "/en"]]) {
  const ctx = await nav.newContext({ viewport: vista, isMobile: nombre === "celular", hasTouch: nombre === "celular" });
  const p = await ctx.newPage();
  const errores = [];
  p.on("pageerror", (e) => errores.push(e.message));
  await p.goto(B + ruta, { waitUntil: "load" });
  await p.waitForFunction(() => document.body.classList.contains("listo"), null, { timeout: 15000 });
  const ab = p.locator("#atl .atl-abrir");
  await ab.waitFor();
  ok(await ab.isVisible(), `${nombre}: el botón de Atlas está a la vista`);
  await p.waitForTimeout(1600);
  await p.screenshot({ path: `${CAP}/${nombre}-cerrado.png` });
  await ab.click();
  await p.locator("#atl.atl-on .atl-panel").waitFor();
  ok(await p.locator("#atl .atl-de-atlas").count() === 1, `${nombre}: saluda al abrir`);
  if (nombre === "ingles") ok(/Atlas/.test(await p.locator("#atl .atl-de-atlas").first().textContent()) && /assistant/.test(await p.locator("#atl .atl-de-atlas").first().textContent()), "en inglés saluda en inglés");
  const pregunta = nombre === "ingles" ? "How much is a website?" : "¿Cuánto cuesta una web?";
  await p.fill("#atl .atl-form input", pregunta);
  await p.keyboard.press("Enter");
  ok(await p.locator("#atl .atl-form button").isDisabled(), `${nombre}: bloquea mientras responde`);
  await p.locator("#atl .atl-de-atlas").nth(1).waitFor({ timeout: 30_000 });
  const r = await p.locator("#atl .atl-de-atlas").nth(1).textContent();
  ok(!/\$\s?\d|\d+\s?(usd|d[oó]lares)/i.test(r), `${nombre}: no da precio («${r.slice(0, 70)}…»)`);
  const wa = await p.locator("#atl a.atl-wa").last().getAttribute("href");
  ok(/^https:\/\/wa\.me\/593980269525\?text=/.test(wa ?? ""), `${nombre}: ofrece seguir por WhatsApp al número de Unmake`);
  if (nombre === "celular") {
    const caja = await p.locator("#atl .atl-panel").boundingBox();
    ok(caja.width >= 389 && caja.height >= 800, "celular: la conversación ocupa la pantalla");
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "celular: sin scroll de lado");
  }
  if (nombre === "escritorio") {
    await p.locator("#atl .atl-sug button").count().then((n) => ok(n === 0, "las sugerencias se quitan al preguntar"));
    await p.fill("#atl .atl-form input", "Quiero la muestra gratis");
    await p.keyboard.press("Enter");
    await p.locator("#atl .atl-de-atlas").nth(2).waitFor({ timeout: 30_000 });
    ok(/negocio|business/i.test(await p.locator("#atl .atl-de-atlas").nth(2).textContent()), "para la muestra pide el negocio");
    await p.fill("#atl .atl-form input", "Panadería La Espiga, en Loja");
    await p.keyboard.press("Enter");
    await p.locator("#atl .atl-de-atlas").nth(3).waitFor({ timeout: 30_000 });
    const w = decodeURIComponent((await p.locator("#atl a.atl-wa").last().getAttribute("href")).split("text=")[1]);
    ok(/Espiga/.test(w), `el WhatsApp lleva los datos del negocio («${w}»)`);
  }
  await p.screenshot({ path: `${CAP}/${nombre}-abierto.png` });
  await p.keyboard.press("Escape");
  ok(!(await p.locator("#atl.atl-on").count()), `${nombre}: Esc cierra`);
  ok(errores.length === 0, `${nombre}: sin errores en la página ${errores.join(" | ")}`);
  await ctx.close();
}
// En el estudio: la prueba con las 40 conversaciones (aquí con la IA falsa del servidor de prueba).
{
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);
  await p.goto(`${B}/estudio/configuracion`);
  await p.click('a[href="/estudio/atlas-web"]');
  await p.waitForURL(/atlas-web/);
  await p.click("[data-probar-atlas] button:has-text('Probar Atlas')");
  ok(await p.locator("[data-probar-atlas] button").first().isDisabled(), "estudio: bloquea mientras prueba");
  await p.locator("[data-resumen-atlas]").filter({ hasText: /de 40 bien/ }).waitFor({ timeout: 180_000 });
  const t = await p.locator("[data-resumen-atlas]").textContent();
  ok(/de 40 bien/.test(t), `estudio: corre las 40 («${t}»)`);
  await p.locator("[data-probar-atlas] li button").first().click();
  await p.screenshot({ path: `${CAP}/estudio.png`, fullPage: true });
  await ctx.close();
}
await nav.close();
