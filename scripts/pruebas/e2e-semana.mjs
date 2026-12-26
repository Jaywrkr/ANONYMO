// La semana (sistema/235 y 236), con nube.sh recién levantado. Jay anota tareas para él y para Luna, vende una sesión de fotos
// que al aceptarse llena la semana de Luna, tacha desde Inicio y desde Semana, y Luna ve lo suyo al entrar.
// Uso: node scripts/pruebas/e2e-semana.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-semana";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 30000) => loc.first().waitFor({ timeout: ms }).then(() => true, () => false);
async function entrar(nav, quien, vista) {
  const ctx = await nav.newContext(vista);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error (${quien}): ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check(`input[name="quien"][value="${quien}"]`, { force: true }); await p.fill('input[name="clave"]', `prueba-clave-${quien}`); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);
  return p;
}

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const p = await entrar(nav, "jay", { viewport: { width: 1440, height: 950 } });

  // 1 · Inicio trae «Tu día» y se anota ahí mismo.
  exigir(await espera(p.locator("[data-tu-semana]")) && /Hoy no hay nada/.test(await p.locator("[data-tu-semana]").innerText()), "Inicio trae «Tu día», vacío al empezar");
  await p.locator("[data-tu-semana] [data-nueva-tarea] input[name=texto]").fill("Llamar a la imprenta");
  await p.keyboard.press("Enter");
  exigir(await espera(p.locator("[data-tu-semana] [data-cosa]:has-text('Llamar a la imprenta')")), "una tarea se anota con Enter y aparece en hoy");
  exigir(await p.locator("[data-tu-semana] [data-nueva-tarea] input[name=texto]").inputValue() === "", "y el campo queda listo para la siguiente");

  // 2 · En Semana: una para Luna, con otro día.
  await p.locator("a[href='/estudio/semana']").first().click();
  await p.waitForURL(/estudio\/semana/);
  exigir(await espera(p.locator("[data-semana-estudio]")) && /1 para hoy/.test(await p.locator("[data-resumen-semana]").innerText()), "el menú lleva a Semana, que cuenta lo de hoy");
  await p.locator("[data-nueva-tarea] input[name=texto]").fill("Comprar el fondo blanco");
  await p.locator("[data-nueva-tarea] input[name=quien][value=luna]").check({ force: true });
  await p.locator("[data-anotar-tarea]").click();
  await espera(p.locator("[role=status]:has-text('Tarea anotada')"));
  exigir(await p.locator("[data-cosa]:has-text('Comprar el fondo blanco')").count() === 0, "la de Luna no sale en la lista de Jay");
  await p.locator("[data-de=luna]").click();
  exigir(await espera(p.locator("[data-cosa]:has-text('Comprar el fondo blanco')")), "sale en la de Luna");

  // 3 · Una venta aceptada llena la semana de quien hace cada paso.
  await p.goto(`${B}/estudio/ventas/nueva?cliente=${encodeURIComponent("Casa Lirio Semana")}`);
  await p.locator("[data-servicio=fotos] input[type=checkbox]").check();
  await p.getByRole("button", { name: /Armar la propuesta/ }).click();
  await p.waitForURL(/estudio\/ventas\/casa-lirio-semana/);
  const venta = p.url().split("?")[0];
  await p.locator("[data-aceptar-venta]").click();
  await espera(p.locator("[data-pasos-venta]"));
  await p.goto(`${B}/estudio/semana?de=todos`);
  const pasos = await p.locator("[data-cosa][data-origen=paso]").count();
  exigir(pasos === 6, `los seis pasos de la sesión entran a la semana (${pasos})`);
  exigir(await p.locator("[data-grupo] [data-cosa][data-origen=paso] [data-cuando]").first().innerText() !== "sin fecha" && await p.locator("[data-grupo=sin-fecha] [data-origen=paso]").count() === 0, "cada uno con su día (los pasos caen en días hábiles)");
  await p.screenshot({ path: join(capturas, "1-semana-los-dos.png"), fullPage: true });

  // 4 · Tachar un paso desde la semana lo marca en la venta.
  const paso = p.locator("[data-grupo] [data-cosa][data-origen=paso]").first();
  const texto = (await paso.locator("span.block").first().innerText()).trim();
  await paso.locator("[data-tachar]").click();
  exigir(await espera(p.locator("[data-hechas-hoy]")) && /Hecho hoy\s*1/.test(await p.locator("[data-hechas-hoy] summary").innerText()), "tachar lo pasa a «Hecho hoy»");
  await p.goto(venta);
  await espera(p.locator("[data-pasos-venta]"));
  exigir(await p.locator("[data-paso][data-hecho=si]").filter({ hasText: texto }).count() === 1, `y queda hecho en su venta («${texto}»)`);

  // 4b · Lo que el estudio pone solo (sistema/236): cobrar el anticipo sale sin anotarlo y se va al cobrar.
  await p.goto(`${B}/estudio/semana?de=luna`);
  const cobro = p.locator("[data-cosa][data-origen=cobro]").filter({ hasText: "Cobrar el anticipo" });
  exigir(await cobro.count() === 1 && /USD 86,25/.test(await cobro.innerText()) && await cobro.locator("[data-tachar]").count() === 0, "cobrar el anticipo aparece solo, con su monto y sin casilla");
  await cobro.locator("[data-ir-cosa]").click();
  await p.waitForURL(/estudio\/ventas\/casa-lirio-semana/);
  await p.locator("[data-anotar-cobro]").click();
  await espera(p.locator("[role=status]:has-text('Pago anotado')"));
  await p.goto(`${B}/estudio/semana?de=luna`);
  exigir(await p.locator("[data-cosa][data-origen=cobro]").filter({ hasText: "Cobrar el anticipo" }).count() === 0, "y desaparece cuando el pago queda anotado");

  // 5 · Luna entra y ve lo suyo en Inicio; lo tacha desde el celular.
  const l = await entrar(nav, "luna", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  exigir(await espera(l.locator("[data-tu-semana] [data-cosa]:has-text('Comprar el fondo blanco')")), "Luna ve en Inicio lo que Jay le anotó");
  exigir(await l.locator("[data-tu-semana] [data-cosa]:has-text('Llamar a la imprenta')").count() === 0, "y no lo de Jay");
  exigir(await l.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "Inicio no se desborda en el celular");
  await l.screenshot({ path: join(capturas, "2-inicio-luna-celular.png") });
  await l.locator("[data-tu-semana] [data-cosa]:has-text('Comprar el fondo blanco') [data-tachar]").tap();
  exigir(await espera(l.locator("[data-tu-semana] [data-hechas-hoy]")), "lo tacha con un toque");
  await l.goto(`${B}/estudio/semana`);
  await l.waitForLoadState("networkidle").catch(() => undefined);
  exigir(await l.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1) && (await l.locator("[data-de=luna]").getAttribute("aria-current")) === "page", "Semana abre en lo de Luna y no se desborda");
  await l.screenshot({ path: join(capturas, "3-semana-luna-celular.png"), fullPage: true });

  // 6 · Quitar una tarea propia, y sin sesión no se ve.
  await p.goto(`${B}/estudio/semana?de=jay`);
  await p.locator("[data-cosa]:has-text('Llamar a la imprenta') button[value=quitar]").click();
  exigir(await espera(p.locator("[role=status]:has-text('Tarea quitada')")) && await p.locator("[data-cosa]:has-text('Llamar a la imprenta')").count() === 0, "una tarea propia se quita");
  const fuera = await (await nav.newContext()).newPage();
  exigir(((await fuera.goto(`${B}/estudio/semana`))?.url() ?? "").includes("/entrar"), "sin sesión, Semana manda a entrar");
} finally { await nav.close(); }
if (fallas.length) { console.error(`\n${fallas.length} falla(s):\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
