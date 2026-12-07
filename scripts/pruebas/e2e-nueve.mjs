// Las nueve plantillas wellness con el editor (sistema/215), con nube.sh recién levantado. Por cada una: la elige, cambia
// el color, el titular, agrega un servicio, esconde y ordena secciones, pone a su persona con foto, sube una foto a la
// galería (y casos de antes y después donde se editan), publica y revisa su web en escritorio y en celular, sin errores.
// Uso: node scripts/pruebas/e2e-nueve.mjs [carpeta-capturas] [plantilla…]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-nueve";
const TODAS = ["sonrisa", "esmalte", "refugio", "ocaso", "rocio", "bruma", "piedra", "pausa", "arcilla"];
const elegidas = process.argv.slice(3).length ? process.argv.slice(3) : TODAS;
const CON_CASOS = new Set(["sonrisa", "esmalte"]);
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 20000) => loc.waitFor({ timeout: ms }).then(() => true, () => false);
const aLista = async (q) => { const v = q.locator("[data-volver-secciones]"); if (await v.count()) await v.click(); };
const sinFotos = (pg) => pg.route(/unsplash\.com/, (r) => r.fulfill({ status: 200, contentType: "image/svg+xml", body: "<svg xmlns='http://www.w3.org/2000/svg' width='800' height='1000'><rect width='100%' height='100%' fill='#9a8'/></svg>" }));
const CEL = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1" };

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 950 } });
  const p = await ctx.newPage();
  await sinFotos(ctx);
  p.on("pageerror", (e) => fallas.push(`error en el editor: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);

  const proyecto = await p.evaluate(async () => {
    const j = (u, m, b) => fetch(u, { method: m, headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json());
    const c = await j("/estudio/clientes/prueba", "POST", { nombre: "Centro Nueve Prueba", rubro: "psicóloga", telefono: "099 555 0009" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { aprobar: true });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { estado: "contactado" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { quiereAMano: true });
    const v = await j(`/estudio/clientes/${c.id}/venta`, "POST", { accion: "pago" });
    return v.prospecto?.proyectoId;
  });
  exigir(!!proyecto, `hay una web pagada para editar (${proyecto})`);
  await p.goto(`${B}/estudio/${proyecto}/web/editar`);
  const vista = p.frameLocator("iframe[title='Su web en vivo']");
  await espera(vista.locator("[data-sec=portada]"));

  for (const [n, pl] of elegidas.entries()) {
    console.log(`\n— ${pl}`);
    // Plantilla y color.
    await aLista(p);
    await p.click("button:has-text('Toda la web')");
    await p.selectOption("select[aria-label=Plantilla]", pl);
    exigir(await espera(vista.locator(`[data-plantilla=${pl}]`)), `${pl}: elegirla la pone en su web`);
    const colores = () => vista.locator("body").evaluate(() => [...new Set([...document.querySelectorAll("body *")].slice(0, 400).flatMap((e) => { const s = getComputedStyle(e); return [s.backgroundColor, s.color, s.backgroundImage.slice(0, 120)]; }))].sort().join("|"));
    const antes = await colores();
    await p.locator("input[aria-label='Color de su marca']").fill(n % 2 ? "#2f6fd0" : "#b0447a");
    await p.waitForTimeout(700);
    exigir(antes !== await colores(), `${pl}: el color de su marca cambia su web`);
    // Color de acento (sistema/216): uno llamativo se ve en su web (relleno, letra, borde o dibujo).
    await p.click("button[aria-label='Acento verde neón']");
    const verNeon = () => vista.locator("body").evaluate(() => [...document.querySelectorAll("body *")].some((e) => { const s = getComputedStyle(e); return [s.backgroundColor, s.color, s.backgroundImage, s.boxShadow, s.fill, s.stroke, s.borderTopColor].some((v) => v.includes("92, 242, 107")); }));
    exigir(await p.waitForFunction(() => true).then(() => new Promise((r) => setTimeout(r, 700))).then(verNeon), `${pl}: el acento llamativo se ve en su web`);

    // Titular.
    await aLista(p);
    await p.locator("[data-seccion=portada] button").first().click();
    const tit = `Titular de ${pl} en prueba`;
    await p.getByLabel("Titular", { exact: true }).fill(tit);
    // En unas va en el h1; en otras (Refugio, Ocaso) el h1 es su nombre y el titular va debajo: basta con que salga en la portada.
    const verTit = async (loc) => (await loc.locator("[data-sec=portada]").first().innerText()).replace(/\s+/g, " ").toLowerCase().includes(tit.toLowerCase());
    await p.waitForTimeout(600);
    exigir(await verTit(vista.locator("body")), `${pl}: el titular nuevo se ve en su portada`);

    // Servicio nuevo.
    await aLista(p);
    const serv = p.locator("[data-seccion=servicios]").first();
    exigir(await serv.count() === 1, `${pl}: tiene la sección de servicios en el editor`);
    const nombreServ = `Sesión ${pl} nueva`;
    if (await serv.count()) {
      await serv.locator("button").first().click();
      // Al llegar al máximo de servicios ya no se agrega: se cambia el último (pasa al probar varias seguidas).
      if (await p.locator("[data-agregar-servicio]").count()) await p.click("[data-agregar-servicio]");
      await p.locator("input[aria-label^='Servicio']").last().fill(nombreServ);
      exigir(await espera(vista.locator(`text=${nombreServ}`).first(), 8000), `${pl}: el servicio nuevo sale en su web`);
    }

    // Ordenar y esconder.
    await aLista(p);
    const orden = () => vista.locator("[data-sec]").evaluateAll((xs) => xs.map((x) => x.getAttribute("data-sec")));
    const o1 = await orden();
    const subir = p.locator("[data-seccion=ubicacion] button[aria-label^='Subir']");
    if (await subir.count() && !(await subir.isDisabled())) {
      await subir.click(); await p.waitForTimeout(500);
      exigir((await orden()).indexOf("ubicacion") === o1.indexOf("ubicacion") - 1, `${pl}: subir «Ubicación» la sube en su web`);
    } else exigir(false, `${pl}: «Ubicación» se puede subir`);
    if (await p.locator("[data-ocultar=preguntas]").count()) {
      await p.click("[data-ocultar=preguntas]");
      exigir(await vista.locator("[data-sec=preguntas][data-oculta]").waitFor({ state: "attached", timeout: 8000 }).then(() => true, () => false), `${pl}: esconder «Preguntas» la saca de su web`);
    } else exigir(false, `${pl}: tiene «Preguntas» para esconder`);

    // Su persona con foto.
    await aLista(p);
    const equipo = p.locator("[data-secciones] li[data-seccion=equipo]").first();
    if (await equipo.count()) {
      await equipo.locator("button").first().click();
      const persona = `Ana ${pl}`;
      await p.locator("[data-panel-bloque] input[aria-label='Nombre · persona 1']").fill(persona);
      await p.locator("[data-panel-bloque] input[type=file]").first().setInputFiles("scripts/pruebas/imagen.png");
      await espera(p.locator("[data-panel-bloque] [data-subir-foto-bloque] img"));
      exigir(await espera(vista.locator(`img[alt='${persona}']`).first(), 10000), `${pl}: su persona sale con su foto`);
    } else console.log(`· ${pl}: no trae «Quién atiende»`);

    // Galería: su foto primero.
    await aLista(p);
    const gal = p.locator("[data-secciones] li[data-seccion=galeria]").first();
    exigir(await gal.count() === 1, `${pl}: tiene galería`);
    if (await gal.count()) {
      await gal.locator("button").first().click();
      await p.locator("input[type=file]").first().setInputFiles("scripts/pruebas/imagen.png");
      exigir(await espera(vista.locator("img[src*='/img/']").first(), 15000), `${pl}: la foto que sube sale en su web`);
    }

    // Casos de antes y después.
    if (CON_CASOS.has(pl)) {
      await aLista(p);
      const ad = p.locator("[data-secciones] li[data-seccion=antesdespues]").first();
      exigir(await ad.count() === 1, `${pl}: «Antes y después» está en el editor`);
      if (await ad.count()) {
        await ad.locator("button").first().click();
        await p.locator("[data-subir-caso=antes]").setInputFiles("scripts/pruebas/imagen.png");
        await p.waitForTimeout(800);
        await p.locator("[data-subir-caso=despues]").setInputFiles("scripts/pruebas/imagen.png");
        exigir(await espera(p.locator("[data-caso-editor]"), 10000), `${pl}: sube un caso real`);
        exigir(await espera(vista.locator("[data-sec=antesdespues] img[src*='/img/']").first(), 10000), `${pl}: y su caso sale en su web`);
      }
    }

    // Publicar y verla.
    await p.click("[data-publicar-cambios]");
    const publicado = await espera(p.locator("[role=status]:has-text('Publicado')"));
    exigir(publicado, `${pl}: se publica${publicado ? "" : ` (${(await p.locator("[role=status], [role=alert]").allInnerTexts()).join(" / ").slice(0, 200)})`}`);
    for (const [cual, opts] of [["escritorio", { viewport: { width: 1440, height: 900 } }], ["celular", CEL]]) {
      const c2 = await nav.newContext(opts);
      await sinFotos(c2);
      await c2.addCookies(await ctx.cookies());
      const w = await c2.newPage();
      const errores = [];
      w.on("pageerror", (e) => errores.push(e.message));
      w.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errores.push(m.text()); });
      await w.goto(`${B}/web/${proyecto}`);
      await espera(w.locator(`[data-plantilla=${pl}]`));
      await w.waitForTimeout(1200);
      if (cual === "escritorio") {
        exigir(await verTit(w.locator("body")), `${pl}: su web publicada tiene su titular`);
        exigir(await w.locator(`text=${nombreServ}`).count() > 0, `${pl}: y su servicio nuevo`);
        const pub = await w.locator("[data-sec]").evaluateAll((xs) => xs.map((x) => [x.getAttribute("data-sec"), x.hasAttribute("data-oculta")]));
        exigir(pub.some(([id, o]) => id === "preguntas" && o), `${pl}: y «Preguntas» escondida`);
      }
      if (cual === "escritorio") {
        const rotas = await w.evaluate(() => [...document.querySelectorAll("img")].filter((i) => i.complete && !i.naturalWidth && !/unsplash/.test(i.src)).map((i) => i.alt));
        exigir(!rotas.length, `${pl}: sus fotos cargan${rotas.length ? ` (rotas: ${rotas.slice(0, 3).join(", ")})` : ""}`);
      }
      exigir(await w.evaluate(() => document.documentElement.scrollWidth) <= (cual === "celular" ? 392 : 1442), `${pl}: cabe a lo ancho en ${cual}`);
      exigir(!errores.length, `${pl}: sin errores en ${cual}${errores.length ? ` (${errores[0].slice(0, 140)})` : ""}`);
      // (las fotos ya se revisaron arriba, tras recorrerla)
      // Se recorre la página para que aparezca lo que entra al verse (data-rev) antes de la captura.
      await w.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); } scrollTo(0, 0); });
      await w.waitForTimeout(600);
      await w.screenshot({ path: join(capturas, `${String(n + 1).padStart(2, "0")}-${pl}-${cual}.png`), fullPage: true });
      await c2.close();
    }
  }
} catch (x) {
  await nav.contexts()[0]?.pages()[0]?.screenshot({ path: join(capturas, "fallo.png") }).catch(() => {});
  fallas.push(`la prueba se cayó: ${x.message}`);
  console.log(`✗ la prueba se cayó: ${x.message}`);
}
await nav.close();
if (fallas.length) { console.log(`\n${fallas.length} fallas:\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
