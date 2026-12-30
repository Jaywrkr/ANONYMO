// La guía del viaje (sistema/261): abre con sesión, el celular la guarda y después funciona sin internet.
// Uso: bash scripts/pruebas/una.sh e2e-viaje [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-viaje";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 20000) => loc.waitFor({ timeout: ms }).then(() => true, () => false);

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  // Sin sesión no se ve.
  const fuera = await (await nav.newContext()).request.get(`${B}/estudio/viaje`, { maxRedirects: 0 });
  exigir(fuera.status() === 307 && (fuera.headers().location ?? "").includes("/entrar"), "sin sesión, la guía manda a entrar");

  const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error en la página: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="luna"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-luna"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);
  await p.goto(`${B}/estudio/viaje`);
  exigir(await espera(p.locator("#sinred:has-text('Guardada en este celular')")), "con sesión abre y avisa que quedó guardada en el celular");
  await p.screenshot({ path: `${capturas}/1-portada.png` });
  await p.click("#ir");
  await p.locator(".op").nth(1).click();
  await p.fill("#nota", "Acuerdo de prueba");
  await p.click("#sigue");

  // Sin internet: recargar y seguir.
  await ctx.setOffline(true);
  await p.reload();
  exigir(await espera(p.locator("#ir:has-text('Seguir donde quedaron')")), "sin internet, al recargar la guía abre y recuerda el avance");
  exigir(await espera(p.locator("#sinred:has-text('Guardada en este celular')")), "y sigue diciendo que está guardada");
  await p.click("#verRes");
  exigir(/Sube a 450/.test(await p.locator("#res").innerText()) && /Acuerdo de prueba/.test(await p.locator("#res").innerText()), "el resumen trae lo decidido y la nota");
  await p.screenshot({ path: `${capturas}/2-resumen-sin-internet.png` });
  // Una pestaña nueva, todavía sin internet.
  const q = await ctx.newPage();
  await q.goto(`${B}/estudio/viaje`).catch(() => {});
  exigir(await espera(q.locator("#ir")), "abrirla de cero sin internet también funciona");
  // El resto del estudio no queda atrapado por la copia.
  await ctx.setOffline(false);
  await q.goto(`${B}/estudio/proyectos`);
  exigir(await espera(q.locator("[data-proyectos-estudio]")), "con internet, el resto del estudio sigue igual");
} finally { await nav.close(); }
if (fallas.length) { console.error(`\n${fallas.length} falla(s):\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
