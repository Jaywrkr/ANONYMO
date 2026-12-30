// Las ventas (sistema/234), con nube.sh recién levantado. Se vende estrategia y fotos a un cliente: sale la propuesta,
// el cliente la acepta desde su enlace, aparecen los pasos con dueño y fecha, se marcan, se anota el cobro y se entrega.
// Uso: node scripts/pruebas/e2e-ventas.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-ventas";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 30000) => loc.first().waitFor({ timeout: ms }).then(() => true, () => false);

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 950 }, permissions: ["clipboard-read", "clipboard-write"] });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);

  // 1 · Desde el menú, a Ventas; vacío invita a vender.
  // Ventas es una parte de Clientes (sistema/257).
  await p.locator("nav[aria-label=Estudio] a:has-text('Clientes')").first().click();
  await p.locator("nav[aria-label='Partes de clientes'] a:has-text('Ventas')").click();
  await p.waitForURL(/estudio\/ventas$/);
  exigir(await espera(p.locator("[data-ventas-estudio]")) && /Todavía no hay ventas/.test(await p.locator("[data-ventas-estudio]").innerText()), "el menú lleva a Ventas, que empieza vacía");
  await p.goto(`${B}/estudio/nuevo`);
  exigir(await espera(p.locator("[data-ir-vender]")), "«Nuevo proyecto» ofrece vender un servicio de la oferta");

  // 2 · Armar la propuesta: cliente, dos servicios y un precio ajustado.
  await p.goto(`${B}/estudio/ventas/nueva?cliente=${encodeURIComponent("Casa Lirio Prueba")}`);
  exigir(await espera(p.locator("[data-elegir-servicios]")) && await p.locator("[data-elegir-servicios] [data-servicio]").count() === 8, "se eligen los ocho servicios de la oferta");
  await p.getByRole("button", { name: /Armar la propuesta/ }).click();
  exigir(await espera(p.locator("[role=alert]:has-text('al menos un servicio')")), "sin servicios no arma nada y dice por qué");
  await p.locator("[data-servicio=estrategia] input[type=checkbox]").check();
  await p.locator("[data-servicio=fotos] input[type=checkbox]").check();
  await p.locator("[data-servicio=estrategia] [data-precio-servicio]").fill("160");
  exigir(/\$310/.test(await p.locator("[data-total-venta]").innerText()) && /178,25/.test(await p.locator("[data-total-venta]").innerText()), "el total se ve mientras se elige, con lo que hace falta para empezar");
  await p.locator("input[name=celular]").fill("099 555 0234");
  await p.locator("textarea[name=nota]").fill("La sesión de fotos se hace un sábado.");
  await p.screenshot({ path: join(capturas, "1-nueva.png"), fullPage: true });
  await p.getByRole("button", { name: /Armar la propuesta/ }).click();
  await p.waitForURL(/estudio\/ventas\/casa-lirio-prueba/);
  exigir(await espera(p.locator("[role=status]:has-text('Propuesta lista')")) && /Propuesta enviada/.test(await p.locator("[data-estado-venta]").innerText()), "queda como propuesta");
  const mensaje = await p.locator("[data-mensaje-venta]").innerText();
  const enlace = mensaje.match(/https?:\/\/\S+\/v\/\S+/)?.[0];
  exigir(!!enlace && /estrategia y sesión de fotos/i.test(mensaje), "con su mensaje para WhatsApp y su enlace");
  exigir((await p.locator("[data-abrir-whatsapp]").getAttribute("href") ?? "").startsWith("https://wa.me/593995550234"), "el botón abre WhatsApp con su número");
  await p.screenshot({ path: join(capturas, "2-propuesta-estudio.png"), fullPage: true });

  // 3 · El cliente abre su propuesta y la acepta.
  const fuera = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1" });
  const c = await fuera.newPage();
  c.on("pageerror", (e) => fallas.push(`error en la propuesta: ${e.message}`));
  await c.goto(enlace.replace(/^https?:\/\/[^/]+/, B));
  exigir(await espera(c.locator("[data-propuesta-venta]")) && /Casa Lirio Prueba/.test(await c.locator("h1").innerText()) && await c.locator("[data-linea]").count() === 2, "el cliente ve su propuesta con los dos servicios");
  exigir(/USD 160 \+ IVA/.test(await c.locator("[data-linea=estrategia] [data-precio-linea]").innerText()) && /USD 356,5/.test(await c.locator("[data-total-propuesta]").innerText()), "con el precio acordado y el total con IVA");
  exigir(await c.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1) && !/Jay|Luna|responsable/i.test(await c.locator("body").innerText()), "sin desbordarse y sin nada interno");
  await c.screenshot({ path: join(capturas, "3-propuesta-cliente.png"), fullPage: true });
  await c.locator("[data-aceptar-propuesta]").tap();
  exigir(await espera(c.locator("[data-propuesta-aceptada]")) && /USD 178,25/.test(await c.locator("[data-propuesta-aceptada]").innerText()), "al aceptar le dice cómo sigue y cuánto transferir");
  exigir((await (await fuera.newPage()).goto(`${B}/v/no-existe-0000`))?.status() === 404, "un enlace que no existe da 404");

  // 4 · En el estudio ya está en trabajo, con sus pasos.
  await p.reload();
  exigir(/En trabajo/.test(await p.locator("[data-estado-venta]").innerText()) && await espera(p.locator("[data-pasos-venta]")), "en el estudio pasa a «En trabajo»");
  const pasos = await p.locator("[data-paso]").count();
  exigir(pasos === 12, `con los pasos de los dos servicios (${pasos})`);
  exigir(await p.locator("[data-paso] [data-cuando]").first().innerText() !== "sin fecha", "cada paso tiene su fecha");
  await p.locator("[data-paso='estrategia-1'] [data-marcar-paso]").click();
  exigir(await espera(p.locator("[data-paso='estrategia-1'][data-hecho=si]")), "un toque marca un paso como hecho");
  await p.locator("[data-paso='fotos-4'] input[type=radio][value=jay]").check({ force: true });
  exigir(await espera(p.locator("[role=status]:has-text('Paso guardado')")), "cambiar de quién es se guarda solo");
  await p.locator("[data-paso-nuevo] input[name=texto]").fill("Llevar el fondo blanco");
  await p.locator("[data-paso-nuevo] button").click();
  exigir(await espera(p.locator("[data-paso]:has-text('Llevar el fondo blanco')")), "se agrega un paso propio");

  // 5 · El cobro.
  exigir(/178,25|178.25/.test(await p.locator("[data-form-cobro] input[name=monto]").inputValue()), "el cobro propone el anticipo");
  await p.locator("[data-form-cobro] input[name=nota]").fill("Transferencia de prueba");
  await p.locator("[data-anotar-cobro]").click();
  exigir(await espera(p.locator("[role=status]:has-text('Pago anotado')")) && /\$178,25/.test(await p.locator("[data-cobrado]").innerText()) && /Anticipo listo/.test(await p.locator("[data-falta]").innerText()), "anotar el pago mueve la barra y dice que el anticipo está listo");
  await p.screenshot({ path: join(capturas, "4-venta.png"), fullPage: true });

  // 6 · La lista y la entrega.
  await p.goto(`${B}/estudio/ventas`);
  exigir(/1 en trabajo/.test(await p.locator("[data-ventas-estudio]").innerText()) && /Sigue:/.test(await p.locator("[data-fila-venta]").first().innerText()) && /por cobrar/.test(await p.locator("[data-ventas-estudio]").innerText()), "la lista dice qué sigue, de quién es y cuánto falta cobrar");
  await p.screenshot({ path: join(capturas, "5-ventas.png"), fullPage: true });
  await p.locator("[data-fila-venta]").first().click();
  await p.locator("[data-entregar-venta]").click();
  exigir(await espera(p.locator("[role=status]:has-text('Entregada')")) && /Entregada/.test(await p.locator("[data-estado-venta]").innerText()), "se marca como entregada");

  // 7 · En el celular, sin desbordarse; y sin sesión no se ve.
  const cel = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, storageState: await ctx.storageState() });
  const m = await cel.newPage();
  for (const ruta of ["/estudio/ventas", "/estudio/ventas/nueva", p.url().replace(B, "").split("?")[0]]) {
    await m.goto(B + ruta);
    await m.waitForLoadState("networkidle").catch(() => undefined);
    exigir(await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `en el celular ${ruta} no se desborda`);
  }
  await m.screenshot({ path: join(capturas, "6-venta-celular.png"), fullPage: true });
  const r = await (await fuera.newPage()).goto(`${B}/estudio/ventas`);
  exigir((r?.url() ?? "").includes("/entrar"), "sin sesión, Ventas manda a entrar");
} finally { await nav.close(); }
if (fallas.length) { console.error(`\n${fallas.length} falla(s):\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
