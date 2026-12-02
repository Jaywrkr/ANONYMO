// El negocio de prueba (sistema/142), con nube.sh recién levantado: se crea, se revisa, va primero en la tanda,
// no gasta el tope ni cuenta en el marcador, y se borra.
// Uso: node scripts/pruebas/e2e-prueba.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-prueba";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 15000) => loc.waitFor({ timeout: ms }).then(() => true, () => false);

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1360, height: 900 } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="luna"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-luna"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);
  await p.goto(`${B}/estudio/clientes/nuevos`);
  // Desde sistema/146, «+ Negocio de prueba» lleva al paso a paso.
  await p.click("a:has-text('+ Negocio de prueba')");
  await p.waitForURL(/clientes\/guia$/);
  await p.getByLabel("Nombre del negocio de prueba").fill("Barbería Prueba Unmake");
  await p.getByLabel("Tu WhatsApp").fill("099 555 0001");
  await p.click("[data-guia-crear]");
  exigir(await espera(p.locator("[data-guia=revisar]")), "crearlo lleva solo al paso de revisar su muestra");
  await p.goto(`${B}/estudio/clientes/nuevos`);
  const tarjeta = p.locator("ul[aria-label=Negocios] > li", { hasText: "Barbería Prueba Unmake" });
  exigir(await espera(tarjeta) && await tarjeta.locator("[data-prueba]").isVisible(), "aparece en la lista, marcado «Prueba»");
  await p.goto(`${B}/estudio/clientes/muestras`);
  const carta = p.locator("[data-muestra-revisar]").first();
  exigir(/Barbería Prueba Unmake/.test(await carta.innerText()) && /Prueba/.test(await carta.innerText()), "va primero en Revisar muestras");
  await carta.locator("button:has-text('Aprobar')").click();
  await espera(p.locator("[role=status]:has-text('quedó aprobada')"));
  await p.goto(`${B}/estudio/clientes/tanda`);
  // Se espera a que la tanda termine de cargar antes de leerla (antes se leía a veces a medio camino).
  await p.locator("text=Prueba: el WhatsApp es tuyo").waitFor({ timeout: 15000 }).catch(() => {});
  exigir(/Barbería Prueba Unmake/.test(await p.locator("article h2").first().innerText()) && await p.locator("text=Prueba: el WhatsApp es tuyo").isVisible(), "va primero en la tanda y dice que el WhatsApp es tuyo");
  const wa = await p.locator("a:has-text('Enviar por WhatsApp')").getAttribute("href");
  exigir(wa?.startsWith("https://wa.me/593995550001"), "el mensaje va a tu WhatsApp");
  await ctx.route("https://wa.me/**", (r) => r.fulfill({ status: 200, body: "whatsapp falso" }));
  const [v] = await Promise.all([ctx.waitForEvent("page"), p.locator("a:has-text('Enviar por WhatsApp')").click()]);
  await v.close();
  await espera(p.locator("[role=status]:has-text('Enviado')"));
  exigir(/0 de 20/.test(await p.locator("text=/de 20/").first().innerText()), "no gasta el tope del día");
  await p.goto(`${B}/estudio/clientes/tablero`);
  exigir(await p.locator("[data-etapa=escrito] li", { hasText: "Barbería Prueba Unmake" }).count() === 1, "se ve en el tablero, en su etapa");
  await p.screenshot({ path: join(capturas, "1-tablero.png") });
  await p.goto(`${B}/estudio/clientes/nuevos`);
  if (!(await p.locator("#filtros-iman").count())) await p.click("button[aria-controls=filtros-iman]");
  await p.selectOption("select[aria-label='Qué negocios']", "todos");
  const t2 = p.locator("ul[aria-label=Negocios] > li", { hasText: "Barbería Prueba Unmake" });
  await t2.locator("button:has-text('Más')").click();
  await t2.locator("button:has-text('Borrar esta prueba')").click();
  exigir(await t2.waitFor({ state: "detached", timeout: 15000 }).then(() => true, () => false), "se borra con un toque");
} catch (x) {
  fallas.push(`se cortó: ${x.message}`);
} finally {
  await nav.close();
}
if (fallas.length) { console.log(`\n${fallas.length} fallas:\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
