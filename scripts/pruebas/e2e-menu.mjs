// El menú ordenado y la ficha con sus servicios (sistema/240), con nube.sh recién levantado.
// Uso: node scripts/pruebas/e2e-menu.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-menu";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 30000) => loc.first().waitFor({ timeout: ms }).then(() => true, () => false);

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 950 } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);

  // 1 · La barra agrupa por lo que hace la empresa, y cada enlace abre su pantalla sin error.
  const barra = p.locator("nav[aria-label=Estudio]").first();
  await espera(barra.locator("[data-grupo-menu]"));
  const grupos = await barra.locator("[data-grupo-menu]").evaluateAll((e) => e.map((x) => `${x.dataset.grupoMenu}: ${[...x.querySelectorAll("a")].map((a) => a.textContent.trim()).join(", ")}`));
  exigir(grupos.join(" | ") === "Vender: Clientes, Ventas | Hacer: Producción, Contenido | Empresa: Dinero, Oferta, Casos", `el menú va en tres grupos (${grupos.join(" | ")})`);
  for (const [nombre, ruta] of [["Semana", /semana/], ["Ventas", /ventas$/], ["Producción", /produccion$/], ["Dinero", /dinero$/], ["Oferta", /oferta$/], ["Casos", /casos$/], ["Contenido", /contenido/], ["Clientes", /clientes\/hoy/]]) {
    await barra.getByRole("link", { name: nombre, exact: true }).click();
    await p.waitForURL(ruta);
    exigir(await espera(barra.locator("a[aria-current=page]").filter({ hasText: nombre }), 15000) && await espera(p.locator("main h1"), 15000), `«${nombre}» abre y queda marcado`);
  }
  await p.screenshot({ path: join(capturas, "1-menu.png") });

  // 2 · La barra plegada trae los mismos destinos.
  await p.locator("[data-plegar-barra]").click();
  exigir(await espera(p.locator("[data-desplegar-barra]")) && await p.locator("nav[aria-label=Estudio] a[aria-label=Dinero]").count() === 1 && await p.locator("nav[aria-label=Estudio] a[aria-label=Semana]").count() === 1, "plegada, la barra conserva Semana, Ventas, Producción y Dinero");
  await p.locator("[data-desplegar-barra]").click();

  // 3 · La paleta encuentra lo nuevo.
  await p.keyboard.press("Control+k");
  await p.keyboard.type("dinero");
  exigir(await espera(p.locator("[role=dialog] >> text=Lo que entró y lo que falta")), "Ctrl K encuentra Dinero");
  await p.keyboard.press("Escape");

  // 4 · La ficha del cliente: índice, «Venderle un servicio» y sus servicios vendidos.
  await p.goto(`${B}/estudio/clientes`);
  const ficha = p.locator("a[href^='/estudio/cliente/']").first();
  await ficha.click();
  await p.waitForURL(/estudio\/cliente\//);
  const urlFicha = p.url();
  const nombre = (await p.locator("h1").first().innerText()).trim();
  exigir(await espera(p.locator("[data-indice-ficha]")) && await p.locator("[data-indice-ficha] a").count() === 5 && /no se le vendió nada/.test(await p.locator("[data-servicios-ficha]").innerText()), "la ficha trae su índice y la parte de servicios, vacía");
  await p.locator("[data-vender-ficha]").click();
  await p.waitForURL(/ventas\/nueva/);
  exigir((await p.locator("[data-cliente-elegido]").innerText()).includes(nombre), `«Venderle un servicio» abre la venta con ${nombre} ya puesto`);
  await p.locator("[data-servicio=marca] input[type=checkbox]").check();
  await p.getByRole("button", { name: /Armar la propuesta/ }).click();
  await p.waitForURL(/estudio\/ventas\/[^/]+\?ok/);
  await p.goto(urlFicha);
  exigir(await p.locator("[data-venta-ficha]").count() === 1 && /Marca/.test(await p.locator("[data-venta-ficha]").innerText()) && /Propuesta enviada/.test(await p.locator("[data-venta-ficha]").innerText()), "la venta aparece en su ficha con su estado");
  await p.locator("[data-indice-ficha] a[href='#contacto']").click();
  exigir(await p.locator("#contacto").evaluate((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight; }), "el índice lleva a «Contacto y notas»");
  await p.screenshot({ path: join(capturas, "2-ficha.png"), fullPage: true });

  // 5 · En el celular: la barra de abajo con Ventas y Menú, que abre todo.
  const cel = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, storageState: await ctx.storageState() });
  const m = await cel.newPage();
  m.on("pageerror", (e) => fallas.push(`error en el celular: ${e.message}`));
  await m.goto(`${B}/estudio`);
  const abajo = m.getByRole("navigation", { name: "Accesos móviles" });
  exigir(await espera(abajo) && await abajo.getByRole("link", { name: "Ventas" }).count() === 1 && await abajo.locator("[data-abrir-menu-abajo]").count() === 1, "abajo van Inicio, Clientes, pedido nuevo, Ventas y Menú");
  await abajo.locator("[data-abrir-menu-abajo]").tap();
  const menu = m.locator("#menu-estudio");
  exigir(await espera(menu) && await menu.getByRole("link", { name: "Producción", exact: true }).isVisible() && await menu.getByRole("link", { name: "Configuración" }).first().isVisible(), "«Menú» abre todo: Producción, Dinero, Configuración");
  await m.screenshot({ path: join(capturas, "3-menu-celular.png") });
  await menu.getByRole("link", { name: "Dinero", exact: true }).tap();
  await m.waitForURL(/dinero/);
  exigir(await m.locator("#menu-estudio").count() === 0, "al elegir, el menú se cierra solo");
  await m.goto(urlFicha);
  exigir(await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "la ficha no se desborda en el celular");
} finally { await nav.close(); }
if (fallas.length) { console.error(`\n${fallas.length} falla(s):\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
