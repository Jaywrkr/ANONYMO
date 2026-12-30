// La guía de decisiones (sistema/262): página suelta, sin clave, que el celular guarda y después abre sin internet.
// Uso: bash scripts/pruebas/una.sh e2e-viaje [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-viaje";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 15000) => loc.waitFor({ timeout: ms }).then(() => true, () => false);

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  ctx.setDefaultNavigationTimeout(15000);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error en la página: ${e.message}`));
  // Sin entrar al estudio.
  const r = await p.goto(`${B}/decisiones/index.html`);
  exigir(r?.status() === 200 && /noindex/.test(r.headers()["x-robots-tag"] ?? ""), "abre sin clave y pide no salir en buscadores");
  exigir(await espera(p.locator("#sinred:has-text('Guardada en este celular')")), "avisa que quedó guardada en el celular");
  exigir(await p.evaluate(() => Q.length >= 100 && new Set(Q.map((q) => q.id)).size === Q.length), "trae más de cien preguntas, sin repetir");
  await p.screenshot({ path: `${capturas}/1-portada.png` });
  await p.click("#ir");
  await p.fill("#nota", "Acuerdo de prueba");
  await p.click("#sigue");
  await p.locator(".op").nth(1).click();
  let desbordes = 0;
  for (let i = 0; i < 12; i++) { await p.click("#sigue"); if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) desbordes++; }
  exigir(desbordes === 0, "las preguntas no se salen de la pantalla");

  // Sin internet: recargar, y abrirla de cero.
  await ctx.setOffline(true);
  await p.reload();
  exigir(await espera(p.locator("#ir:has-text('Seguir donde quedaron')")), "sin internet, al recargar abre y recuerda el avance");
  await p.click("#verRes");
  exigir(/Acuerdo de prueba/.test(await p.locator("#res").innerText()), "el resumen trae lo anotado");
  await p.screenshot({ path: `${capturas}/2-resumen-sin-internet.png` });
  const q = await ctx.newPage();
  await q.goto(`${B}/decisiones/index.html`, { waitUntil: "commit" }).catch(() => {});
  exigir(await espera(q.locator("#ir")), "abrirla de cero sin internet también funciona");
  await ctx.setOffline(false);
  // La dirección de ayer lleva a la nueva, y el estudio sigue igual.
  await q.goto(`${B}/estudio/viaje`);
  exigir(/entrar|decisiones/.test(q.url()), "la dirección anterior ya no muestra la guía vieja");
  await q.goto(`${B}/entrar`); await q.check('input[name="quien"][value="jay"]', { force: true }); await q.fill('input[name="clave"]', "prueba-clave-jay"); await q.click("text=Entrar al estudio"); await q.waitForURL(/estudio$/);
  await q.goto(`${B}/estudio/viaje`);
  await q.waitForURL(/decisiones\/index\.html/);
  exigir(await espera(q.locator("#ir")), "con sesión, la dirección anterior lleva a la guía nueva");
  await q.goto(`${B}/estudio/proyectos`);
  exigir(await espera(q.locator("[data-proyectos-estudio]")), "el resto del estudio sigue igual");
} finally { await nav.close(); }
if (fallas.length) { console.error(`\n${fallas.length} falla(s):\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
