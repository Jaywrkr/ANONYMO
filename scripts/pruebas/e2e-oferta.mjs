// La oferta de Unmake (sistema/229), con nube.sh levantado: la pantalla muestra los siete servicios con su precio
// y cada uno se copia listo para enviar; en el celular no se desborda.
// Uso: node scripts/pruebas/e2e-oferta.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-oferta";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  for (const [nombre, vista] of [["computadora", { width: 1440, height: 950 }], ["celular", { width: 390, height: 844 }]]) {
    const ctx = await nav.newContext({ viewport: vista, permissions: ["clipboard-read", "clipboard-write"] });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => fallas.push(`error: ${e.message}`));
    await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);
    await p.goto(`${B}/estudio/configuracion`);
    await p.locator("a[href='/estudio/oferta']").click();
    await p.waitForURL(/estudio\/oferta/);
    await p.locator("[data-servicio]").first().waitFor({ timeout: 20000 }).catch(() => undefined);
    exigir(await p.locator("[data-servicio]").count() === 7, `${nombre}: están los siete servicios`);
    exigir(/USD 180 \+ IVA/.test(await p.locator("[data-servicio=estrategia] [data-precio]").innerText()) && /al mes/.test(await p.locator("[data-servicio=contenido] [data-precio]").innerText()) && /A cotizar/.test(await p.locator("[data-servicio=medida] [data-precio]").innerText()), `${nombre}: cada uno con su precio`);
    await p.locator("[data-servicio=marca] button").click();
    const copiado = await p.evaluate(() => navigator.clipboard.readText());
    exigir(/^Marca · USD 450 \+ IVA/.test(copiado) && /Qué recibes:/.test(copiado), `${nombre}: «Copiar para enviar» copia el servicio en texto`);
    exigir(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${nombre}: sin desbordarse a los lados`);
    await p.screenshot({ path: join(capturas, `oferta-${nombre}.png`), fullPage: true });
    await ctx.close();
  }
} finally { await nav.close(); }
if (fallas.length) { console.error(`\n${fallas.length} falla(s):\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
