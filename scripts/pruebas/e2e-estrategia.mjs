// La estrategia del cliente (sistema/227), con nube.sh recién levantado. Arma una web pagada de prueba por la API,
// le arma su estrategia, la corrige, se la muestra al cliente y el cliente la ve en su panel (computadora y celular).
// Uso: node scripts/pruebas/e2e-estrategia.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-estrategia";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 30000) => loc.waitFor({ timeout: ms }).then(() => true, () => false);

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 950 } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);

  const proyecto = await p.evaluate(async () => {
    const j = (u, m, b) => fetch(u, { method: m, headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json());
    const c = await j("/estudio/clientes/prueba", "POST", { nombre: "Clinica Estrategia Prueba", rubro: "odontólogo", telefono: "099 555 0227" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { aprobar: true });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { estado: "contactado" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { quiereAMano: true });
    const v = await j(`/estudio/clientes/${c.id}/venta`, "POST", { accion: "pago" });
    return v.prospecto?.proyectoId;
  });
  exigir(!!proyecto, `hay una web pagada de prueba (${proyecto})`);

  // 1 · En «Su web» hay una tarjeta para armarla.
  await p.goto(`${B}/estudio/${proyecto}/web`);
  const tarjeta = p.locator("[data-su-estrategia]");
  exigir(await espera(tarjeta) && /Armar su estrategia/.test(await tarjeta.innerText()), "en su web, la tarjeta «Su estrategia» ofrece armarla");
  await tarjeta.locator("[data-ir-estrategia]").click();
  await p.waitForURL(/web\/estrategia/);
  exigir(await espera(p.locator("text=Todavía no tiene estrategia")), "la pantalla dice que todavía no tiene");

  // 2 · Se arma sola y queda solo para el estudio.
  await p.locator("[data-armar-estrategia]").click();
  exigir(await espera(p.locator("[role=status]:has-text('Estrategia armada')").first(), 120000), "armarla avisa que quedó lista");
  const doc = p.locator("[data-estrategia-cliente]");
  exigir(await espera(doc) && (await doc.locator("[data-esencia]").innerText()).length > 20, "se ve el documento, con qué vende de verdad");
  exigir(/Solo la ven ustedes/.test(await p.locator("[data-estado-estrategia]").innerText()), "y queda solo para ustedes");
  for (const parte of ["A quién le hablas", "Tus tres mensajes", "Dónde estar y para qué", "De qué publicar", "Tus primeros 30 días"]) exigir(await doc.getByRole("heading", { name: parte }).count() === 1, `tiene «${parte}»`);
  await p.screenshot({ path: join(capturas, "1-estudio.png"), fullPage: true });

  // 3 · El cliente todavía no la ve.
  await p.goto(`${B}/estudio/${proyecto}/web`);
  await p.locator("form:has(select[name=plan])").first().locator("select[name=plan]").selectOption("autonomo");
  const activar = p.getByRole("button", { name: "Poner en vivo" });
  if (await activar.count()) { await activar.click(); await espera(p.locator("[role=status]:has-text('en vivo')")); }
  const enlace = await p.locator("a[href*='/mi-web?t=']").first().getAttribute("href");
  exigir(!!enlace, "hay enlace a su panel");
  const cli = await nav.newContext({ viewport: { width: 1280, height: 900 } });
  const c = await cli.newPage();
  c.on("pageerror", (e) => fallas.push(`error en el panel: ${e.message}`));
  await c.goto(new URL(enlace, B).href);
  exigir(await espera(c.locator("[data-parte-panel=inicio]")) && await c.locator("[data-parte-panel=estrategia]").count() === 0, "en su panel todavía no aparece «Estrategia»");
  exigir((await c.goto(`${new URL(enlace, B).href}&ver=estrategia`), await c.locator("[data-estrategia-cliente]").count()) === 0, "ni entrando por la dirección");

  // 4 · Se corrige a mano y se le muestra.
  await p.goto(`${B}/estudio/${proyecto}/web/estrategia?ver=editar`);
  await p.locator("textarea[name=esencia]").fill("Clínica Estrategia vende ir al dentista sin miedo.");
  await p.locator("[data-guardar-estrategia]").click();
  exigir(await espera(p.locator("[role=status]:has-text('Guardada')").first()), "corregirla a mano se guarda");
  await p.locator("[data-mostrar-estrategia]").click();
  exigir(await espera(p.locator("[role=status]:has-text('ya la ve en su panel')").first()) && /El cliente la ve/.test(await p.locator("[data-estado-estrategia]").innerText()), "mostrarla avisa y cambia el estado");

  // 5 · El cliente la ve, con lo corregido, en computadora y en celular.
  await c.goto(new URL(enlace, B).href);
  exigir(await espera(c.locator("[data-parte-panel=estrategia]")), "ahora su panel tiene la parte «Estrategia»");
  await c.locator("[data-parte-panel=estrategia]").click();
  exigir(await espera(c.locator("[data-estrategia-cliente]")) && /ir al dentista sin miedo/.test(await c.locator("[data-esencia]").innerText()), "y ve su estrategia con lo corregido");
  exigir(await c.locator("textarea, [data-guardar-estrategia]").count() === 0, "el cliente solo la lee: no la puede cambiar");
  await c.screenshot({ path: join(capturas, "2-panel.png"), fullPage: true });
  await cli.close();
  const cel = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const m = await cel.newPage();
  await m.goto(`${new URL(enlace, B).href}&ver=estrategia`);
  exigir(await espera(m.locator("[data-estrategia-cliente]")), "en el celular también se ve");
  exigir(await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "sin desbordarse a los lados");
  exigir(await m.locator("nav[aria-label*='celular'] a").count() >= 4, "la barra de abajo trae todas las partes");
  await m.screenshot({ path: join(capturas, "3-celular.png"), fullPage: true });
  await m.screenshot({ path: join(capturas, "3b-celular-arriba.png") });
  await cel.close();

  // 6 · Ocultarla la saca de su panel.
  await p.locator("[data-ocultar-estrategia]").click();
  exigir(await espera(p.locator("[role=status]:has-text('ya no la ve')").first()), "se puede dejar de mostrar");
  const otra = await (await nav.newContext()).newPage();
  await otra.goto(new URL(enlace, B).href);
  exigir(await espera(otra.locator("[data-parte-panel=inicio]")) && await otra.locator("[data-parte-panel=estrategia]").count() === 0, "y desaparece de su panel");
} finally { await nav.close(); }
if (fallas.length) { console.error(`\n${fallas.length} falla(s):\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
