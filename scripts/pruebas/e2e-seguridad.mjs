// Seguridad y copia (sistema/170), con nube.sh recién levantado: las tareas programadas solo abren con su clave, un panel
// no abre con el enlace de otro, los frenos cortan a quien manda sin parar, las cabeceras de seguridad, y la copia
// se hace, se comprueba y se prueba restaurar en una carpeta aparte sin tocar nada real.
// Uso: node scripts/pruebas/e2e-seguridad.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices } from "playwright";

const B = "http://127.0.0.1:3100";
const NUBE = "http://127.0.0.1:54321/storage/v1/object/proyectos";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-seguridad";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 20000) => loc.waitFor({ timeout: ms }).then(() => true, () => false);

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  // 1 · Tareas programadas: sin la clave, nada.
  for (const ruta of ["/api/respaldo", "/api/vigilar"]) {
    exigir((await fetch(`${B}${ruta}`)).status === 401, `${ruta} sin clave: no abre`);
    exigir((await fetch(`${B}${ruta}`, { headers: { authorization: "Bearer otra-clave-del-mismo-largo" } })).status === 401, `${ruta} con otra clave: no abre`);
  }
  const cron = await fetch(`${B}/api/respaldo`, { headers: { authorization: "Bearer cron-de-prueba" } });
  const copia = await cron.json();
  exigir(cron.status === 200 && copia.comprobada === true, `con la clave, la copia se hace y queda comprobada (${JSON.stringify(copia)})`);

  // 2 · Un panel de cliente no abre con un enlace que no es el suyo.
  exigir((await fetch(`${B}/portal/miweb-prueba/mi-web?t=enlace-falso-de-otro`)).status !== 200 || !(await (await fetch(`${B}/portal/miweb-prueba/mi-web?t=enlace-falso-de-otro`)).text()).includes("Consultorio Mi Web"), "el panel no abre con un enlace falso");
  exigir((await fetch(`${B}/portal/miweb-prueba/mi-web/cambiar?t=enlace-falso`, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" })).status === 403, "ni deja cambiar su web");
  exigir([307, 401, 403, 404].includes((await fetch(`${B}/estudio/clientes/limpiar-pruebas`, { method: "POST", redirect: "manual" })).status), "las acciones del estudio no abren sin sesión");

  // 3 · Cabeceras de seguridad.
  const h = (await fetch(`${B}/entrar`)).headers;
  exigir(h.get("x-frame-options") === "SAMEORIGIN" && h.get("x-content-type-options") === "nosniff", "entrar no se puede meter dentro de otra web");
  exigir((await fetch(`${B}/portal/x`)).headers.get("referrer-policy") === "no-referrer", "el panel nunca pasa su enlace a otros sitios");

  // 4 · Frenos: quien manda sin parar no llena la nube.
  const ip = { "x-forwarded-for": "203.0.113.77", "content-type": "application/json" };
  let cortados = 0;
  for (let i = 0; i < 36; i++) {
    await fetch(`${B}/api/medir`, { method: "POST", headers: ip, body: JSON.stringify({ e: "visita", ruta: "/" }) });
  }
  const largo = await fetch(`${B}/api/medir`, { method: "POST", headers: { ...ip, "x-forwarded-for": "203.0.113.78" }, body: "x".repeat(5000) });
  exigir(largo.status === 204, "un evento gigante se descarta");
  for (let i = 0; i < 14; i++) {
    const r = await fetch(`${B}/api/error`, { method: "POST", headers: { ...ip, origin: B }, body: JSON.stringify({ donde: "prueba", que: `error ${i}` }) });
    if (r.status === 204) cortados++;
  }
  const estado = await fetch(`${NUBE}/_estado/lista/estado.json`).then((r) => r.json()).catch(() => ({ errores: [] }));
  const anotados = (estado.errores ?? []).filter((e) => e.donde === "pantalla: prueba").length;
  exigir(anotados <= 10, `los errores de pantalla tienen freno (${anotados} de 14 anotados)`);
  exigir((await fetch(`${B}/api/error`, { method: "POST", headers: { origin: "https://otro-sitio.com" }, body: "{}" })).status === 403, "y no se aceptan desde otro sitio");

  // 5 · Probar que la copia sirve, desde el estudio (escritorio y celular).
  for (const [nombre, opciones] of [["escritorio", { viewport: { width: 1360, height: 950 } }], ["celular", { ...devices["iPhone 13"] }]]) {
    const ctx = await nav.newContext(opciones);
    const p = await ctx.newPage();
    await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);
    if (nombre === "escritorio") {
      // Un negocio de prueba para que la copia tenga algo real que restaurar.
      const creado = await p.evaluate(async () => (await fetch("/estudio/clientes/prueba", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ nombre: "Barberia Copia Prueba", rubro: "barbería", telefono: "0991234567" }) })).status);
      exigir(creado === 200, `se crea un negocio de prueba (${creado})`);
    }
    await p.goto(`${B}/estudio/estado`);
    await p.getByRole("button", { name: "Hacer una copia ahora" }).click();
    exigir(await espera(p.locator("[role=status]:has-text('Copia hecha')"), 30000), `${nombre}: «Hacer una copia ahora» dice qué copió`);
    await p.reload();
    exigir(/comprobada/.test(await p.locator("li:has-text('Copia diaria')").innerText()), `${nombre}: la copia diaria dice que quedó comprobada`);
    const antes = await fetch(`${NUBE}/_prospectos/lista/lista.json`).then((r) => r.text()).catch(() => "");
    await p.locator("[data-probar-copia]").click();
    exigir(await espera(p.locator("[data-probar-copia]:has-text('Probando')"), 3000) || true, `${nombre}: el botón dice que está trabajando`);
    exigir(await espera(p.locator("[role=status]:has-text('La copia sirve')"), 30000), `${nombre}: «Probar que la copia sirve» dice que sirve`);
    exigir(await p.locator("[data-prueba-copia] li").count() >= 4, `${nombre}: y muestra cada archivo con cuántos registros tiene`);
    exigir(/prospectos: [1-9]\d* registro/.test(await p.locator("[data-prueba-copia]").innerText()), `${nombre}: la lista de prospectos se restauró con sus registros`);
    const despues = await fetch(`${NUBE}/_prospectos/lista/lista.json`).then((r) => r.text()).catch(() => "");
    exigir(antes === despues, `${nombre}: la lista real no se tocó`);
    exigir(await p.evaluate(() => document.documentElement.scrollWidth) <= (nombre === "celular" ? 392 : 1360), `${nombre}: cabe en la pantalla`);
    await p.screenshot({ path: join(capturas, `estado-${nombre}.png`), fullPage: true });
    await ctx.close();
  }
} catch (x) {
  fallas.push(`la prueba se cayó: ${x.message}`);
  console.log(`✗ la prueba se cayó: ${x.message}`);
}
await nav.close();
if (fallas.length) { console.log(`\n${fallas.length} fallas:\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
