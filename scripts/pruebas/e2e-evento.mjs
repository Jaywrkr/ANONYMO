// Los eventos (sistema/238), con nube.sh recién levantado. Luna vende un evento con su precio, lo acepta, pone día y
// presupuesto, llena proveedores (la cuenta avisa si se pasa), arma el guion y el cliente ve su día.
// Uso: node scripts/pruebas/e2e-evento.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-evento";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 30000) => loc.first().waitFor({ timeout: ms }).then(() => true, () => false);
const en = (n) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Guayaquil" }).format(new Date(Date.now() + n * 86400000));

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 950 } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="luna"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-luna"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);

  // 1 · Un evento se cotiza: sin precio no arma la propuesta.
  await p.goto(`${B}/estudio/ventas/nueva?cliente=${encodeURIComponent("Bodega Sur Prueba")}`);
  await p.locator("[data-servicio=evento] input[type=checkbox]").check();
  await p.locator("[data-servicio=evento] [data-precio-servicio]").fill("");
  await p.getByRole("button", { name: /Armar la propuesta/ }).click();
  exigir(await espera(p.locator("[role=alert]:has-text('se cotiza')")), "un evento sin precio no arma la propuesta y dice por qué");
  await p.locator("[data-servicio=evento] input[type=checkbox]").check();
  await p.locator("[data-servicio=evento] [data-precio-servicio]").fill("600");
  await p.getByRole("button", { name: /Armar la propuesta/ }).click();
  await p.waitForURL(/estudio\/ventas\/bodega-sur-prueba/);
  const venta = p.url().split("?")[0];
  const enlace = (await p.locator("[data-mensaje-venta]").innerText()).match(/https?:\/\/\S+\/v\/\S+/)?.[0].replace(/^https?:\/\/[^/]+/, B);
  await p.locator("[data-aceptar-venta]").click();
  await espera(p.locator("[data-pasos-venta]"));
  exigir(await p.locator("[data-paso]").count() === 7 && await p.locator("[data-ir-hoja=evento]").count() === 1, "aceptado, tiene sus siete pasos y su hoja");

  // 2 · La hoja del evento: día, invitados y presupuesto.
  await p.locator("[data-ir-hoja=evento]").click();
  await p.waitForURL(/produccion\/bodega-sur-prueba[^/]*\/evento/);
  exigir(await espera(p.locator("[data-proveedores]")) && await p.locator("[data-guion]").count() === 1 && await p.locator("[data-lista-produccion=tomas]").count() === 0, "la hoja de un evento trae proveedores y guion, sin lista de tomas");
  const dia = en(30);
  await p.locator("[data-datos-produccion] input[name=fecha]").fill(dia);
  await p.locator("[data-datos-produccion] input[name=hora]").fill("19:00");
  await p.locator("[data-datos-produccion] input[name=lugar]").fill("Casa Patrimonial");
  await p.locator("[data-datos-produccion] input[name=invitados]").fill("80");
  await p.locator("[data-datos-produccion] input[name=presupuesto]").fill("1000");
  await p.locator("[data-datos-produccion] button").click();
  exigir(await espera(p.locator("[role=status]:has-text('Guardado')")) && /Sobran/.test(await p.locator("[data-cuenta-evento]").innerText()), "día, invitados y presupuesto se guardan");

  // 3 · Proveedores: costo, confirmar y la cuenta.
  const filas = p.locator("[data-proveedor]");
  const base = await filas.count();
  await filas.nth(0).locator("[data-costo]").fill("700"); await filas.nth(0).locator("[data-costo]").blur();
  await espera(p.locator("[data-suman]:has-text('$700')"));
  await filas.nth(1).locator("[data-costo]").fill("450,50"); await filas.nth(1).locator("[data-costo]").blur();
  exigir(await espera(p.locator("[data-suman]:has-text('$1.150,5')")) && /Se pasa por/.test(await p.locator("[data-cuenta-evento]").innerText()) && /150,5/.test(await p.locator("[data-sobra]").innerText()), "la cuenta suma y avisa cuando se pasa del presupuesto");
  await filas.nth(0).locator("[data-confirmar]").click();
  exigir(await espera(p.locator(`[data-confirmados]:has-text("1 de ${base}")`)), "un toque confirma a un proveedor");
  await p.locator("[data-proveedores] form input").fill("Flores");
  await p.locator("[data-proveedores] form button").click();
  exigir(await espera(p.locator(`[data-confirmados]:has-text("1 de ${base + 1}")`)), "se agrega un proveedor");

  // 4 · El guion queda en orden.
  await p.locator("[data-guion] form input[type=time]").fill("20:15");
  await p.locator("[data-guion] form input[placeholder]").fill("Brindis");
  await p.locator("[data-guion] form button").click();
  await espera(p.locator("[data-momento='20:15']"));
  const horas = await p.locator("[data-momento]").evaluateAll((e) => e.map((x) => x.dataset.momento));
  exigir(horas.includes("20:15") && horas.join() === [...horas].sort().join(), "el guion agrega un momento y queda en orden de hora");
  await p.waitForTimeout(1200);
  await p.reload();
  await espera(p.locator("[data-proveedores]"));
  exigir(await p.locator("[data-proveedor]").count() === base + 1 && await p.locator("[data-momento='20:15']").count() === 1 && /\$1\.150,5/.test(await p.locator("[data-suman]").innerText()), "todo sigue ahí al recargar");
  await p.screenshot({ path: join(capturas, "1-evento.png"), fullPage: true });

  // 5 · El paso «El evento» se movió, la agenda lo tiene y el cliente ve su día sin la cuenta.
  await p.goto(venta);
  await espera(p.locator("[data-pasos-venta]"));
  exigir(await p.locator("[data-paso='evento-6'] input[type=date]").inputValue() === dia, "el paso «El evento» quedó en su día");
  await p.goto(`${B}/estudio/produccion`);
  exigir(await p.locator("[data-grupo-produccion=vienen] [data-fila-produccion=evento]").count() === 1 && /proveedores por confirmar/.test(await p.locator("[data-fila-produccion=evento]").innerText()), "Producción lo muestra con lo que falta");
  const cel = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, storageState: await ctx.storageState() });
  const m = await cel.newPage();
  await m.goto(venta.replace("/estudio/ventas/", "/estudio/produccion/") + "/evento");
  await espera(m.locator("[data-proveedores]"));
  exigir(await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "la hoja del evento no se desborda en el celular");
  await m.screenshot({ path: join(capturas, "2-evento-celular.png"), fullPage: true });
  const c = await (await nav.newContext()).newPage();
  await c.goto(enlace);
  const texto = await c.locator("body").innerText();
  exigir(await espera(c.locator("[data-linea=evento] [data-dia-produccion]")) && /19:00 · Casa Patrimonial/.test(texto) && !/1\.150|Proveedores|Sobran|Se pasa/.test(texto), "el cliente ve el día y el lugar, no la cuenta de proveedores");
} finally { await nav.close(); }
if (fallas.length) { console.error(`\n${fallas.length} falla(s):\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
