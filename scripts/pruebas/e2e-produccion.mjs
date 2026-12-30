// La producción de fotos y video (sistema/237), con nube.sh recién levantado. Luna vende una sesión, el cliente la
// acepta, pone fecha y lugar en la hoja (los pasos se mueven), marca tomas desde el celular y pega el enlace de entrega,
// que el cliente ve en su propuesta.
// Uso: node scripts/pruebas/e2e-produccion.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-produccion";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 30000) => loc.first().waitFor({ timeout: ms }).then(() => true, () => false);
const en = (n) => { const d = new Date(Date.now() + n * 86400000); return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Guayaquil" }).format(d); };

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 950 } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="luna"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-luna"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);

  // 1 · Producción empieza vacía y lleva a vender una sesión.
  // Producción es una parte de Proyectos (sistema/257).
  await p.locator("nav[aria-label=Estudio] a:has-text('Proyectos')").first().click();
  await p.locator("[data-seccion-estudio=proyectos] [data-parte=produccion]").click();
  await p.waitForURL(/estudio\/produccion$/);
  exigir(await espera(p.locator("[data-produccion-estudio]")) && /No hay nada por producir/.test(await p.locator("[data-produccion-estudio]").innerText()), "el menú lleva a Producción, vacía al empezar");

  // 2 · Se venden fotos y video; el cliente acepta.
  await p.goto(`${B}/estudio/ventas/nueva?cliente=${encodeURIComponent("Spa Azul Prueba")}`);
  await p.locator("[data-servicio=fotos] input[type=checkbox]").check();
  await p.locator("[data-servicio=video] input[type=checkbox]").check();
  await p.getByRole("button", { name: /Armar la propuesta/ }).click();
  await p.waitForURL(/estudio\/ventas\/spa-azul-prueba/);
  const venta = p.url().split("?")[0];
  const enlace = (await p.locator("[data-mensaje-venta]").innerText()).match(/https?:\/\/\S+\/v\/\S+/)?.[0].replace(/^https?:\/\/[^/]+/, B);
  exigir(await p.locator("[data-ir-hoja]").count() === 0, "sin aceptar todavía no hay hoja de producción");
  const cliente = await (await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1" })).newPage();
  await cliente.goto(enlace);
  await cliente.locator("[data-aceptar-propuesta]").tap();
  await espera(cliente.locator("[data-propuesta-aceptada]"));
  await p.reload();
  exigir(await p.locator("[data-ir-hoja]").count() === 2 && /Sin fecha todavía/.test(await p.locator("[data-ir-hoja=fotos]").innerText()), "al aceptar, la venta trae una hoja por servicio que se produce");

  // 3 · La agenda las pone en «falta ponerles fecha».
  await p.goto(`${B}/estudio/produccion`);
  exigir(await p.locator("[data-grupo-produccion=sin-fecha] [data-fila-produccion]").count() === 2, "Producción las muestra sin fecha, primero");
  await p.locator("[data-fila-produccion=fotos]").click();
  await p.waitForURL(/produccion\/spa-azul-prueba[^/]*\/fotos/);
  exigir(await espera(p.locator("[data-hoja-produccion=fotos]")) && /Falta la fecha/.test(await p.locator("[data-estado-hoja]").innerText()), "la hoja dice qué falta");

  // 4 · Fecha, hora y lugar: se guardan y mueven los pasos.
  const dia = en(10);
  await p.locator("[data-datos-produccion] input[name=fecha]").fill(dia);
  await p.locator("[data-datos-produccion] input[name=hora]").fill("10:00");
  await p.locator("[data-datos-produccion] input[name=lugar]").fill("Av. Solano 3-20");
  await p.locator("[data-datos-produccion] input[name=contacto]").fill("Ana, 099 111 2233");
  await p.locator("[data-datos-produccion] button").click();
  exigir(await espera(p.locator("[role=status]:has-text('Guardado')")) && await p.locator("[data-datos-produccion] input[name=lugar]").inputValue() === "Av. Solano 3-20", "fecha, hora y lugar se guardan");
  exigir(/cosas del cliente/.test(await p.locator("[data-estado-hoja]").innerText()), "ya solo falta lo del cliente");
  await p.screenshot({ path: join(capturas, "1-hoja.png"), fullPage: true });
  await p.goto(venta);
  await espera(p.locator("[data-pasos-venta]"));
  exigir(/10:00.*Av\. Solano/.test(await p.locator("[data-ir-hoja=fotos]").innerText()), "la venta muestra el día y el lugar de la sesión");
  const sesion = await p.locator("[data-paso='fotos-4'] input[type=date]").inputValue();
  exigir(sesion === dia, `el paso «La sesión» se movió a ese día (${sesion})`);
  exigir(await p.locator("[data-paso='fotos-5'] input[type=date]").inputValue() > dia, "y la edición quedó después");

  // 5 · En el celular, el día de la sesión: marcar tomas, agregar una, y aguanta recargar.
  const cel = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, storageState: await ctx.storageState() });
  const m = await cel.newPage();
  m.on("pageerror", (e) => fallas.push(`error en el celular: ${e.message}`));
  await m.goto(venta.replace("/estudio/ventas/", "/estudio/produccion/") + "/fotos");
  await espera(m.locator("[data-lista-produccion=tomas]"));
  exigir(await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "la hoja no se desborda en el celular");
  const tomas = m.locator("[data-lista-produccion=tomas]");
  const total = await tomas.locator("[data-item]").count();
  await tomas.locator("[data-item] button[aria-pressed]").nth(0).tap();
  await tomas.locator("[data-item] button[aria-pressed]").nth(1).tap();
  exigir(await espera(tomas.locator(`[data-cuenta]:has-text("2 de ${total}")`)), "dos toques marcan dos tomas al instante");
  await tomas.locator("form input").fill("La vitrina nueva");
  await tomas.locator("form button").tap();
  exigir(await espera(tomas.locator("[data-item]:has-text('La vitrina nueva')")) && await tomas.locator("[data-item]").count() === total + 1, "se agrega una toma");
  await m.waitForTimeout(1500);
  await m.reload();
  await espera(m.locator("[data-lista-produccion=tomas]"));
  exigir(await m.locator("[data-lista-produccion=tomas] [data-item][data-listo=si]").count() === 2 && await m.locator("[data-lista-produccion=tomas] [data-item]:has-text('La vitrina nueva')").count() === 1, "y todo sigue ahí al recargar");
  await m.screenshot({ path: join(capturas, "2-hoja-celular.png"), fullPage: true });

  // 6 · El cliente ve su día y lo que debe tener listo; luego, sus archivos.
  await cliente.reload();
  exigir(await espera(cliente.locator("[data-linea=fotos] [data-dia-produccion]")) && /10:00 · Av\. Solano/.test(await cliente.locator("[data-linea=fotos] [data-dia-produccion]").innerText()), "el cliente ve el día, la hora y el lugar en su propuesta");
  exigir(/local limpio/.test(await cliente.locator("[data-linea=fotos] [data-ten-listo]").innerText()) && await cliente.locator("[data-linea=video] [data-dia-produccion]").count() === 0, "y lo que debe tener listo; el video, sin fecha, no dice nada");
  exigir(!/Baterías|Ana, 099/.test(await cliente.locator("body").innerText()), "sin el equipo ni el contacto interno");
  await p.goto(venta.replace("/estudio/ventas/", "/estudio/produccion/") + "/fotos");
  await p.locator("[data-entrega-produccion] input[name=entrega]").fill("drive.google.com/sin-https");
  await p.locator("[data-entrega-produccion] input[name=entrega]").evaluate((e) => e.removeAttribute("type"));
  await p.locator("[data-entrega-produccion] button").click();
  exigir(await espera(p.locator("[role=alert]:has-text('https://')")), "un enlace sin https no se guarda y dice por qué");
  await p.locator("[data-entrega-produccion] input[name=entrega]").fill("https://drive.google.com/drive/folders/prueba");
  await p.locator("[data-entrega-produccion] button").click();
  await espera(p.locator("[role=status]:has-text('Guardado')"));
  await cliente.reload();
  exigir((await cliente.locator("[data-linea=fotos] [data-tus-archivos] a").getAttribute("href")) === "https://drive.google.com/drive/folders/prueba", "con el enlace puesto, el cliente tiene sus archivos");
  await cliente.screenshot({ path: join(capturas, "3-cliente.png"), fullPage: true });

  // 7 · La agenda ya la tiene con fecha.
  await p.goto(`${B}/estudio/produccion`);
  exigir(await p.locator("[data-grupo-produccion=vienen] [data-fila-produccion=fotos]").count() === 1 && await p.locator("[data-grupo-produccion=sin-fecha] [data-fila-produccion=video]").count() === 1, "la agenda separa lo que viene de lo que no tiene fecha");
  await p.screenshot({ path: join(capturas, "4-agenda.png"), fullPage: true });
  const fuera = await (await nav.newContext()).newPage();
  exigir(((await fuera.goto(`${B}/estudio/produccion`))?.url() ?? "").includes("/entrar"), "sin sesión, Producción manda a entrar");
} finally { await nav.close(); }
if (fallas.length) { console.error(`\n${fallas.length} falla(s):\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
