// La estrategia como entregable (sistema/232), con nube.sh recién levantado. Un prospecto tiene su adelanto público
// (tres partes y lo que sigue, con precio); un cliente tiene su documento completo, que solo ve cuando se lo muestran.
// Uso: node scripts/pruebas/e2e-documento-estrategia.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-documento";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 30000) => loc.waitFor({ timeout: ms }).then(() => true, () => false);

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 950 }, permissions: ["clipboard-read", "clipboard-write"] });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);
  const pr = await p.evaluate(async () => {
    const j = (u, m, b) => fetch(u, { method: m, headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json());
    const c = await j("/estudio/clientes/prueba", "POST", { nombre: "Dental Documento Prueba", rubro: "odontólogo", telefono: "099 555 0232" });
    const lista = await fetch("/estudio/clientes/buscar?lista=1").then((r) => r.json()).catch(() => ({}));
    return { id: c.id, c, lista };
  });
  const vista = pr.c.prospectos?.find?.((x) => x.id === pr.id) ?? pr.c.prospecto ?? pr.c;
  const adelanto = vista.adelanto ?? (vista.muestra ? vista.muestra.replace("/m/", "/e/") : undefined);
  exigir(!!adelanto && /\/e\//.test(adelanto), `el prospecto tiene la dirección de su adelanto (${adelanto})`);

  // 1 · El adelanto: público, corto y con lo que sigue.
  const fuera = await nav.newContext({ viewport: { width: 1280, height: 900 } });
  const a = await fuera.newPage();
  a.on("pageerror", (e) => fallas.push(`error en el adelanto: ${e.message}`));
  await a.goto(new URL(adelanto, B).href);
  exigir(await espera(a.locator("[data-documento-estrategia=corta]")) && /Dental Documento Prueba/.test(await a.locator("h1").innerText()), "sin sesión se abre el adelanto, con el nombre del negocio");
  exigir(await a.locator("[data-parte]").count() === 3 && await a.locator("[data-parte=voz]").count() === 0, "trae solo las tres primeras partes");
  exigir((await a.locator("[data-esencia]").innerText()).length > 20 && await a.locator(".mensajes li").count() === 3, "con lo que vende de verdad y sus tres mensajes");
  exigir(await espera(a.locator("[data-lo-que-sigue]")) && /USD 180 \+ IVA/.test(await a.locator("[data-precio]").innerText()), "y lo que sigue, con el precio de la estrategia completa");
  exigir(/noindex/.test(await a.locator("meta[name=robots]").getAttribute("content") ?? ""), "no se indexa");
  exigir(!/puntaje|Imán|prospecto/i.test(await a.locator("body").innerText()), "no muestra nada interno");
  exigir(await a.evaluate(() => document.fonts.ready.then(() => [...document.fonts].some((f) => f.family.includes("Instrument Serif") && f.status === "loaded"))), "con la letra de Unmake");
  await a.screenshot({ path: join(capturas, "1-adelanto.png"), fullPage: true });
  // Abrirlo queda anotado (sistema/233) y el seguimiento ya lo lleva.
  await a.waitForTimeout(1500);
  const visto = await p.evaluate(async (id) => (await fetch(`/estudio/clientes/${id}`).then((r) => r.json())).prospecto, pr.id);
  exigir(visto?.adelantoVistas >= 1, `el estudio sabe que abrió su adelanto (${visto?.adelantoVistas})`);
  exigir(/adelanto de su estrategia/.test(visto?.mensajeSeguimiento ?? "") && visto.mensajeSeguimiento.includes(visto.adelanto), "y el mensaje de seguimiento lleva el adelanto");
  const cel = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const m = await cel.newPage();
  await m.goto(new URL(adelanto, B).href);
  exigir(await espera(m.locator("[data-documento-estrategia]")) && await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "en el celular no se desborda");
  await m.screenshot({ path: join(capturas, "2-adelanto-celular.png"), fullPage: true });
  exigir((await (await fuera.newPage()).goto(`${B}/e/no-existe-0000`))?.status() === 404, "una dirección que no existe da 404");

  // 2 · El documento completo de un cliente.
  const proyecto = await p.evaluate(async (id) => {
    const j = (u, m, b) => fetch(u, { method: m, headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json());
    await j(`/estudio/clientes/${id}`, "PATCH", { aprobar: true });
    await j(`/estudio/clientes/${id}`, "PATCH", { estado: "contactado" });
    await j(`/estudio/clientes/${id}`, "PATCH", { quiereAMano: true });
    return (await j(`/estudio/clientes/${id}/venta`, "POST", { accion: "pago" })).prospecto?.proyectoId;
  }, pr.id);
  exigir(!!proyecto, `hay una web pagada de prueba (${proyecto})`);
  await p.goto(`${B}/estudio/${proyecto}/web/estrategia`);
  await p.locator("[data-armar-estrategia]").click();
  exigir(await espera(p.locator("[role=status]:has-text('Estrategia armada')").first(), 120000), "se arma su estrategia");
  exigir(await espera(p.locator("[data-ver-documento]")), "la pantalla ofrece «Ver el documento»");
  await p.goto(`${B}/portal/${proyecto}/estrategia`);
  exigir(await espera(p.locator("[data-documento-estrategia=completa]")) && await p.locator("[data-parte]").count() === 8, "con la sesión del estudio se ve completo: ocho partes");
  exigir(await p.locator("[data-guardar-pdf]").isVisible(), "con el botón «Guardar en PDF»");
  await p.screenshot({ path: join(capturas, "3-documento.png"), fullPage: true });
  await p.emulateMedia({ media: "print" });
  exigir(!(await p.locator("[data-guardar-pdf]").isVisible()), "al imprimir, el botón no sale");
  await p.emulateMedia({ media: "screen" });
  await p.goto(`${B}/estudio/${proyecto}/web`);
  await p.locator("form:has(select[name=plan])").first().locator("select[name=plan]").selectOption("atencion");
  const activar = p.getByRole("button", { name: "Poner en vivo" });
  if (await activar.count()) { await activar.click(); await espera(p.locator("[role=status]:has-text('en vivo')")); }
  const enlace = await p.locator("a[href*='/mi-web?t=']").first().getAttribute("href");
  const token = new URL(enlace, B).searchParams.get("t");
  const c = await fuera.newPage();
  exigir((await c.goto(`${B}/portal/${proyecto}/estrategia`))?.status() === 404, "sin enlace ni sesión no se abre");
  exigir((await c.goto(`${B}/portal/${proyecto}/estrategia?t=${token}`))?.status() === 404, "el cliente no la ve mientras no se la muestran");
  await p.goto(`${B}/estudio/${proyecto}/web/estrategia`);
  await p.locator("[data-mostrar-estrategia]").click();
  await espera(p.locator("[role=status]:has-text('ya la ve')").first());
  await p.locator("button:has-text('Copiar enlace para el cliente')").click();
  const copiado = await p.evaluate(() => navigator.clipboard.readText());
  exigir(copiado.includes(`/portal/${proyecto}/estrategia?t=${token}`), "mostrada, se copia su enlace");
  exigir((await c.goto(copiado))?.status() === 200 && await c.locator("[data-parte]").count() === 8, "y el cliente la abre completa con ese enlace");
} finally { await nav.close(); }
if (fallas.length) { console.error(`\n${fallas.length} falla(s):\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
