// La muestra y la tanda de celular (sistema/72), con nube.sh recién levantado (Supabase falso).
// Levanta su Google Maps falso y un servicio de avisos falso en 45999. Busca barberías, anota un celular para avisos,
// abre la muestra como el negocio (cuenta y avisa) y como Jay (no cuenta), toca «Quiero esta web» y despacha la tanda en celular.
// Uso: node scripts/pruebas/e2e-muestra.mjs [carpeta-capturas]
import { createServer } from "node:http";
import { createECDH, randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const F = "http://127.0.0.1:45999";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-muestra";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 20000) => loc.waitFor({ timeout: ms }).then(() => true, () => false);

const LUGARES = [
  { id: "muestra-uno", displayName: { text: "Barbería Don Bigote" }, rating: 4.9, userRatingCount: 150, nationalPhoneNumber: "099 111 0001", googleMapsUri: "https://maps.google.com/?cid=11", formattedAddress: "Calle Larga 7-41, Cuenca",
    regularOpeningHours: { weekdayDescriptions: ["lunes: 10:00–20:00", "martes: 10:00–20:00", "miércoles: 10:00–20:00", "jueves: 10:00–20:00", "viernes: 10:00–20:00", "sábado: 10:00–20:00", "domingo: 10:00–20:00"] } },
  { id: "muestra-dos", displayName: { text: "Barbería La Navaja" }, rating: 4.3, userRatingCount: 12, nationalPhoneNumber: "099 111 0002" },
];
let pedidosResenas = 0;
const avisos = [];
const descargas = [];
// Una foto de prueba (JPEG de 1×1) para las fotos falsas de Google, Unsplash y Pexels.
const IMAGEN = Buffer.from("/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=", "base64");
const servidor = createServer((req, res) => {
  const partes = [];
  req.on("data", (d) => partes.push(d));
  req.on("end", () => {
    if (req.url === "/v1/places:searchText") {
      const q = JSON.parse(Buffer.concat(partes).toString()).textQuery ?? "";
      res.writeHead(200, { "content-type": "application/json" });
      return res.end(JSON.stringify({ places: q.startsWith("barbería") ? LUGARES : [] }));
    }
    // Las fotos del negocio en Google y las libres de Unsplash y Pexels (sistema/130).
    // Las reseñas (sistema/171): se piden una vez, al abrir su muestra.
    if (req.url?.startsWith("/v1/places/") && req.headers["x-goog-fieldmask"] === "reviews") {
      pedidosResenas++;
      res.writeHead(200, { "content-type": "application/json" });
      return res.end(JSON.stringify({ reviews: req.url.includes("muestra-uno") ? [
        { rating: 5, text: { text: "El mejor corte de Cuenca, súper puntuales y amables.", languageCode: "es" }, authorAttribution: { displayName: "Andrés Vega" } },
        { rating: 1, text: { text: "No me gustó nada, muy caro para lo que es.", languageCode: "es" }, authorAttribution: { displayName: "Pepe Malo" } },
        { rating: 5, text: { text: "Ambiente buenísimo y la barba quedó perfecta.", languageCode: "es" }, authorAttribution: { displayName: "Carla Ortiz" } },
      ] : [] }));
    }
    if (req.url === "/v1/places/muestra-uno") {
      res.writeHead(200, { "content-type": "application/json" });
      return res.end(JSON.stringify({ photos: [1, 2, 3].map((i) => ({ name: `places/muestra-uno/photos/foto${i}`, widthPx: 1600, heightPx: 1067, authorAttributions: [{ displayName: i === 1 ? "Barbería Don Bigote" : `Cliente ${i}` }] })) }));
    }
    if (req.url === "/v1/places/muestra-dos") { res.writeHead(200, { "content-type": "application/json" }); return res.end("{}"); }
    const media = req.url.match(/^\/v1\/places\/muestra-uno\/photos\/foto(\d)\/media/);
    if (media) { res.writeHead(200, { "content-type": "application/json" }); return res.end(JSON.stringify({ photoUri: `${F}/img/g${media[1]}.jpg` })); }
    if (req.url?.startsWith("/search/photos")) {
      res.writeHead(200, { "content-type": "application/json" });
      return res.end(JSON.stringify({ results: [1, 2, 3, 4].map((i) => ({ width: 1600, height: 1067, urls: { raw: `${F}/img/u${i}.jpg?ixid=x` }, links: { html: `https://unsplash.com/photos/${i}`, download_location: `${F}/descarga/${i}` }, user: { name: `Fotógrafa ${i}` } })) }));
    }
    if (req.url?.startsWith("/descarga/")) { descargas.push(req.url); res.writeHead(200, { "content-type": "application/json" }); return res.end("{}"); }
    if (req.url?.startsWith("/v1/search")) {
      res.writeHead(200, { "content-type": "application/json" });
      return res.end(JSON.stringify({ photos: [1, 2, 3, 4].map((i) => ({ width: 1600, height: 1067, url: `https://www.pexels.com/photo/${i}`, photographer: `Fotógrafa ${i}`, src: { large2x: `${F}/img/p${i}.jpg` } })) }));
    }
    if (req.url?.startsWith("/img/")) { res.writeHead(200, { "content-type": "image/jpeg" }); return res.end(IMAGEN); }
    if (req.url === "/push") {
      avisos.push({ headers: req.headers, bytes: Buffer.concat(partes).length });
      res.writeHead(201); return res.end();
    }
    res.writeHead(404); res.end();
  });
}).listen(45999, "127.0.0.1");
const esperarAvisos = async (n, ms = 15000) => { const t = Date.now(); while (avisos.length < n && Date.now() - t < ms) await new Promise((r) => setTimeout(r, 200)); return avisos.length >= n; };

// Una suscripción de navegador hecha a mano: claves válidas y la dirección del servicio falso.
const ecdh = createECDH("prime256v1"); ecdh.generateKeys();
const suscripcion = { endpoint: `${F}/push`, keys: { p256dh: ecdh.getPublicKey().toString("base64url"), auth: randomBytes(16).toString("base64url") } };

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const ctx = await nav.newContext({ viewport: { width: 1360, height: 900 } });
const wa = [];
const atajarWa = (c) => c.route(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//, (r) => { wa.push(r.request().url()); return r.fulfill({ status: 200, body: "whatsapp" }); });
await atajarWa(ctx);
const p = await ctx.newPage();
p.on("pageerror", (e) => fallas.push(`error en el estudio (${p.url()}): ${e.message}`));
try {
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);
  // El autoservicio nace apagado (sistema/255): esta prueba lo enciende, porque prueba ese camino.
  await p.evaluate(() => fetch("/estudio/clientes/empezar", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ autoservicio: true }) }));
  await p.goto(`${B}/estudio/clientes/nuevos`);
  await p.waitForSelector("button:has-text('Que Imán busque')");

  // 1 · El número de Unmake y los avisos.
  await p.click("[role=note] button:has-text('Ponerlo')");
  await p.fill("input[aria-label='Tu WhatsApp']", "099 555 0000");
  await p.locator("section[aria-label=Ajustes] div", { has: p.locator("input[aria-label='Tu WhatsApp']") }).last().locator("button:has-text('Guardar')").click();
  exigir(await espera(p.locator("[role=status]:has-text('Número guardado')")), "guardar el número de Unmake dice qué pasó");
  await p.reload();
  await p.waitForSelector("button:has-text('Que Imán busque')");
  exigir(!(await p.locator("section[aria-label=Ajustes]").count()) && await p.locator("button:has-text('Ajustes')").count() === 1, "con el número puesto, los ajustes quedan cerrados en un botón");
  await p.click("button:has-text('Ajustes')");
  const r = await p.evaluate(async (s) => { const x = await fetch("/estudio/avisos", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ suscripcion: s, equipo: "Android" }) }); return { status: x.status, j: await x.json() }; }, suscripcion);
  exigir(r.status === 200 && r.j.enviados === 1, `anotar el celular manda un aviso de prueba (${r.status} ${JSON.stringify(r.j)})`);
  exigir(await esperarAvisos(1) && avisos[0].headers["content-encoding"] === "aes128gcm" && /^vapid /.test(avisos[0].headers.authorization ?? ""), "el aviso va cifrado y firmado (Web Push)");
  exigir(await p.locator("text=Avisarme en este celular").count() > 0 || await p.locator("text=Este navegador no recibe avisos").count() > 0, "el escritorio ofrece activar los avisos");

  // 2 · Imán busca y cada negocio trae su muestra en el mensaje.
  for (const g of ["Psicología y odontología", "Estética, spa y movimiento"]) await p.click(`button[aria-pressed=true]:has-text('${g}')`);
  await p.fill("input[placeholder^='Otras búsquedas']", "barbería");
  await p.click("button:has-text('Que Imán busque')");
  exigir(await espera(p.locator("[role=status]:has-text('Listo: 2 negocios nuevos')"), 60000), "Imán encuentra las dos barberías");
  const uno = p.locator("ul[aria-label=Negocios] > li", { hasText: "Barbería Don Bigote" });
  const enlace = await uno.locator("a:has-text('Muestra ↗')").getAttribute("href");
  exigir(/^http:\/\/127\.0\.0\.1:3100\/m\/barberia-don-bigote-[0-9a-f]{6}$/.test(enlace ?? ""), `cada negocio tiene su muestra (${enlace})`);
  await uno.locator("button:has-text('Más')").click();
  exigir((await uno.locator("textarea").first().inputValue()).includes(`sin compromiso: ${enlace}`), "el primer mensaje lleva el enlace a la muestra");
  await uno.locator("button:has-text('Cerrar')").click();

  // 3 · Si la abre Jay, no cuenta.
  const yo = await ctx.newPage();
  await yo.goto(enlace);
  await yo.waitForSelector("h1");
  await yo.waitForTimeout(1500);
  await yo.close();
  exigir(avisos.length === 1, "si Jay abre la muestra no se avisa");

  // 4 · La abre el negocio, en su celular.
  const negocio = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await atajarWa(negocio);
  const m = await negocio.newPage();
  m.on("pageerror", (e) => fallas.push(`error en la muestra: ${e.message}`));
  await m.goto(enlace);
  // Las plantillas pro (sistema/132) abren con su promesa; el nombre va en la cabecera.
  exigir((await m.locator("header").first().innerText()).toLowerCase().includes("barbería don bigote") || (await m.locator("h1").innerText()) === "Barbería Don Bigote", "la muestra lleva el nombre del negocio");
  // Sus reseñas de Google arriba (sistema/171): nota, cuántas y frases reales de las buenas, con su autor. Se pidieron una sola vez.
  const op = m.locator("[data-opiniones]");
  exigir(await op.count() === 1 && /4,9/.test(await op.innerText()) && /150 reseñas en Google/.test(await op.innerText()), "arriba dice su nota y cuántas reseñas tiene en Google");
  const frasesOp = await m.locator("[data-opiniones] [data-frase]").allTextContents();
  exigir(frasesOp.length === 2 && frasesOp.some((t) => /Andrés V\./.test(t)) && !frasesOp.some((t) => /caro/.test(t)), `y dos frases reales de reseñas buenas, con su autor (${frasesOp.join(" | ")})`);
  exigir(pedidosResenas === 1, `las reseñas se pidieron a Google una sola vez (${pedidosResenas})`);
  // La página de Jay (sistema/90): quién escribe, con foto, reconocimientos comprobables y trabajos.
  const j = await negocio.newPage();
  j.on("pageerror", (e) => fallas.push(`error en /jay: ${e.message}`));
  const rj = await j.goto(`${B}/jay`);
  exigir(rj.status() === 200 && (await j.locator("h1").innerText()).includes("Jay Jaramillo"), "la página de Jay abre sin sesión");
  exigir(await j.locator("a[href*='awwwards.com']").count() >= 3 && await j.locator("a[href*='instagram.com/jaywrkr']").count() >= 1, "con sus menciones en Awwwards enlazadas y su Instagram");
  exigir(await j.locator("a[href^='https://wa.me/593995550000']").count() >= 1, "y un botón de WhatsApp al número de Unmake");
  exigir(!(await j.locator("header nav").count()) && await j.evaluate(() => document.documentElement.scrollWidth) <= 392 && (await j.locator("meta[name=robots]").getAttribute("content"))?.includes("noindex"), "sin el menú de la agencia, cabe en celular y no se indexa");
  await j.evaluate(() => document.querySelectorAll("img").forEach((i) => { i.loading = "eager"; }));
  await j.waitForTimeout(700);
  await j.screenshot({ path: join(capturas, "4-jay-celular.png"), fullPage: true });
  await j.setViewportSize({ width: 1440, height: 900 });
  await j.waitForTimeout(400);
  await j.screenshot({ path: join(capturas, "4-jay-escritorio.png"), fullPage: true });
  await j.close();
  exigir(await m.locator("text=Calle Larga 7-41, Cuenca").count() >= 1 && await m.getByText(/4,9/).count() >= 1, "con su dirección y su fama");
  exigir(await m.getByText("Lunes a domingo").count() === 1 && await m.getByText("10:00 – 20:00").count() >= 1 && !(await m.getByText(/El horario es de ejemplo/).count()), "lleva su horario real de Google y no lo da por ejemplo");
  exigir(/Ármala hoy mismo/.test(await m.locator("[data-barra-muestra]").innerText()) && !(await m.locator("[data-hoja-unmake]").count()), "la barra mínima invita a armarla hoy (el precio va en la hoja) y no tapa la web");
  exigir((await m.locator("meta[name=robots]").getAttribute("content"))?.includes("noindex"), "Google no la indexa");
  // 4b · La portada viva (sistema/149): con su horario real dice si está abierto ahora; se anota si pasa de la portada y si juega con ella.
  exigir(/^(Abierto ahora|Cerrado ·|Abre hoy)/i.test(await m.locator("[data-vivo]").first().innerText({ timeout: 8000 }).catch(() => "")), "la portada dice si está abierto ahora, con su horario real");
  await m.waitForTimeout(1500); // que la muestra ya esté escuchando antes del toque
  await m.locator('[data-sec="portada"] h1').first().click({ position: { x: 4, y: 4 } }).catch(() => {});
  await m.evaluate(() => scrollTo(0, innerHeight * 1.6));
  // Las visitas se anotan en segundo plano: se espera hasta 12 s a que aparezcan (antes, 2,5 s fijos fallaban a veces).
  let suya;
  for (let i = 0; i < 24; i++) {
    await m.waitForTimeout(500);
    const listaNube = await fetch("http://127.0.0.1:54321/storage/v1/object/proyectos/_prospectos/lista/lista.json").then((r) => r.json()).catch(() => ({ prospectos: {} }));
    suya = Object.values(listaNube.prospectos ?? {}).find((x) => x.nombre === "Barbería Don Bigote");
    if (suya?.muestra?.bajo && suya?.muestra?.toco && suya?.muestra?.portada === "v2") break;
  }
  exigir(!!suya?.muestra?.bajo && !!suya?.muestra?.toco && suya?.muestra?.portada === "v2", `se anota que pasó de la portada y que jugó con ella, con la portada v2 (${JSON.stringify(suya?.muestra ?? {})})`);
  await m.evaluate(() => scrollTo(0, 0));
  // La web completa (sistema/151): la barbería trae Turnos en su muestra.
  exigir(await m.locator("[data-modulo=turnos]").count() === 1, "la muestra de la barbería ya trae Turnos");
  exigir(!(await m.locator("text=Puntaje").count()) && !(await m.locator("text=Sin web").count()), "no muestra nada interno");
  exigir(await m.evaluate(() => document.documentElement.scrollWidth) <= 392, "la muestra cabe en celular");
  // El saludo de entrada (sistema/87; con la cara de Unmake desde sistema/137): quién la hizo, su nombre, su nota y la IA. Un toque lo salta.
  // Dura 1,7 segundos (sistema/145): se vuelve a abrir para mirarlo antes de que se vaya solo.
  await m.reload();
  const saludo = m.locator("[data-saludo]");
  await saludo.waitFor({ timeout: 5000 }).catch(() => {});
  const tSaludo = await saludo.textContent().catch(() => "");
  exigir(await saludo.count() === 1 && /Una web para\s*Barbería Don Bigote/.test(tSaludo) && /4,9 en Google · \d+ reseñas/.test(tSaludo) && /la IA/.test(tSaludo) && await saludo.locator("svg[aria-label=Unmake]").count() === 1, "al abrir, deja claro que es de Unmake, con su nombre, su nota y la IA");
  await saludo.click({ timeout: 3000 }).catch(() => {});
  exigir(!(await saludo.count()), "un toque salta el saludo");
  // La hoja de Unmake (sistema/137): quién la hizo, su color, la IA, fotos, asistente y «Quiero esta web».
  await m.locator("[data-abrir-unmake]").click();
  const hojaU = m.locator("[data-hoja-unmake]");
  const tHoja = await hojaU.innerText();
  // El precio de la web completa y, debajo, sin el módulo (sistema/151).
  const precios = await hojaU.locator("[data-precios]").innerText().catch(() => "");
  exigir(/Tu web, como la ves/.test(precios) && /USD 50 al mes, con Turnos/.test(precios) && /desde USD 20 al mes/.test(precios) && /dejemos lista: USD 400/.test(precios) && !/hechos por nosotros/.test(precios), "la hoja da el precio al mes de su web como la ve (con Turnos), el más simple y, aparte, que se la dejemos lista");
  await hojaU.locator("[data-precios]").scrollIntoViewIfNeeded().catch(() => {});
  await m.waitForTimeout(700);
  await m.screenshot({ path: join(capturas, "0c-precios.png") });
  exigir(/Un boceto de la web de Barbería Don Bigote/.test(tHoja) && /Lo hizo Jay Jaramillo, de Unmake/.test(tHoja) && await hojaU.locator("a[href='/jay']").count() === 1, "la hoja dice que es un boceto, quién la hizo y enlaza a su página");
  exigir(/Ármala hoy · desde USD 20 al mes/.test(tHoja), "y desde cuánto, junto a «Quiero esta web»");
  exigir(/a quién me recomiendas/.test(tHoja) && /Te recomiendo Barbería Don Bigote/.test(tHoja) && /Es un ejemplo/.test(tHoja), "enseña cómo la IA podría recomendarlo, dicho como ejemplo");
  exigir(await m.evaluate(() => document.documentElement.scrollWidth) <= 392, "la hoja cabe en celular");
  await m.screenshot({ path: join(capturas, "0b-hoja.png") });
  await m.keyboard.press("Escape");
  exigir(!(await hojaU.count()), "la hoja se cierra con Esc");
  exigir(await esperarAvisos(2) && avisos[1].bytes > 0, "al abrirla suena el celular de Jay");
  await m.locator("[data-muestra] button[data-demo]").first().click();
  exigir(await espera(m.locator("[role=status]:has-text('este botón abrirá tu WhatsApp')"), 3000), "los botones de ejemplo explican qué harán");
  await m.screenshot({ path: join(capturas, "1-muestra.png"), fullPage: true });
  await m.reload();
  await m.waitForSelector("h1");
  await m.waitForTimeout(1200);
  exigir(avisos.length === 2, "recargar no vuelve a avisar");

  await p.reload();
  const ahora = p.locator("section[aria-label='Ahora mismo']");
  exigir(await espera(ahora) && /Barbería Don Bigote.*está viendo su muestra/.test(await ahora.innerText()), "el escritorio dice quién está viendo su muestra ahora");
  exigir(await ahora.locator("a:has-text('Llamar')").getAttribute("href") === "tel:0991110001", "y deja llamarle de un toque");
  exigir(await p.locator("ul[aria-label=Negocios] li", { hasText: "Barbería Don Bigote" }).locator("text=Vio su muestra 1 vez").count() === 1, "la tarjeta dice que vio su muestra");

  // 4b · El negocio pone sus fotos y la muestra se rehace con ellas (sistema/82).
  // Sin fotos suyas, la muestra abre con fotos de ejemplo de Unsplash, nunca con las de Google Maps (sistema/131), con su crédito.
  const fotosG = await m.locator("img[data-foto]").evaluateAll((xs) => xs.map((i) => i.getAttribute("src")));
  exigir(fotosG.length >= 2 && fotosG.every((u) => /^https:\/\/images\.unsplash\.com\/photo-/.test(u ?? "")), `sin fotos suyas, la muestra usa las fotos elegidas de su rubro en Unsplash y no las de Google (${fotosG.join(", ")})`);
  exigir(/Fotos de ejemplo de .+ en Unsplash/.test(await m.locator("[data-creditos]").innerText()) && /unsplash\.com/.test(await m.locator("[data-creditos] a").getAttribute("href")), "y les da el crédito con enlace a Unsplash");
  // Otro negocio del mismo rubro: las mismas fotos libres, pero en otro orden.
  const enlace2 = await p.locator("ul[aria-label=Negocios] > li", { hasText: "Barbería La Navaja" }).locator("a:has-text('Muestra ↗')").getAttribute("href");
  // Se lee el HTML sin abrirla en un navegador: así no cuenta como vista ni avisa.
  const html2 = await m.evaluate((u) => fetch(u).then((r) => r.text()), enlace2);
  exigir(/images\.unsplash\.com\/photo-/.test(html2) && /en <a[^>]*>Unsplash/.test(html2) && !/\/g\/\d/.test(html2), "otro negocio del rubro también usa las fotos elegidas, con su crédito");
  await new Promise((r) => setTimeout(r, 800));
  // Las fotos elegidas a mano se enlazan directo (sistema/133): no hace falta avisar a la API de Unsplash.
  await m.locator("[data-abrir-unmake]").click();
  await m.setInputFiles("input[aria-label='Elegir fotos']", ["scripts/pruebas/imagen.png", "scripts/pruebas/imagen.png"]);
  exigir(await espera(m.locator("[role=status]:has-text('tus 2 fotos ya están en la página')")), "subir fotos dice qué pasó");
  exigir(await espera(m.locator("img[data-foto][src*='/fotos/']").first()), "y la muestra ya las enseña");
  await m.waitForSelector("img[data-foto][src*='/fotos/']", { timeout: 10000 }).catch(() => {});
  const foto = await m.evaluate(async () => { const r = await fetch(document.querySelector("img[data-foto][src*='/fotos/']").src); return { s: r.status, t: r.headers.get("content-type"), n: (await r.arrayBuffer()).byteLength }; });
  exigir(foto.s === 200 && foto.t === "image/jpeg" && foto.n > 3000 && foto.n < 1_500_000, `la foto llega achicada y en JPEG (${foto.n} bytes)`);
  await m.locator("[data-abrir-unmake]").click();
  exigir(await m.locator("button:has-text('Cambiar mis fotos')").count() === 1 && await m.evaluate(() => document.documentElement.scrollWidth) <= 392, "el botón pasa a «Cambiar mis fotos» y sigue cabiendo en celular");
  const mala = await m.evaluate(async (u) => (await fetch(u, { method: "POST", body: new Uint8Array(5000) })).status, `${enlace}/fotos/1`);
  const cuarta = await m.evaluate(async (u) => (await fetch(u, { method: "POST", body: new Uint8Array(5000) })).status, `${enlace}/fotos/4`);
  exigir(mala === 400 && cuarta === 404, "lo que no es una foto no entra, ni una cuarta");
  exigir(await esperarAvisos(3), "y a Jay le suena el celular: subió sus fotos");
  await m.evaluate(() => document.querySelectorAll("img[data-foto]").forEach((i) => { i.loading = "eager"; }));
  await m.waitForTimeout(600);
  await m.screenshot({ path: join(capturas, "1b-con-fotos.png"), fullPage: true });

  // 4c · El asistente de demostración (sistema/87): contesta con los datos del negocio y enseña el aviso que le llegaría.
  await m.locator("[data-hoja-unmake] button:has-text('Prueba el asistente')").click();
  const chat = m.locator("[data-asistente]");
  exigir(await espera(chat) && /Demostración/.test(await chat.innerText()), "la muestra tiene un asistente para probar, y dice que es una demostración");
  await chat.locator("button:has-text('¿Qué horario tienen?')").click();
  exigir(await espera(chat.locator("text=Lunes a domingo: 10:00 – 20:00")), "contesta el horario real del negocio");
  await chat.getByLabel("Escribe una pregunta").fill("quiero un turno para el sábado");
  await chat.getByLabel("Enviar").click();
  exigir(await espera(chat.locator("[data-aviso]")) && /quiero un turno para el sábado/.test(await chat.locator("[data-aviso]").innerText()), "si alguien quiere un turno, enseña el aviso que le llegaría al dueño");
  await chat.getByLabel("Escribe una pregunta").fill("aceptan tarjeta de crédito?");
  await chat.getByLabel("Escribe una pregunta").press("Enter");
  exigir(await espera(chat.locator("text=Eso todavía no lo sé")), "lo que no sabe, no lo inventa");
  exigir(await m.evaluate(() => document.documentElement.scrollWidth) <= 392, "el asistente cabe en celular");
  await m.waitForTimeout(500);
  await m.screenshot({ path: join(capturas, "1c-asistente.png") });
  await m.keyboard.press("Escape");
  exigir(!(await chat.count()) && await m.locator("[data-abrir-unmake]").count() === 1, "se cierra con Esc");
  await m.waitForTimeout(800);
  exigir(avisos.length === 3, "probar el asistente no hace sonar el celular");
  await p.reload();
  exigir(await espera(p.locator("ul[aria-label=Negocios] li", { hasText: "Barbería Don Bigote" }).locator("text=Probó el asistente")), "pero la tarjeta dice que probó el asistente");

  // 5 · «Quiero esta web», desde la hoja de Unmake.
  await m.locator("[data-abrir-unmake]").click();
  await m.locator("[data-hoja-unmake] button:has-text('Quiero esta web')").click();
  // Desde sistema/243 abre los dos caminos; «Que me la dejen lista» es el de siempre, a WhatsApp.
  await m.locator("[data-caminos] [data-dejenla]").click();
  await m.waitForURL(/wa\.me/, { timeout: 10000 }).catch(() => {});
  const aAnonymo = wa.find((u) => u.includes("wa.me/593995550000"));
  exigir(!!aAnonymo && decodeURIComponent(aAnonymo).includes("quiero la web de Barbería Don Bigote"), "«Quiero esta web» → «Que me la dejen lista» abre el WhatsApp de Unmake con el mensaje listo");
  exigir(await esperarAvisos(4), "y vuelve a sonar el celular");
  await negocio.close();
  // El inicio lo pone primero (sistema/153); la Lista de Imán lo marca en su tarjeta.
  const ini = await p.context().newPage();
  await ini.goto(`${B}/estudio`);
  exigir(/Barbería Don Bigote quiere su web/.test(await ini.locator("section[aria-label='Ahora mismo']").innerText()), "el escritorio lo pone primero: quiere su web");
  await ini.close();
  await p.reload();
  exigir(await p.locator("ul[aria-label=Negocios] li", { hasText: "Barbería Don Bigote" }).locator("text=Quiere su web").count() === 1, "y en la lista su tarjeta dice que quiere su web");

  // 5a · Ventas de un vistazo (sistema/89): el inicio dice qué toca hoy, el marcador cuenta la semana y el tablero ordena por etapa.
  const v = await p.context().newPage();
  v.on("pageerror", (e) => fallas.push(`error en ventas: ${e.message}`));
  await v.goto(`${B}/estudio`);
  const hoyVentas = v.locator("[data-ventas-hoy]");
  exigir(await espera(hoyVentas) && /Hoy en ventas/.test(await hoyVentas.innerText()) && /de 20 mensajes enviados hoy/.test(await hoyVentas.innerText()), "el inicio abre con lo que toca hoy en ventas");
  exigir(/de 50 mensajes/.test(await v.locator("[data-marcador]").first().innerText()) && /1\s*abrió su muestra/.test(await v.locator("[data-marcador]").first().innerText()), "y con el marcador de la semana: mensajes contra la meta y quién abrió");
  await v.screenshot({ path: join(capturas, "3-inicio-ventas.png"), fullPage: true });
  await hoyVentas.locator("a:has-text('Ver por etapa')").click();
  await v.waitForURL(/clientes\/tablero/);
  await v.waitForSelector("[data-etapa=cliente]");
  exigir(await v.locator("[data-etapa]").count() === 6, "el tablero tiene las seis etapas");
  exigir(await v.locator("[data-etapa=quiere] li", { hasText: "Barbería Don Bigote" }).count() === 1 && /Tocó «Quiero esta web»/.test(await v.locator("[data-etapa=quiere]").innerText()), "quien tocó «Quiero esta web» pasó solo a «Quieren su web»");
  exigir(!(await v.locator("[data-etapa=nuevo] li", { hasText: "Barbería Don Bigote" }).count()) && !(await v.locator("[data-etapa=escrito] li", { hasText: "Barbería Don Bigote" }).count()), "y ya no está en las etapas anteriores");
  await v.screenshot({ path: join(capturas, "3-tablero.png"), fullPage: true });
  await v.setViewportSize({ width: 390, height: 844 });
  await v.reload();
  await v.waitForSelector("[data-etapa=cliente]");
  await v.waitForTimeout(500);
  exigir(await v.evaluate(() => document.documentElement.scrollWidth) <= 392, "el tablero cabe en celular: las columnas se deslizan dentro");
  await v.screenshot({ path: join(capturas, "3-tablero-celular.png") });
  await v.goto(`${B}/estudio`);
  await v.waitForSelector("[data-ventas-hoy]");
  await v.waitForTimeout(500);
  exigir(await v.evaluate(() => document.documentElement.scrollWidth) <= 392, "y el inicio con ventas también cabe en celular");
  await v.screenshot({ path: join(capturas, "3-inicio-ventas-celular.png") });
  const meta = await v.evaluate(async () => { const r = await fetch("/estudio/clientes/ajustes", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ meta: 30 }) }); const mala = await fetch("/estudio/clientes/ajustes", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ meta: 2 }) }); return [r.status, (await r.json()).meta, mala.status]; });
  exigir(meta[0] === 200 && meta[1] === 30 && meta[2] === 400, "la meta de la semana se puede cambiar, dentro de lo razonable");
  await v.close();

  // 5b · Plantillas (sistema/79): cada muestra sale con una de dos, y Jay puede cambiarla.
  const tarjetaDon = p.locator("ul[aria-label=Negocios] li", { hasText: "Barbería Don Bigote" });
  await tarjetaDon.getByRole("button", { name: "Más", exact: true }).click();
  const sel = tarjetaDon.locator("select[aria-label=Plantilla]");
  const antesPl = await sel.inputValue();
  const otra = antesPl === "sereno" ? "grafico" : "sereno";
  await sel.selectOption(otra);
  exigir(await espera(p.locator("[role=status]:has-text('Su muestra ahora es')")), "cambiar la plantilla dice qué pasó");
  const m2 = await (await nav.newContext()).newPage();
  await m2.goto(enlace);
  exigir(await m2.locator(`[data-plantilla=${otra}]`).count() === 1, `la muestra ya se ve en «${otra}»`);
  exigir(await m2.evaluate(() => document.documentElement.scrollWidth) <= 1300, "y no se desborda");
  await m2.context().close();
  await p.goto(`${B}/estudio/clientes/plantillas`);
  exigir(await p.locator("iframe").count() === 23, "la página de plantillas muestra las 23 (las 17 pro, «Nítida» y las 5 de antes)");
  exigir(await p.locator("[data-retirada]").count() === 17, "y marca las 17 retiradas, que ya no se reparten (sistema/192, 212 y 221)");
  exigir(/Todavía no hay muestras enviadas/.test(await p.locator("section[aria-label='Cuál funciona mejor']").innerText()), "y dice que aún no hay con qué comparar");
  const ej = await (await nav.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const rEj = await ej.goto(`${B}/m/ejemplo/salud/grafico`);
  exigir(rEj?.status() === 200 && await ej.locator("[data-plantilla=grafico]").count() === 1 && await ej.evaluate(() => document.documentElement.scrollWidth) <= 392, "el ejemplo público abre y cabe en celular");
  exigir((await ej.locator("meta[name=robots]").getAttribute("content"))?.includes("noindex"), "y Google no lo indexa");
  // Sonrisa (sistema/189): las próximas horas libres en la portada llevan a Turnos con esa hora elegida, y el antes y después se desliza.
  await ej.goto(`${B}/m/ejemplo/salud/sonrisa?fotos=odontologia`);
  const libre = ej.locator("[data-hora-libre]:visible").first();
  await libre.waitFor({ timeout: 8000 }).catch(() => {});
  const [diaLibre, horaLibre] = ((await libre.getAttribute("data-hora-libre").catch(() => "")) ?? "").split(" ");
  await libre.click({ timeout: 5000 }).catch(() => {});
  await ej.waitForTimeout(900);
  exigir(!!horaLibre && await ej.locator(`#turnos [data-dia="${diaLibre}"][aria-pressed=true]`).count() === 1 && await ej.locator(`#turnos [data-hora="${horaLibre}"][aria-pressed=true]`).count() === 1, `tocar una hora libre de la portada la deja elegida en Turnos (${diaLibre} ${horaLibre})`);
  const rango = ej.locator("[data-antes-despues] input[type=range]");
  // Al verse por primera vez la línea se mueve sola 1,8 s: se espera a que termine para que no pise el valor puesto.
  await ej.locator("[data-antes-despues]").scrollIntoViewIfNeeded().catch(() => {});
  await ej.waitForTimeout(2200);
  await rango.fill("15").catch(() => {});
  await ej.waitForTimeout(200);
  exigir(await ej.locator("[data-antes-despues] [style*='--x: 15%']").count() === 1 && /Ilustración/.test(await ej.locator("[data-antes-despues]").innerText()), "el antes y después se desliza y dice que es una ilustración");
  exigir(await ej.evaluate(() => document.documentElement.scrollWidth) <= 392, "Sonrisa cabe en celular");
  exigir(/Dra\. Carolina Vélez/.test(await ej.locator("#inicio").innerText().catch(() => "")), "Sonrisa muestra en la portada quién atiende");
  // Refugio (sistema/191): «¿Qué te trae por aquí?» arma el primer mensaje, y dice que no guarda nada.
  await ej.goto(`${B}/m/ejemplo/salud/refugio?fotos=psicologia`);
  await ej.locator("[data-primer-mensaje] [data-tema='Un duelo']").click({ timeout: 8000 }).catch(() => {});
  const msgRefugio = await ej.locator("[data-primer-mensaje] [data-mensaje]").getAttribute("data-mensaje").catch(() => "");
  exigir(/primera conversación\. Estoy pasando por una pérdida\./.test(msgRefugio ?? "") && /no se guarda/.test(await ej.locator("[data-primer-mensaje]").innerText()), `Refugio arma el primer mensaje con lo que toca (${msgRefugio})`);
  // «Lo que sientes» (sistema/208): tocar una frase baja al primer mensaje con ese tema elegido.
  await ej.locator("[data-temas-linea] [data-siente='2']").click({ timeout: 8000 }).catch(() => {});
  await ej.waitForTimeout(900);
  exigir((await ej.locator("[data-primer-mensaje] [data-tema][aria-pressed=true]").innerText().catch(() => "")) === "Estrés", "«Lo que sientes» elige el tema del primer mensaje");
  exigir(await ej.evaluate(() => document.documentElement.scrollWidth) <= 392, "Refugio cabe en celular");
  // Rocío (sistema/210): «¿Cómo está tu piel hoy?» propone un tratamiento y arma el mensaje.
  await ej.goto(`${B}/m/ejemplo/belleza/rocio?fotos=spa`);
  await ej.locator("[data-piel-hoy] [data-siente-piel='Con manchas']").click({ timeout: 8000 }).catch(() => {});
  const msgRocio = await ej.locator("[data-piel-hoy] [data-mensaje]").getAttribute("data-mensaje").catch(() => "");
  exigir(/siento la piel con manchas\. Quisiera reservar: Plan para manchas\./.test(msgRocio ?? ""), `Rocío propone el tratamiento según la piel (${msgRocio})`);
  exigir(await ej.evaluate(() => document.documentElement.scrollWidth) <= 392, "Rocío cabe en celular");
  // Pausa (sistema/211): «Encuentra tu clase» propone la clase según lo que se busca.
  await ej.goto(`${B}/m/ejemplo/belleza/pausa?fotos=yoga`);
  await ej.locator("[data-tu-clase] [data-busca='Calma']").click({ timeout: 8000 }).catch(() => {});
  const msgPausa = await ej.locator("[data-tu-clase] [data-mensaje]").getAttribute("data-mensaje").catch(() => "");
  exigir(/busco calma\. Quisiera reservar Yoga suave y meditación/.test(msgPausa ?? ""), `Pausa propone la clase según lo que busca (${msgPausa})`);
  exigir(await ej.evaluate(() => document.documentElement.scrollWidth) <= 392, "Pausa cabe en celular");
  // Atelier (sistema/191): «Arma tu visita» compone la tarjeta y la reserva.
  await ej.goto(`${B}/m/ejemplo/belleza/atelier?fotos=belleza`);
  const reservar = ej.locator("[data-arma-visita] [data-mensaje]");
  exigir(await reservar.isDisabled().catch(() => false), "Atelier no deja reservar sin elegir un servicio");
  await ej.locator("[data-arma-visita] [data-servicio-visita]").first().click({ timeout: 8000 }).catch(() => {});
  await ej.locator("[data-arma-visita] [data-momento='El sábado']").click().catch(() => {});
  const msgAtelier = await reservar.getAttribute("data-mensaje").catch(() => "");
  exigir(/quisiera reservar: .+\. De preferencia el sábado\./.test(msgAtelier ?? "") && await ej.locator("[data-tarjeta-visita] li").count() === 1, `Atelier arma la visita en la tarjeta y en el mensaje (${msgAtelier})`);
  exigir(await ej.evaluate(() => document.documentElement.scrollWidth) <= 392, "Atelier cabe en celular");
  // Mantel, Toga y Brasa (sistema/192): reservar mesa, la carpeta de la primera reunión y la ruleta del antojo.
  await ej.goto(`${B}/m/ejemplo/otro/mantel?fotos=restaurante`);
  exigir(!(await ej.locator("[data-modulo]").count()), "un restaurante fino ya no trae un pedido con precios: reserva mesa");
  await ej.locator("[data-mesa] [data-mas]").click({ timeout: 8000 }).catch(() => {});
  await ej.locator("[data-mesa] [data-hora-mesa]").first().click().catch(() => {});
  const msgMesa = await ej.locator("[data-mesa] [data-mensaje]").getAttribute("data-mensaje").catch(() => "");
  exigir(/mesa para 3 personas, .+ a las \d{1,2}:\d{2}\./.test(msgMesa ?? "") && await ej.locator("[data-mesa] svg .mr-plato").count() === 3, `Mantel pone la mesa para los que vienen y arma la reserva (${msgMesa})`);
  exigir(await ej.evaluate(() => document.documentElement.scrollWidth) <= 392, "Mantel cabe en celular");
  await ej.goto(`${B}/m/ejemplo/legal/toga?fotos=legal`);
  await ej.locator("[data-primera-reunion] [data-urgencia]").first().click({ timeout: 8000 }).catch(() => {});
  await ej.locator("[data-carpeta] label").first().click().catch(() => {});
  const msgToga = await ej.locator("[data-primera-reunion] [data-mensaje]").getAttribute("data-mensaje").catch(() => "");
  exigir(/primera reunión sobre .+\. Me notificaron y tengo un plazo corriendo\./.test(msgToga ?? "") && /1 de 4 listos/.test(await ej.locator("[data-carpeta]").innerText()) && await ej.locator("[data-aviso-plazo]").count() === 1, `Toga arma su carpeta y el mensaje, y avisa del plazo (${msgToga})`);
  exigir(await ej.evaluate(() => document.documentElement.scrollWidth) <= 392, "Toga cabe en celular");
  await ej.goto(`${B}/m/ejemplo/otro/brasa?fotos=comida`);
  await ej.locator("[data-antojo] [data-girar]").click({ timeout: 8000 }).catch(() => {});
  await ej.locator("[data-antojo] [data-te-toco]").waitFor({ timeout: 6000 }).catch(() => {});
  const plato = await ej.locator("[data-antojo] [data-te-toco]").textContent().catch(() => "");
  exigir(!!plato && (await ej.locator("[data-antojo] [data-mensaje]").getAttribute("data-mensaje"))?.endsWith(`quiero pedir: ${plato}.`), `Brasa gira la carta y deja pedir lo que tocó (${plato})`);
  exigir(await ej.evaluate(() => document.documentElement.scrollWidth) <= 392, "Brasa cabe en celular");
  // Navaja, Taller, Brotes y Pulso (sistema/193): ticket del próximo corte, orden de trabajo, el brote que crece y tu semana.
  const probar = async (url, sel, jugar, re, nombre) => {
    await ej.goto(`${B}${url}`);
    await ej.locator(sel).waitFor({ timeout: 8000 }).catch(() => {});
    await jugar().catch(() => {});
    const m = await ej.locator(`${sel} [data-mensaje]`).first().getAttribute("data-mensaje").catch(() => "");
    exigir(re.test(m ?? ""), `${nombre} (${m})`);
    exigir(await ej.evaluate(() => document.documentElement.scrollWidth) <= 392, `${nombre.split(" ")[0]} cabe en celular`);
  };
  await probar("/m/ejemplo/belleza/navaja?fotos=barberia", "[data-ticket-corte]", async () => { await ej.locator("[data-estilo='Fade']").click(); await ej.locator("[data-cada='4']").click(); }, /quiero reservar: Fade\. Me corto cada 4 semanas: ¿me recuerdan el próximo para el \S+ \d+ \S+\?/, "Navaja arma el ticket del próximo corte");
  await probar("/m/ejemplo/otro/taller?fotos=taller", "[data-orden-trabajo]", async () => { await ej.locator("[data-trabajo]").first().click(); await ej.locator("[data-cuando='Hoy mismo']").click(); }, /quiero pedir: .+ en casa\. Para hoy mismo\. ¿Me pasan presupuesto\?/, "Taller llena la orden de trabajo y le pone el sello");
  exigir(await ej.locator("[data-orden-trabajo] [data-sello]").count() === 1, "la orden lista lleva su sello");
  await probar("/m/ejemplo/salud/brotes?fotos=pediatria", "[data-crece]", async () => { await ej.locator("[data-crece] input[type=range]").fill("0"); }, /agendar el control de mi hijo\/a de menos de 1 año\./, "Brotes dice cuándo le toca su control según la edad");
  exigir(/Cada mes/.test(await ej.locator("[data-le-toca]").innerText().catch(() => "")), "a un bebé le toca cada mes");
  // La portada de Brotes (sistema/205): la edad a un toque baja a «Crece con nosotros» con esa edad puesta.
  await ej.goto(`${B}/m/ejemplo/salud/brotes?fotos=pediatria`);
  await ej.locator("[data-edades-portada] button", { hasText: "4" }).click();
  await ej.waitForTimeout(900);
  exigir((await ej.locator("[data-edad]").innerText().catch(() => "")) === "4 años", "la portada de Brotes elige la edad y baja a lo que le toca");
  await probar("/m/ejemplo/otro/pulso?fotos=gimnasio", "[data-tu-semana]", async () => { await ej.locator("[data-dia-semana='Lun']").click(); await ej.locator("[data-turno-gym='manana']").click(); }, /quiero empezar: mié, vie en la mañana, para bajar de peso\./, "Pulso arma tu semana con sus clases");
  const rMal = await ej.goto(`${B}/m/ejemplo/nada/raro`);
  exigir(rMal?.status() === 404, "un ejemplo que no existe da 404");
  await ej.context().close();

  // 5b · Antes de mandar, se revisan y aprueban las muestras (sistema/136): solo lo aprobado entra a la tanda.
  await p.goto(`${B}/estudio/clientes/muestras`);
  for (let i = 0; i < 30 && await p.locator("[data-muestra-revisar] button:has-text('Aprobar')").count(); i++) {
    await p.locator("[data-muestra-revisar] button:has-text('Aprobar')").first().click();
    await p.locator("[role=status]:has-text('quedó aprobada')").waitFor({ timeout: 15000 });
    if (await p.locator("button:has-text('Ver ')").count() && !(await p.locator("[data-muestra-revisar]").count())) await p.locator("button:has-text('Ver ')").click();
  }
  exigir(await p.locator("text=No hay muestras por revisar").isVisible(), "se aprueban todas desde «Revisar muestras»");
  // 6a · En computadora, la tanda se despacha con el teclado (sistema/77): S salta sin tocar nada.
  await p.goto(`${B}/estudio/clientes/tanda`);
  const primero = (await p.locator("article h2").innerText()).trim();
  await p.waitForLoadState("networkidle").catch(() => {});
  await p.locator("article").click({ position: { x: 5, y: 5 } }).catch(() => {});
  await p.keyboard.press("s");
  exigir(await p.locator("article h2").filter({ hasNotText: primero }).waitFor({ timeout: 5000 }).then(() => true, () => false), "la tecla S salta al siguiente");
  exigir(await p.locator("a:has-text('Enviar por WhatsApp') kbd").isVisible(), "los botones muestran su tecla");

  // 6 · La tanda en el celular, de uno en uno.
  const cel = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, storageState: await ctx.storageState() });
  await atajarWa(cel);
  const t = await cel.newPage();
  t.on("pageerror", (e) => fallas.push(`error en la tanda: ${e.message}`));
  await t.goto(`${B}/estudio/clientes/nuevos`);
  await t.click("a:has-text('Empezar la tanda')");
  await t.waitForURL(/clientes\/hoy\?paso=enviar/);
  const tarjeta = t.locator("article");
  exigir(/Barbería Don Bigote/.test(await tarjeta.innerText()), "la tanda empieza por el de más puntaje");
  const enviar = t.locator("a:has-text('Enviar por WhatsApp')");
  const caja = await enviar.boundingBox();
  const encima = caja && await t.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest("a")?.textContent, { x: caja.x + caja.width / 2, y: caja.y + caja.height / 2 });
  exigir(encima?.startsWith("Enviar por WhatsApp") && caja.y + caja.height <= 844, "el botón de enviar se ve y no lo tapa la barra del celular");
  await t.screenshot({ path: join(capturas, "2-tanda.png") });
  await t.click("button:has-text('Saltar')");
  exigir(/Barbería La Navaja/.test(await tarjeta.innerText()), "Saltar pasa al siguiente");
  const antes = wa.length;
  const [ventana] = await Promise.all([cel.waitForEvent("page"), enviar.click()]);
  await ventana.close().catch(() => {});
  exigir(await espera(t.locator("[role=status]:has-text('Enviado a Barbería La Navaja')")), "Enviar abre WhatsApp, lo marca y sigue");
  exigir(wa.slice(antes).some((u) => u.includes("593991110002") && decodeURIComponent(u).includes("/m/barberia-la-navaja-")), "el WhatsApp va al negocio con su muestra");
  exigir(/1 de 20/.test(await t.locator("text=enviados hoy").locator("..").innerText()), "cuenta lo enviado hoy");
  exigir(/Barbería Don Bigote/.test(await tarjeta.innerText()), "el saltado vuelve al final");
  await t.click("button:has-text('Descartar')");
  exigir(await espera(t.locator("text=Tanda lista por hoy.")), "al terminar lo dice");
  await cel.close();

  const fuera = await nav.newContext();
  const r404 = await (await fuera.newPage()).goto(enlace);
  exigir(r404?.status() === 404, "la muestra de un descartado ya no se abre");
  await fuera.close();
} catch (e) {
  fallas.push(`se cortó: ${e.message}`);
  await p.screenshot({ path: join(capturas, "error.png") }).catch(() => {});
} finally {
  await nav.close();
  servidor.close();
}
console.log(fallas.length ? `\n${fallas.length} fallas:\n- ${fallas.join("\n- ")}` : "\nTodo bien.");
process.exit(fallas.length ? 1 : 0);
