// Atlas flotante (sistema/160): botón en todas las pantallas, ventana chica que no corre la página, y sabe de cobros y de
// cómo funciona Unmake. Con nube.sh recién levantado. Uso: node scripts/pruebas/e2e-atlas-flotante.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-atlas-flotante";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 20000) => loc.waitFor({ timeout: ms }).then(() => true, () => false);

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error en la página: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);

  for (const ruta of ["/estudio", "/estudio/clientes/hoy", "/estudio/clientes/cobros", "/estudio/clientes"]) {
    await p.goto(`${B}${ruta}`);
    exigir(await espera(p.locator("[data-atlas-boton]")), `el botón de Atlas está en ${ruta}`);
  }
  await p.goto(`${B}/estudio/clientes/hoy`);
  const boton = p.locator("[data-atlas-boton]");
  await espera(boton.locator("text=Atlas"));
  await p.screenshot({ path: join(capturas, "1-boton.png") });
  await boton.click();
  const ventana = p.locator("#atlas-ventana");
  exigir(await espera(ventana.locator("#caja-atlas:not([disabled])")), "toca el botón y se abre la ventana");
  const caja = await ventana.boundingBox();
  exigir(!!caja && caja.width <= 410 && caja.height <= 660 && caja.x > 1000 && caja.y > 20, `la ventana flota chica abajo a la derecha (${Math.round(caja?.width ?? 0)}×${Math.round(caja?.height ?? 0)})`);
  const corre = await p.evaluate(() => getComputedStyle(document.querySelector(".estudio-marco")).paddingRight);
  exigir(parseFloat(corre) < 60, `la página no se corre (padding ${corre})`);
  exigir(!(await boton.isVisible()), "con la ventana abierta, el botón se esconde");

  const preguntar = async (t) => { await p.fill("#caja-atlas", t); await p.keyboard.press("Enter"); };
  await preguntar("¿Quién nos debe?");
  exigir(await espera(ventana.locator("[data-tarjeta]:has-text('Cómo van los cobros')")), "«¿Quién nos debe?» responde con los cobros de verdad");
  exigir(await ventana.locator("[data-tarjeta] a:has-text('Abrir Cobros')").count() >= 1, "con un botón a Cobros");
  await preguntar("¿Cómo apruebo un pago?");
  exigir(await espera(ventana.locator("[data-tarjeta]:has-text('Aprobar pago')")), "«¿Cómo apruebo un pago?» lo explica con la guía de Unmake");
  await p.screenshot({ path: join(capturas, "2-ventana.png") });

  // Sigue abierta al ir a otra pantalla.
  await ventana.locator("[data-tarjeta] a:has-text('Abrir Cobros')").first().click();
  await p.waitForURL(/cobros/);
  exigir(await ventana.isVisible(), "al ir a otra pantalla, Atlas sigue abierto");
  await p.screenshot({ path: join(capturas, "3-en-cobros.png") });
  await ventana.locator("button[aria-label='Cerrar chat de Atlas']").click();
  exigir(await espera(boton), "al cerrarla vuelve el botón");

  // En celular: Atlas va en la barra de abajo, sin botón flotante encima.
  const cel = await nav.newContext({ ...devices["iPhone 13"], storageState: await ctx.storageState() });
  const c = await cel.newPage();
  await c.goto(`${B}/estudio/clientes/hoy`);
  await c.waitForTimeout(1500);
  exigir(await c.locator("[data-atlas-boton]").isVisible(), "en el celular Atlas también flota abajo a la derecha (sistema/175)");
  await c.screenshot({ path: join(capturas, "4-celular.png") });
  await cel.close();
} catch (x) {
  fallas.push(`la prueba se cayó: ${x.message}`);
  console.log(`✗ la prueba se cayó: ${x.message}`);
}
await nav.close();
if (fallas.length) { console.log(`\n${fallas.length} fallas:\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
