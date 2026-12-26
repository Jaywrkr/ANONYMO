// El contenido del cliente (sistema/228), con nube.sh recién levantado. Arma una web pagada de prueba, su estrategia y su
// banco de piezas; corrige una, se lo muestra al cliente, y el cliente lo ve dibujado con su letra, guarda una imagen
// de 1080 × 1350, copia el texto y marca una pieza como publicada (computadora y celular).
// Uso: node scripts/pruebas/e2e-banco-contenido.mjs [carpeta-capturas]
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-banco-contenido";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 30000) => loc.waitFor({ timeout: ms }).then(() => true, () => false);
// Un lienzo está dibujado de verdad si tiene más de un color (no es un rectángulo liso).
const dibujados = (pag) => pag.evaluate(() => [...document.querySelectorAll("[data-banco-contenido] ul canvas")].map((c) => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 4 * 97) s.add(`${d[i]},${d[i + 1]},${d[i + 2]}`); return s.size; }));

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 950 } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);

  const proyecto = await p.evaluate(async () => {
    const j = (u, m, b) => fetch(u, { method: m, headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json());
    const c = await j("/estudio/clientes/prueba", "POST", { nombre: "Clinica Contenido Prueba", rubro: "odontólogo", telefono: "099 555 0228" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { aprobar: true });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { estado: "contactado" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { quiereAMano: true });
    const v = await j(`/estudio/clientes/${c.id}/venta`, "POST", { accion: "pago" });
    return v.prospecto?.proyectoId;
  });
  exigir(!!proyecto, `hay una web pagada de prueba (${proyecto})`);

  // 1 · Sin estrategia no hay contenido: la pantalla manda a armarla.
  await p.goto(`${B}/estudio/${proyecto}/web`);
  const tarjeta = p.locator("[data-su-contenido]");
  exigir(await espera(tarjeta) && /ármala primero/.test(await tarjeta.innerText()) && await tarjeta.locator("[data-ir-contenido]").count() === 0, "en su web, «Su contenido» pide primero la estrategia");
  await p.goto(`${B}/estudio/${proyecto}/web/contenido`);
  exigir(await espera(p.locator("[data-falta-estrategia]")), "la pantalla de contenido manda a armar la estrategia");
  await p.locator("[data-falta-estrategia]").click();
  await p.waitForURL(/web\/estrategia/);
  await p.locator("[data-armar-estrategia]").click();
  exigir(await espera(p.locator("[role=status]:has-text('Estrategia armada')").first(), 120000), "se arma su estrategia");

  // 2 · Con estrategia, el banco se arma solo y queda para el estudio.
  await p.goto(`${B}/estudio/${proyecto}/web`);
  await p.locator("[data-su-contenido] [data-ir-contenido]").click();
  await p.waitForURL(/web\/contenido/);
  await p.locator("[data-armar-contenido]").click();
  exigir(await espera(p.locator("[role=status]:has-text('Banco armado')").first(), 180000), "armar el banco avisa que quedó listo");
  exigir(/Solo lo ven ustedes/.test(await p.locator("[data-estado-contenido]").innerText()), "y queda solo para ustedes");
  await espera(p.locator("[data-banco-contenido] canvas[data-lienzo=listo]").first());
  const n = await p.locator("[data-banco-contenido] [data-pieza]").count();
  exigir(n >= 16, `tiene ${n} piezas`);
  for (const f of ["frase", "titular", "lista", "pregunta", "invitacion"]) exigir(await p.locator(`[data-pieza][data-formato=${f}]`).count() > 0, `hay piezas de forma «${f}»`);
  const colores = await dibujados(p);
  exigir(colores.length === n && colores.every((x) => x > 3), "todas están dibujadas (ninguna en blanco)");
  await p.screenshot({ path: join(capturas, "1-estudio.png"), fullPage: true });
  const temas = await p.locator("[data-tema]").count();
  exigir(temas >= 6, `se filtra por tema (${temas} fichas)`);
  await p.locator("[data-tema]").nth(1).click();
  exigir(await p.locator("[data-banco-contenido] [data-pieza]").count() === 3, "un tema de su estrategia trae tres piezas");
  await p.locator("[data-tema=todas]").click();

  // 3 · Corregir una pieza y verla cambiar.
  await p.locator("[data-pieza][data-formato=lista]").first().click();
  exigir(await espera(p.locator("[data-pieza-abierta]")), "tocar una pieza la abre");
  await p.screenshot({ path: join(capturas, "2-estudio-pieza.png") });
  await p.locator("[data-corregir-pieza]").click();
  await p.waitForURL(/pieza=/);
  exigir(await espera(p.locator("[data-form-pieza]")) && await espera(p.locator("canvas[data-lienzo=listo]")), "se abre su formulario, con la pieza al lado");
  await p.locator("textarea[name=titular]").fill("Qué se siente, de verdad");
  await p.screenshot({ path: join(capturas, "3-estudio-corregir.png") });
  await p.locator("[data-guardar-pieza]").click();
  exigir(await espera(p.locator("[role=status]:has-text('Pieza guardada')").first()), "corregirla se guarda");
  exigir(await p.locator("[data-pieza][aria-label*='Qué se siente, de verdad']").count() === 1, "y el banco la muestra corregida");
  // Una lista con un solo punto no se guarda, y lo dice.
  await p.locator("[data-pieza][aria-label*='Qué se siente, de verdad']").click();
  await p.locator("[data-corregir-pieza]").click();
  await p.waitForURL(/pieza=/);
  await p.locator("textarea[name=lineas]").fill("Solo uno");
  await p.locator("[data-guardar-pieza]").click();
  exigir(await espera(p.locator("[role=alert]:has-text('al menos dos puntos')").first()), "una lista con un solo punto no se guarda y dice por qué");
  // Quitar una pieza.
  await p.goto(`${B}/estudio/${proyecto}/web/contenido`);
  await p.locator("[data-pieza][data-formato=pregunta]").last().click();
  await p.locator("[data-corregir-pieza]").click();
  await p.waitForURL(/pieza=/);
  await p.locator("[data-quitar-pieza]").click();
  exigir(await espera(p.locator(`[role=status]:has-text('Quedan ${n - 1}')`).first()), "quitar una pieza la saca del banco");

  // 4 · El cliente todavía no lo ve.
  await p.goto(`${B}/estudio/${proyecto}/web`);
  await p.locator("form:has(select[name=plan])").first().locator("select[name=plan]").selectOption("autonomo");
  const activar = p.getByRole("button", { name: "Poner en vivo" });
  if (await activar.count()) { await activar.click(); await espera(p.locator("[role=status]:has-text('en vivo')")); }
  const enlace = await p.locator("a[href*='/mi-web?t=']").first().getAttribute("href");
  exigir(!!enlace, "hay enlace a su panel");
  const U = new URL(enlace, B).href;
  const token = new URL(U).searchParams.get("t");
  const cli = await nav.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true, permissions: ["clipboard-read", "clipboard-write"] });
  const c = await cli.newPage();
  c.on("pageerror", (e) => fallas.push(`error en el panel: ${e.message}`));
  await c.goto(U);
  exigir(await espera(c.locator("[data-parte-panel=inicio]")) && await c.locator("[data-parte-panel=contenido]").count() === 0, "en su panel todavía no aparece «Contenido»");
  await c.goto(`${U}&ver=contenido`);
  exigir(await c.locator("[data-banco-contenido]").count() === 0, "ni entrando por la dirección");
  const sinPermiso = await c.evaluate(async ({ id, t }) => (await fetch(`/portal/${id}/mi-web/cambiar`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ t, accion: "publicada", pieza: "v1-01", si: true }) })).status, { id: proyecto, t: token });
  exigir(sinPermiso === 400, "ni puede marcar piezas mientras no lo ve");

  // 5 · Se le muestra, y lo ve con su letra.
  await p.goto(`${B}/estudio/${proyecto}/web/contenido`);
  await p.locator("[data-mostrar-contenido]").click();
  exigir(await espera(p.locator("[role=status]:has-text('ya lo ve en su panel')").first()) && /El cliente lo ve/.test(await p.locator("[data-estado-contenido]").innerText()), "mostrarlo avisa y cambia el estado");
  await c.goto(U);
  exigir(await espera(c.locator("[data-parte-panel=contenido]")), "ahora su panel tiene la parte «Contenido»");
  await c.locator("[data-parte-panel=contenido]").click();
  exigir(await espera(c.locator("[data-banco-contenido] canvas[data-lienzo=listo]").first()), "y ve su banco dibujado");
  exigir(await c.locator("[data-banco-contenido] [data-pieza]").count() === n - 1, "con las mismas piezas que dejó el estudio");
  exigir((await dibujados(c)).every((x) => x > 3), "todas dibujadas");
  const letra = await c.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replace(/"/g, "")));
  exigir(letra.some((f) => /Variable|Italiana|Gloock|Anton|Caslon/.test(f)), `con la letra de su web (${[...new Set(letra)].join(", ") || "ninguna"})`);
  exigir(/piezas listas para publicar/.test(await c.locator("[data-avance-contenido]").innerText()), "arriba dice cuántas tiene listas");
  exigir(await c.locator("[data-corregir-pieza], [data-form-pieza]").count() === 0, "el cliente no las corrige");
  await c.screenshot({ path: join(capturas, "4-panel.png"), fullPage: true });

  // 5b · Su material (sistema/230): sube una foto real y las portadas salen con ella.
  exigir(await c.locator("canvas[data-con-foto]").count() === 0 && await c.locator("[data-foto-contenido]").count() === 0, "al principio ninguna pieza lleva foto");
  await c.locator("[data-elegir-fotos]").setInputFiles(fileURLToPath(new URL("./imagen.png", import.meta.url)));
  exigir(await espera(c.locator("[role=status]:has-text('Foto subida')")), "subir una foto avisa que quedó");
  exigir(await c.locator("[data-foto-contenido]").count() === 1 && await c.locator("canvas[data-con-foto]").count() === 1, "queda en «Tus fotos» y una portada ya la lleva");
  await espera(c.locator("canvas[data-con-foto][data-lienzo=listo]"));
  await c.screenshot({ path: join(capturas, "4b-panel-con-foto.png"), fullPage: true });
  // 5c · Una lista es un carrusel: se desliza y se guarda lámina por lámina.
  const lista = c.locator("[data-pieza][data-formato=lista]").first();
  const laminas = Number((await lista.locator("[data-carrusel]").innerText()).trim());
  exigir(laminas >= 3, `las listas son carruseles (${laminas} imágenes)`);
  await lista.click();
  exigir(await espera(c.locator("[data-laminas]")) && await c.locator("[data-laminas] canvas").count() === laminas, "al abrirla se ven todas sus láminas");
  await espera(c.locator("[data-laminas] canvas[data-lienzo=listo]").last());
  await c.screenshot({ path: join(capturas, "4c-panel-carrusel.png") });
  const bajadas = [];
  c.on("download", (d) => bajadas.push(d.suggestedFilename()));
  await c.locator("[data-guardar-imagen]").click();
  exigir(await espera(c.locator(`[data-pieza-abierta] [role=status]:has-text('${laminas} imágenes descargadas')`)) && bajadas.length === laminas && bajadas.every((n, i) => n.endsWith(`-${i + 1}.png`)), `«Guardar ${laminas} imágenes» las baja numeradas en orden (${bajadas.length})`);
  c.removeAllListeners("download");
  await c.locator("[data-cerrar-pieza]").click();

  // 6 · Abre una: guarda la imagen a tamaño completo, copia el texto y la marca como publicada.
  const primera = c.locator("[data-pieza][data-formato=frase]").first();
  const idPieza = await primera.getAttribute("data-pieza");
  await primera.click();
  exigir(await espera(c.locator("[data-pieza-abierta]")) && (await c.locator("[data-texto-pieza]").innerText()).length > 10, "al abrirla ve la imagen y su texto");
  await c.screenshot({ path: join(capturas, "5-panel-pieza.png") });
  const [descarga] = await Promise.all([c.waitForEvent("download"), c.locator("[data-guardar-imagen]").click()]);
  const ruta = join(capturas, "pieza-descargada.png");
  await descarga.saveAs(ruta);
  const png = readFileSync(ruta);
  exigir(png.readUInt32BE(16) === 1080 && png.readUInt32BE(20) === 1350 && png.length > 15000, `«Guardar imagen» baja un PNG de ${png.readUInt32BE(16)} × ${png.readUInt32BE(20)} (${Math.round(png.length / 1024)} KB)`);
  exigir(/\.png$/.test(descarga.suggestedFilename()) && !/[^a-z0-9.-]/.test(descarga.suggestedFilename()), `con un nombre limpio (${descarga.suggestedFilename()})`);
  await c.locator("[data-copiar-texto]").click();
  exigir(await espera(c.locator("[data-pieza-abierta] [role=status]:has-text('Texto copiado')")) && (await c.evaluate(() => navigator.clipboard.readText())) === (await c.locator("[data-texto-pieza]").innerText()), "«Copiar texto» copia el texto que acompaña");
  await c.locator("[data-publicar]").click();
  exigir(await c.locator("[data-pieza-abierta]").waitFor({ state: "detached", timeout: 15000 }).then(() => true, () => false), "«Ya la publiqué» la guarda y la pieza se cierra sola");
  exigir(await espera(c.locator(`[data-pieza="${idPieza}"] [data-publicada]`)) && /Publicaste 1 de/.test(await c.locator("[data-avance-contenido]").innerText()), "queda marcada y la barra avanza");
  await c.reload();
  exigir(await espera(c.locator(`[data-pieza="${idPieza}"] [data-publicada]`)), "y sigue marcada al volver a entrar");
  await c.locator("[data-tema='·faltan']").click();
  exigir(await c.locator(`[data-pieza="${idPieza}"]`).count() === 0 && await c.locator("[data-pieza]").count() === n - 2, "«Por publicar» muestra solo las que faltan");
  await c.locator("[data-tema='·publicadas']").click();
  await c.locator(`[data-pieza="${idPieza}"]`).click();
  await c.locator("[data-despublicar]").click();
  exigir(await espera(c.locator("[data-pieza-abierta] [role=status]:has-text('quitamos la marca')")), "se le puede quitar la marca");
  await c.locator("[data-cerrar-pieza]").click();
  await c.locator(`[data-tema=todas]`).click();
  await c.locator(`[data-pieza="${idPieza}"]`).click();
  await c.locator("[data-publicar]").click();
  await c.locator("[data-pieza-abierta]").waitFor({ state: "detached", timeout: 15000 }).catch(() => undefined);
  await cli.close();

  // 7 · En el estudio se ve que ya publicó una, y volver a armar no la pierde.
  await p.goto(`${B}/estudio/${proyecto}/web/contenido`);
  exigir(/publicó 1/.test(await p.locator("[data-estado-contenido]").innerText()), "el estudio ve que el cliente ya publicó una");
  await p.locator("[data-rearmar-contenido]").click();
  exigir(await espera(p.locator("[role=status]:has-text('Banco armado')").first(), 180000), "se puede volver a armar");
  exigir(/versión 2/.test(await p.locator("[data-contenido-estudio]").innerText()) && /El cliente lo ve/.test(await p.locator("[data-estado-contenido]").innerText()) && /publicó 1/.test(await p.locator("[data-estado-contenido]").innerText()), "sube la versión, el cliente lo sigue viendo y lo publicado se conserva");

  // 8 · En el celular: sin desbordarse, la pieza ocupa la pantalla y los botones quedan abajo.
  const cel = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const m = await cel.newPage();
  m.on("pageerror", (e) => fallas.push(`error en el celular: ${e.message}`));
  await m.goto(`${U}&ver=contenido`);
  exigir(await espera(m.locator("[data-banco-contenido] canvas[data-lienzo=listo]").first()), "en el celular también se ve");
  exigir(await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "sin desbordarse a los lados");
  const barra = await m.locator("nav[aria-label*='celular'] a").evaluateAll((as) => as.map((a) => ({ ancho: a.getBoundingClientRect().width, corta: a.scrollWidth <= a.clientWidth + 1 })));
  exigir(barra.length >= 4 && barra.every((x) => x.corta), `la barra de abajo trae sus ${barra.length} partes sin cortarse`);
  await m.screenshot({ path: join(capturas, "6-celular.png") });
  await m.locator("[data-pieza]").nth(2).tap();
  exigir(await espera(m.locator("[data-pieza-abierta]")), "tocar una pieza la abre");
  const caja = await m.locator("[data-publicar], [data-despublicar]").first().boundingBox();
  exigir(!!caja && caja.y + caja.height <= 844 && caja.height >= 44, "«Ya la publiqué» queda a la vista, abajo, y se puede tocar");
  await m.screenshot({ path: join(capturas, "7-celular-pieza.png") });
  await cel.close();

  // 9 · Ocultarlo lo saca de su panel.
  await p.locator("[data-ocultar-contenido]").click();
  exigir(await espera(p.locator("[role=status]:has-text('ya no lo ve')").first()), "se puede dejar de mostrar");
  const otra = await (await nav.newContext()).newPage();
  await otra.goto(U);
  exigir(await espera(otra.locator("[data-parte-panel=inicio]")) && await otra.locator("[data-parte-panel=contenido]").count() === 0, "y desaparece de su panel");
} finally { await nav.close(); }
if (fallas.length) { console.error(`\n${fallas.length} falla(s):\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
