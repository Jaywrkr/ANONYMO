// El dinero (sistema/239), con nube.sh recién levantado. Se vende estrategia y contenido del mes, el cliente debe el
// anticipo, se cobra y la pantalla de Dinero lo refleja: entró, por cobrar, fijo al mes, gasto en IA y el CSV.
// Uso: node scripts/pruebas/e2e-dinero.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-dinero";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 30000) => loc.first().waitFor({ timeout: ms }).then(() => true, () => false);
const num = (t) => Number(t.replace(/[^\d,]/g, "").replace(",", "."));

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 950 } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);

  // 1 · La pantalla abre sola, sin ventas.
  await p.locator("a[href='/estudio/dinero']").first().click();
  await p.waitForURL(/estudio\/dinero$/);
  exigir(await espera(p.locator("[data-dinero-estudio]")) && await p.locator("[data-linea-dinero]").count() === 3, "el menú lleva a Dinero, con sus tres líneas");
  const antes = { entro: num(await p.locator("[data-entro]").innerText()), falta: num(await p.locator("[data-por-cobrar]").innerText()), fijo: num(await p.locator("[data-fijo]").innerText()) };
  exigir(await p.locator("[data-fila-falta=servicio]").count() === 0, "sin ventas no hay servicios por cobrar");

  // 2 · Una venta aceptada debe su anticipo: estrategia 180 + contenido 120 al mes → 103,50 + 138 = 241,50.
  await p.goto(`${B}/estudio/ventas/nueva?cliente=${encodeURIComponent("Casa Lirio Dinero")}`);
  await p.locator("[data-servicio=estrategia] input[type=checkbox]").check();
  await p.locator("[data-servicio=contenido] input[type=checkbox]").check();
  await p.getByRole("button", { name: /Armar la propuesta/ }).click();
  await p.waitForURL(/estudio\/ventas\/casa-lirio-dinero/);
  const venta = p.url().split("?")[0];
  await p.goto(`${B}/estudio/dinero?ver=movimientos`);
  exigir(await p.locator("[data-fila-falta=servicio]").count() === 0, "una propuesta sin aceptar no se cuenta como por cobrar");
  await p.goto(venta);
  await p.locator("[data-aceptar-venta]").click();
  await espera(p.locator("[data-pasos-venta]"));
  await p.goto(`${B}/estudio/dinero?ver=movimientos`);
  const fila = p.locator("[data-fila-falta=servicio]").filter({ hasText: "Casa Lirio Dinero" });
  exigir(await fila.count() === 1 && /Anticipo/.test(await fila.innerText()) && /\$241,50/.test(await fila.innerText()), "aceptada, sale por cobrar su anticipo ($241,50)");
  exigir(Math.abs(num(await p.locator("[data-por-cobrar]").innerText()) - antes.falta - 241.5) < 0.01, "y suma al total por cobrar");
  exigir(Math.abs(num(await p.locator("[data-fijo]").innerText()) - antes.fijo - 138) < 0.01, "el contenido del mes entra a lo fijo de cada mes ($138)");

  // 2b · Por proyecto (sistema/260): la vista de entrada junta el dinero por cliente y tipo.
  await p.goto(`${B}/estudio/dinero`);
  const proy = p.locator("[data-proyecto-dinero=contenido]").filter({ hasText: "Casa Lirio Dinero" });
  exigir(await espera(proy) && /\$241,50/.test(await proy.locator("[data-debe]").innerText()) && /\$138,00 al mes/.test(await proy.innerText()), "por proyecto: Casa Lirio debe $241,50 y paga $138 al mes, como contenido");
  exigir(await proy.locator("a:has-text('Cobrar')").count() === 1 && await p.locator("[data-fila-falta]").count() === 0, "la fila tiene su botón de cobrar y no se repite la lista por movimiento");
  await p.locator("[data-tipo-dinero=web] a").click();
  await p.waitForURL(/tipo=web/);
  exigir(await p.locator("[data-proyecto-dinero=contenido]").count() === 0, "el filtro Web deja fuera al contenido");
  await p.locator("[data-ver=movimientos] a").click();
  await p.waitForURL(/ver=movimientos/);
  exigir(await espera(p.locator("[data-falta-lista]")), "«Por movimiento» muestra las listas de siempre");

  // 3 · «Cobrar» lleva a la venta; al anotar el pago, entra.
  await fila.locator("a").click();
  await p.waitForURL(/estudio\/ventas\/casa-lirio-dinero/);
  await p.locator("[data-anotar-cobro]").click();
  await espera(p.locator("[role=status]:has-text('Pago anotado')"));
  exigir(/próxima mensualidad/i.test(await p.locator("[data-falta]").innerText()), "la venta dice cuándo toca la próxima mensualidad");
  await p.goto(`${B}/estudio/dinero?ver=movimientos`);
  exigir(Math.abs(num(await p.locator("[data-entro]").innerText()) - antes.entro - 241.5) < 0.01 && await p.locator("[data-fila-falta=servicio]").count() === 0, "el pago entra al mes y deja de estar por cobrar");
  exigir(/\$241,50/.test(await p.locator("[data-linea-dinero=servicio]").innerText()) && await p.locator("[data-fila-entro=servicio]").filter({ hasText: "Casa Lirio Dinero" }).count() === 1, "aparece en Servicios y en la lista de lo que entró");
  exigir(/\$\d/.test(await p.locator("[data-ia]").innerText()), "muestra el gasto en IA del mes");
  await p.screenshot({ path: join(capturas, "1-dinero.png"), fullPage: true });
  await p.goto(`${B}/estudio/dinero`);
  const pagado = p.locator("[data-proyecto-dinero=contenido]").filter({ hasText: "Casa Lirio Dinero" });
  exigir(await espera(pagado) && /Pagó \$241,50/.test(await pagado.innerText()) && /Al día/.test(await pagado.locator("[data-debe]").innerText()) && await pagado.locator("a").count() === 0, "ya pagado, el proyecto dice cuánto pagó y queda al día, sin botón");
  await p.screenshot({ path: join(capturas, "3-dinero-por-proyecto.png"), fullPage: true });
  await p.goto(`${B}/estudio/dinero?ver=movimientos`);

  // 4 · El CSV para el contador.
  const r = await p.evaluate(async (u) => { const x = await fetch(u); return { estado: x.status, tipo: x.headers.get("content-type") ?? "", texto: await x.text() }; }, await p.locator("[data-csv-dinero]").getAttribute("href"));
  exigir(r.estado === 200 && /text\/csv/.test(r.tipo) && /Casa Lirio Dinero;Servicios;/.test(r.texto) && /241,50;210,00;31,50/.test(r.texto), "el CSV trae el pago con su base y su IVA");
  const sin = await (await nav.newContext()).request.get(`${B}/estudio/dinero/csv?mes=2026-12`, { maxRedirects: 0 });
  exigir(sin.status() === 307 && (sin.headers().location ?? "").includes("/entrar"), "sin sesión, el CSV manda a entrar");

  // 5 · Otro mes y el celular.
  await p.locator("a[aria-label='Mes anterior']").click();
  await p.waitForURL(/mes=\d{4}-\d{2}/);
  exigir(await espera(p.locator("a[aria-label='Mes siguiente']")) && await p.locator("[data-fila-entro]").filter({ hasText: "Casa Lirio Dinero" }).count() === 0, "el mes anterior no trae el pago de hoy");
  const cel = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, storageState: await ctx.storageState() });
  const m = await cel.newPage();
  await m.goto(`${B}/estudio/dinero`);
  await espera(m.locator("[data-dinero-proyectos]"));
  exigir(await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "Dinero por proyecto no se desborda en el celular");
  await m.screenshot({ path: join(capturas, "4-dinero-por-proyecto-celular.png"), fullPage: true });
  await m.goto(`${B}/estudio/dinero?ver=movimientos`);
  await espera(m.locator("[data-dinero-estudio]"));
  exigir(await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "Dinero no se desborda en el celular");
  await m.screenshot({ path: join(capturas, "2-dinero-celular.png"), fullPage: true });
} finally { await nav.close(); }
if (fallas.length) { console.error(`\n${fallas.length} falla(s):\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
