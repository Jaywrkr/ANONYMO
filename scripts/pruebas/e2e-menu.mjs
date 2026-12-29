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
  await espera(barra.locator("[data-menu-principal]"));
  const entradas = await barra.locator("[data-menu-principal] a").evaluateAll((e) => e.map((a) => a.textContent.replace(/\s*\d+$/, "").trim()));
  exigir(entradas.join(", ") === "Inicio, Clientes, Proyectos, Semana, Empresa", `el menú son cinco entradas (${entradas.join(", ")})`);
  for (const [nombre, ruta] of [["Semana", /semana/], ["Proyectos", /proyectos$/], ["Empresa", /dinero$/], ["Clientes", /clientes\/hoy/]]) {
    await barra.getByRole("link", { name: nombre, exact: true }).click();
    await p.waitForURL(ruta);
    exigir(await espera(barra.locator("a[aria-current=page]").filter({ hasText: nombre }), 15000) && await espera(p.locator("main h1"), 15000), `«${nombre}» abre y queda marcado`);
  }
  // Lo que antes eran entradas sueltas ahora son partes: cada una abre y deja marcada su sección en el menú.
  for (const [seccion, entrada, parte, ruta] of [["proyectos", "Proyectos", "contenido", /contenido$/], ["proyectos", "Proyectos", "produccion", /produccion$/], ["empresa", "Empresa", "oferta", /oferta$/], ["empresa", "Empresa", "casos", /casos$/], ["empresa", "Empresa", "dinero", /dinero$/]]) {
    await p.goto(`${B}/estudio/${seccion === "empresa" ? "dinero" : "proyectos"}`);
    await p.locator(`[data-seccion-estudio=${seccion}] [data-parte=${parte}]`).click();
    await p.waitForURL(ruta);
    exigir(await espera(p.locator(`[data-seccion-estudio=${seccion}] [data-parte=${parte}][aria-current=page]`), 15000) && await espera(barra.locator("a[aria-current=page]").filter({ hasText: entrada }), 15000), `«${parte}» es una parte de ${entrada}: abre y ${entrada} queda marcado`);
  }
  // Ventas es una parte de Clientes.
  await p.goto(`${B}/estudio/ventas`);
  exigir(await espera(p.locator("nav[aria-label='Partes de clientes'] a[aria-current=page]").filter({ hasText: "Ventas" })) && await espera(barra.locator("a[aria-current=page]").filter({ hasText: "Clientes" })), "Ventas es una parte de Clientes y Clientes queda marcado");
  // Proyectos: una sola lista de todo lo que se está haciendo, por tipo.
  await p.goto(`${B}/estudio/proyectos`);
  const hay = await p.locator("[data-trabajo]").count();
  exigir(await espera(p.locator("[data-proyectos-estudio] h1")) && hay >= 1 && await p.locator("[data-tipo]").count() === 4, `Proyectos junta todo en una lista (${hay}) con filtro por tipo`);
  await p.screenshot({ path: join(capturas, "1b-proyectos.png") });
  await p.locator("[data-tipo=web]").click();
  await p.waitForURL(/tipo=web/);
  exigir(await p.locator("[data-trabajo]:not([data-tipo-trabajo=web])").count() === 0 && await p.locator("[data-grupo-proyectos]").count() === 1, "el filtro «Web» deja solo las webs");
  await p.locator("[data-trabajo]").first().click();
  exigir(await p.waitForURL(/estudio\/[a-z0-9-]+$/, { timeout: 15000 }).then(() => true, () => false), "y cada fila abre su proyecto");
  await p.screenshot({ path: join(capturas, "1-menu.png") });

  // 2 · La barra plegada trae los mismos destinos.
  await p.locator("[data-plegar-barra]").click();
  exigir(await espera(p.locator("[data-desplegar-barra]")) && await p.locator("nav[aria-label=Estudio] a[aria-label=Empresa]").count() === 1 && await p.locator("nav[aria-label=Estudio] a[aria-label=Proyectos]").count() === 1 && await p.locator("nav[aria-label=Estudio] a[aria-label=Semana]").count() === 1, "plegada, la barra conserva las cinco entradas");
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
  exigir(await espera(abajo) && await abajo.getByRole("link", { name: "Proyectos" }).count() === 1 && await abajo.locator("[data-abrir-menu-abajo]").count() === 1, "abajo van Inicio, Clientes, proyecto nuevo, Proyectos y Menú");
  await abajo.locator("[data-abrir-menu-abajo]").tap();
  const menu = m.locator("#menu-estudio");
  exigir(await espera(menu) && await menu.getByRole("link", { name: "Empresa", exact: true }).isVisible() && await menu.getByRole("link", { name: "Configuración" }).first().isVisible(), "«Menú» abre todo: las cinco entradas y Configuración");
  await m.screenshot({ path: join(capturas, "3-menu-celular.png") });
  await menu.getByRole("link", { name: "Empresa", exact: true }).tap();
  await m.waitForURL(/dinero/);
  exigir(await m.locator("#menu-estudio").count() === 0, "al elegir, el menú se cierra solo");
  await m.goto(urlFicha);
  exigir(await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "la ficha no se desborda en el celular");
} finally { await nav.close(); }
if (fallas.length) { console.error(`\n${fallas.length} falla(s):\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
