// De proyecto a caso (sistema/231), con nube.sh recién levantado. Una web pagada y en vivo aparece como trabajo
// terminado sin caso; se arma su borrador, no queda listo sin el permiso del cliente, y listo da el código para la web.
// Uso: node scripts/pruebas/e2e-casos.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-casos";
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
  const proyecto = await p.evaluate(async () => {
    const j = (u, m, b) => fetch(u, { method: m, headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json());
    const c = await j("/estudio/clientes/prueba", "POST", { nombre: "Estudio Caso Prueba", rubro: "odontólogo", telefono: "099 555 0231" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { aprobar: true });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { estado: "contactado" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { quiereAMano: true });
    const v = await j(`/estudio/clientes/${c.id}/venta`, "POST", { accion: "pago" });
    return v.prospecto?.proyectoId;
  });
  exigir(!!proyecto, `hay una web pagada de prueba (${proyecto})`);
  await p.goto(`${B}/estudio/${proyecto}/web`);
  await p.locator("form:has(select[name=plan])").first().locator("select[name=plan]").selectOption("atencion");
  const activar = p.getByRole("button", { name: "Poner en vivo" });
  if (await activar.count()) { await activar.click(); await espera(p.locator("[role=status]:has-text('en vivo')")); }

  await p.goto(`${B}/estudio/configuracion`);
  // Casos es una parte de Empresa (sistema/257).
  await p.locator("nav[aria-label=Estudio] a:has-text('Empresa')").first().click();
  await p.locator("[data-seccion-estudio=empresa] [data-parte=casos]").click();
  await p.waitForURL(/estudio\/casos/);
  exigir(await espera(p.locator("[data-publicado]").first()) && await p.locator("[data-publicado]").count() >= 6, "se ven los casos que ya están en la web");
  exigir(await espera(p.locator(`[data-sin-caso="${proyecto}"]`)), "la web en vivo aparece como trabajo terminado sin caso");
  await p.screenshot({ path: join(capturas, "1-casos.png"), fullPage: true });
  await p.locator(`[data-sin-caso="${proyecto}"] [data-armar-caso]`).click();
  exigir(await espera(p.locator("[role=status]:has-text('Borrador armado')").first(), 90000) && await espera(p.locator("[data-form-caso]")), "armar su caso abre el borrador");
  exigir(/Estudio Caso/.test(await p.locator("input[name=nombre]").inputValue()) && (await p.locator("textarea[name=texto]").inputValue()).length > 80 && /Web/.test(await p.locator("input[name=servicios]").inputValue()), "con su nombre, lo que se hizo y un texto");
  exigir(/Borrador/.test(await p.locator("[data-estado-caso]").innerText()), "queda como borrador");
  await p.locator("[data-caso-listo]").click();
  exigir(await espera(p.locator("[role=alert]:has-text('autorizó')").first()), "sin el permiso del cliente no queda listo");
  await p.locator("[data-permiso]").check();
  await p.locator("textarea[name=texto]").fill("Un consultorio que necesitaba que lo encontraran en su barrio. Hicimos una web con sus servicios, sus horarios y cómo pedir turno desde el celular, con sus propias fotos y su forma de hablar.");
  await p.locator("[data-caso-listo]").click();
  exigir(await espera(p.locator("[role=status]:has-text('Listo para publicar')").first()) && /Listo para publicar/.test(await p.locator("[data-estado-caso]").innerText()), "con permiso y texto, queda listo para publicar");
  await p.locator("button:has-text('Copiar el código del caso')").click();
  const codigo = await p.evaluate(() => navigator.clipboard.readText());
  exigir(/slug: "estudio-caso-prueba"/.test(codigo) && /texto: "Un consultorio/.test(codigo) && /luz: \["#/.test(codigo), "«Copiar el código del caso» da el caso como va en la web");
  await p.screenshot({ path: join(capturas, "2-caso.png"), fullPage: true });
  await p.goto(`${B}/estudio/casos`);
  exigir(await espera(p.locator(`[data-borrador="${proyecto}"]:has-text('Listo para publicar')`)) && await p.locator(`[data-sin-caso="${proyecto}"]`).count() === 0, "en la lista pasa a «Listo para publicar»");
  const sinSesion = await (await nav.newContext()).newPage();
  const r = await sinSesion.goto(`${B}/estudio/casos`);
  exigir(!/Casos<\/h1>/.test(await sinSesion.content()) && (r?.url() ?? "").includes("/entrar"), "sin sesión no se ve");
  const cel = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, storageState: await ctx.storageState() });
  const m = await cel.newPage();
  await m.goto(`${B}/estudio/casos?caso=${proyecto}`);
  exigir(await espera(m.locator("[data-form-caso]")) && await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "en el celular el caso no se desborda");
  await m.screenshot({ path: join(capturas, "3-caso-celular.png"), fullPage: true });
} finally { await nav.close(); }
if (fallas.length) { console.error(`\n${fallas.length} falla(s):\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
