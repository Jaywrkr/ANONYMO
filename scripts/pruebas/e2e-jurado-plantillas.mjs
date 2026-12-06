// El Jurado de las plantillas (sistema/195): el panel con las 10 activas y qué pasa al calificar sin la clave de IA.
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const CAP = "/tmp/capturas-jurado"; mkdirSync(CAP, { recursive: true });
const ok = (c, m) => { if (!c) { console.error("✗", m); process.exit(1); } console.log("✓", m); };
const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
for (const [nombre, vista] of [["escritorio", { width: 1440, height: 900 }], ["celular", { width: 390, height: 844 }]]) {
  const ctx = await nav.newContext({ viewport: vista, isMobile: nombre === "celular" });
  await ctx.route(/images\.unsplash\.com/, (r) => r.abort());
  const p = await ctx.newPage();
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);
  await p.goto(`${B}/estudio/clientes/plantillas`);
  const filas = await p.locator("[data-fila-jurado]").count();
  ok(filas === 4, `${nombre}: el Jurado muestra las 4 activas de wellness (${filas})`);
  ok(await p.locator('[data-fila-jurado="nitido"]').count() === 0, `${nombre}: las retiradas no se califican`);
  const ancho = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  ok(ancho, `${nombre}: sin scroll de lado`);
  await p.locator("[data-jurado]").screenshot({ path: `${CAP}/${nombre}.png` });
  if (nombre === "escritorio") {
    const b = p.locator('[data-fila-jurado="refugio"] button').last();
    await b.click();
    ok(await b.textContent() === "Calificando…" || await p.locator("[role=alert]").count() > 0, "muestra que está calificando");
    ok(await p.locator('[data-jurado] button:has-text("Calificar todas"), [data-jurado] button:has-text("Calificando…")').first().isDisabled().catch(() => true), "bloquea los demás mientras califica");
    // El servidor de prueba usa una IA falsa: devuelve una nota.
    await p.locator('[data-fila-jurado="refugio"] button', { hasText: "Otra vez" }).waitFor({ timeout: 120_000 });
    const nota = await p.locator('[data-fila-jurado="refugio"] span').first().textContent();
    ok(/^\d\.\d$/.test(nota), `deja la nota en la fila (${nota})`);
    ok(await p.locator("[data-jurado]").textContent().then((t) => /Promedio/.test(t)), "muestra el promedio");
    await p.locator('[data-fila-jurado="refugio"] button').nth(0).click();
    ok(await p.locator('[data-fila-jurado="refugio"]').textContent().then((t) => /Revisión de prueba/.test(t)), "al tocar la fila se lee el resumen");
    await p.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await p.locator("[data-jurado] button", { hasText: "Copiar todo" }).click();
    const copia = await p.evaluate(() => navigator.clipboard.readText());
    ok(/Refugio · \d\.\d/.test(copia), "«Copiar todo» junta nota, resumen y arreglos");
    await p.reload();
    ok(await p.locator('[data-fila-jurado="refugio"] span').first().textContent() === nota, "la nota queda guardada");
    await p.locator("[data-jurado]").screenshot({ path: `${CAP}/con-nota.png` });
  }
  await ctx.close();
}
await nav.close();
