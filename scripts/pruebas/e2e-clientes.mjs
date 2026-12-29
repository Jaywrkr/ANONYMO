// Clientes nuevos de punta a punta (sistema/66), con nube.sh levantado (Supabase falso).
// Levanta su propio Google Maps falso y webs falsas en 45999: busca Salud en Cuenca, revisa las webs,
// comprueba el orden, abre WhatsApp, guarda notas, recarga (siguen en la nube), convierte en pedido y mira el celular.
// Uso: node scripts/pruebas/e2e-clientes.mjs [carpeta-capturas]
import { createServer } from "node:http";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const F = "http://127.0.0.1:45999";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-clientes";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };

// Negocios ficticios: uno por cada caso de web.
const LUGARES = [
  { id: "falso-bien", displayName: { text: "Clínica Bien Hecha" }, rating: 4.9, userRatingCount: 210, websiteUri: `${F}/sitio/bien`, nationalPhoneNumber: "099 000 0001", googleMapsUri: "https://maps.google.com/?cid=1" },
  { id: "falso-rota", displayName: { text: "Dental Enlace Roto" }, rating: 4.6, userRatingCount: 40, websiteUri: `${F}/sitio/error`, nationalPhoneNumber: "099 000 0002" },
  { id: "falso-sinweb", displayName: { text: "Sonrisa Sin Web" }, rating: 4.8, userRatingCount: 95, nationalPhoneNumber: "099 000 0003" },
  { id: "falso-insta", displayName: { text: "Ortodoncia Solo Insta" }, rating: 4.2, userRatingCount: 12, websiteUri: "https://www.instagram.com/ortodoncia-falsa", nationalPhoneNumber: "07 400 0004" },
  { id: "falso-vieja", displayName: { text: "Consultorio Web Vieja" }, rating: 3.9, userRatingCount: 7, websiteUri: `${F}/sitio/vieja` },
  { id: "falso-cerrado", displayName: { text: "Ya Cerró" }, businessStatus: "CLOSED_PERMANENTLY" },
];
let consultas = 0;
const google = createServer((req, res) => {
  let cuerpo = "";
  req.on("data", (d) => (cuerpo += d));
  req.on("end", () => {
    if (req.url === "/v1/places:searchText") {
      consultas++;
      if (req.headers["x-goog-api-key"] !== "clave-google-falsa") { res.writeHead(403, { "content-type": "application/json" }); return res.end(JSON.stringify({ error: { message: "clave" } })); }
      const q = JSON.parse(cuerpo).textQuery ?? "";
      res.writeHead(200, { "content-type": "application/json" });
      return res.end(JSON.stringify({ places: q.startsWith("odontólogo") ? LUGARES : [] }));
    }
    if (req.url === "/sitio/bien") { res.writeHead(200, { "content-type": "text/html" }); return res.end(`<html><head><meta name="viewport" content="width=device-width"><meta name="description" content="Odontología familiar en Cuenca desde 1998"><title>Bien</title></head><body><h1>Clínica Bien Hecha</h1><h2>Ortodoncia</h2><a href="https://www.instagram.com/bienhecha/">ig</a>${"contenido ".repeat(60)}© 2026</body></html>`); }
    if (req.url === "/sitio/vieja") { res.writeHead(200, { "content-type": "text/html" }); return res.end(`<html><head><title>Vieja</title><meta name="generator" content="Joomla! 1.5"></head><body>${"contenido ".repeat(60)}Copyright 2017</body></html>`); }
    res.writeHead(500); res.end("error");
  });
}).listen(45999, "127.0.0.1");

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const ctx = await nav.newContext({ viewport: { width: 1360, height: 900 } });
const p = await ctx.newPage();
p.on("pageerror", (e) => fallas.push(`error en la página: ${e.message}`));
try {
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);

  await p.click("aside nav >> a:has-text('Clientes')");
  // Desde sistema/144, Clientes abre en «Hoy»: lo que toca, en orden.
  await p.waitForURL(/estudio\/clientes\/hoy/);
  exigir(await p.locator("h1", { hasText: "Hoy." }).waitFor({ timeout: 15000 }).then(() => true, () => false), "Clientes abre en Hoy desde la barra");
  // Desde sistema/154: Hoy · Negocios · Cartera. Negocios abre en su lista.
  await p.click("nav[aria-label='Partes de clientes'] >> text=Negocios");
  await p.waitForURL(/estudio\/clientes\/nuevos$/);
  exigir(await p.locator("h1", { hasText: "Negocios." }).waitFor({ timeout: 15000 }).then(() => true, () => false), "el escritorio de Imán abre desde la barra");
  exigir(!(await p.locator("text=Falta la clave de Google Maps").count()), "con clave no avisa que falta");
  await p.waitForSelector("button:has-text('Que Imán busque')");
  await p.click("button[aria-pressed=true]:has-text('Estética, spa y movimiento')");
  await p.screenshot({ path: join(capturas, "1-buscar.png") });
  await p.click("button:has-text('Que Imán busque')");
  exigir(await p.locator("[role=alertdialog]").first().isVisible({ timeout: 3000 }).catch(() => false), "al buscar aparece la espera de inmediato");
  await p.locator("[role=status]:has-text('Listo:')").waitFor({ timeout: 60000 });
  const listo = await p.locator("[role=status]:has-text('Listo:')").innerText();
  exigir(/5 negocios nuevos y 4 webs revisadas/.test(listo), `dice qué encontró («${listo}»)`);
  exigir(consultas === 2, `una consulta a Google por cada búsqueda de psicología y odontología (${consultas})`);
  exigir(!(await p.locator("text=Ya Cerró").count()), "los negocios cerrados no entran");

  const nombres = await p.locator("ul[aria-label=Negocios] > li p.truncate").allInnerTexts();
  exigir(nombres[0] === "Dental Enlace Roto", `primero el de la web rota (${nombres.join(", ")})`);
  exigir(nombres[1] === "Sonrisa Sin Web", "después el que no tiene web y tiene muy buena fama");
  exigir(nombres.at(-1) === "Clínica Bien Hecha", "al final el que ya tiene buena web");
  const vieja = p.locator("li:has-text('Consultorio Web Vieja')");
  exigir(await vieja.locator("text=No se ve bien en celular").isVisible() && await vieja.locator("text=Sin actualizar desde 2017").isVisible() && await vieja.locator("text=Sin teléfono").isVisible(), "la web vieja muestra qué falla y que no hay teléfono");
  exigir(await p.locator("li:has-text('Ortodoncia Solo Insta') >> text=Solo Instagram").isVisible(), "detecta que solo tiene Instagram");
  exigir(await p.locator("li:has-text('Ortodoncia Solo Insta') >> text=WhatsApp (fijo)").isVisible(), "avisa cuando el número es fijo");
  await p.screenshot({ path: join(capturas, "2-lista.png"), fullPage: true });

  const tarjeta = p.locator("li:has-text('Sonrisa Sin Web')");
  const wa = await tarjeta.locator("a:has-text('WhatsApp')").getAttribute("href");
  exigir(wa?.startsWith("https://wa.me/593990000003?text=") && decodeURIComponent(wa).includes("todavía no tienen web") && decodeURIComponent(wa).includes("Jay Jaramillo · Unmake"), "el WhatsApp va al celular con el mensaje y la firma de la casa");
  await ctx.route("https://wa.me/**", (r) => r.fulfill({ status: 200, body: "whatsapp falso" }));
  const [ventana] = await Promise.all([ctx.waitForEvent("page"), tarjeta.locator("a:has-text('WhatsApp')").click()]);
  await ventana.close();
  await tarjeta.locator("[role=status]:has-text('Marcado como contactado')").waitFor({ timeout: 15000 });
  exigir(await tarjeta.locator("details[data-estado]").getAttribute("data-estado") === "contactado", "al abrir WhatsApp queda como contactado");

  await tarjeta.locator("button:has-text('Más')").click();
  await tarjeta.locator("textarea").nth(1).fill("Atiende sábados. Quiere agendar en línea.");
  await tarjeta.locator("button:has-text('Guardar cambios')").click();
  exigir(await tarjeta.locator("[role=status]:has-text('Guardando las notas')").isVisible({ timeout: 2000 }).catch(() => false) || await tarjeta.locator("[role=status]:has-text('Notas guardadas')").isVisible(), "al guardar dice que está guardando");
  await tarjeta.locator("[role=status]:has-text('Notas guardadas')").waitFor({ timeout: 15000 });
  // Color de acento (sistema/216): se elige al tocarlo y queda en su muestra.
  await tarjeta.locator("button[aria-label='Acento verde neón']").click();
  exigir(await tarjeta.locator("[role=status]:has-text('acento #5CF26B')").waitFor({ timeout: 15000 }).then(() => true, () => false), "Jay le pone un acento llamativo a la muestra");
  exigir(await tarjeta.locator("button[aria-label='Acento verde neón'][aria-pressed=true]").count() === 1, "y queda marcado");
  const textoMensaje = tarjeta.locator("textarea").first();
  await textoMensaje.fill("Hola, mensaje escrito a mano.\n\nJay");
  await tarjeta.locator("button:has-text('Guardar cambios')").click();
  await tarjeta.locator("[role=status]:has-text('Mensaje guardado')").waitFor({ timeout: 15000 });

  await p.reload();
  await p.waitForSelector("ul[aria-label=Negocios] > li");
  // Revisar las muestras antes de mandarlas (sistema/136): solo lo aprobado entra a la tanda.
  exigir(await p.locator("li:has-text('Dental Enlace Roto') >> text=Muestra por revisar").isVisible(), "en la lista se ve que su muestra falta revisar");
  await p.click("nav[aria-label='Vistas de negocios'] >> text=Muestras");
  await p.waitForURL(/clientes\/muestras$/);
  const porRevisar = await p.locator("[data-muestra-revisar] p.text-\\[16px\\]").allInnerTexts();
  exigir(porRevisar.length >= 2 && !porRevisar.some((n) => /Sonrisa/.test(n)) && !porRevisar.some((n) => /Vieja/.test(n)), `muestra las de la próxima tanda, sin las ya escritas ni las sin teléfono (${porRevisar.join(", ")})`);
  const dental = p.locator("[data-muestra-revisar]", { hasText: "Dental" });
  const marco = dental.locator("iframe");
  exigir(/\/m\//.test(await marco.getAttribute("src") ?? ""), "cada una se ve como su web, dentro de un celular");
  // Desde sistema/221 odontología tiene una sola (Sonrisa; Esmalte está oculta); otra se elige con «Otra».
  exigir(await dental.locator("button[aria-pressed]").count() === 1, "a su rubro le toca su plantilla");
  await dental.locator("button:has-text('Otra')").click();
  const opcionesOtra = await dental.locator("select[aria-label='Otra plantilla'] option").allInnerTexts();
  exigir(opcionesOtra.some((x) => /Nítida · retirada/.test(x)), "las retiradas se pueden elegir a mano, pero lo dicen");
  await dental.locator("select[aria-label='Otra plantilla']").selectOption("refugio");
  await p.locator(`[role=status]:has-text('ahora va en «Refugio»')`).waitFor({ timeout: 15000 });
  exigir(await dental.locator("button[aria-pressed=false]").count() === 1, "y se cambia a otra plantilla con dos toques");
  await p.goto(`${B}/estudio/clientes/tanda`);
  const sinAprobadas = await p.locator("text=Falta revisar las muestras").waitFor({ timeout: 15000 }).then(() => true, () => false);
  if (!sinAprobadas) await p.screenshot({ path: join(capturas, "x-tanda-sin-aprobadas.png") });
  exigir(sinAprobadas && await p.locator("[data-por-revisar]").isVisible(), "sin aprobadas, la tanda manda a revisar primero");
  await p.goto(`${B}/estudio/clientes/muestras`);
  await dental.locator("button:has-text('Aprobar')").click();
  await p.locator("[role=status]:has-text('quedó aprobada')").waitFor({ timeout: 15000 });
  exigir(!(await dental.count()), "al aprobarla sale de «Por revisar»");
  await p.locator("[role=status] button:has-text('Deshacer')").click();
  await p.locator("[role=status]:has-text('quedó como estaba')").waitFor({ timeout: 15000 });
  exigir(await dental.count() === 1, "«Deshacer» la devuelve a revisión");
  await dental.locator("button:has-text('Aprobar')").click();
  await p.locator("[role=status]:has-text('quedó aprobada')").waitFor({ timeout: 15000 });
  await p.click("[role=tablist] a[href='?ver=aprobadas']");
  await p.waitForURL(/ver=aprobadas/);
  exigir(await p.locator("[data-muestra-revisar]", { hasText: "Dental" }).locator("text=Aprobada por Jay").isVisible(), "dice quién la aprobó");
  await p.screenshot({ path: join(capturas, "2b-revisar.png"), fullPage: false });
  await p.goto(`${B}/estudio/clientes/tanda`);
  const enTandaYa = await p.locator("article h2", { hasText: "Dental Enlace Roto" }).waitFor({ timeout: 15000 }).then(() => true, () => false);
  if (!enTandaYa) { await p.screenshot({ path: join(capturas, "x-tanda.png"), fullPage: true }); console.log(await p.locator("main").innerText().catch(() => "")); }
  exigir(enTandaYa, "la aprobada aparece en la tanda");
  await p.goto(`${B}/estudio/clientes/nuevos`);
  await p.waitForSelector("ul[aria-label=Negocios] > li");

  // La tanda de hoy (sistema/71): abre por defecto, cuenta lo enviado y no propone a quien no tiene teléfono.
  const banda = await p.locator("section[aria-label='La tanda de hoy']").innerText();
  exigir(/1 de 20/.test(banda), `la tanda cuenta lo enviado hoy («${banda.split("\n")[0]}»)`);
  const enTanda = await p.locator("ul[aria-label=Negocios] > li p.truncate").allInnerTexts();
  exigir(enTanda.includes("Dental Enlace Roto") && enTanda.includes("Sonrisa Sin Web") && !enTanda.includes("Consultorio Web Vieja"), `la tanda propone con teléfono y deja ver lo enviado hoy (${enTanda.join(", ")})`);
  if (!(await p.locator("#filtros-iman").count())) await p.click("button[aria-controls=filtros-iman]"); await p.selectOption("select[aria-label='Qué negocios']", "todos");
  const bien = p.locator("li:has-text('Clínica Bien Hecha')");
  await bien.locator("button:has-text('Más')").click();
  const vio = await bien.locator("text=Lo que Sonda vio en su web").locator("..").innerText();
  exigir(/Odontología familiar en Cuenca desde 1998/.test(vio) && /Ortodoncia/.test(vio) && /instagram\.com\/bienhecha/.test(vio), "Sonda dice cómo se describe, de qué habla y sus redes");
  await bien.locator("button:has-text('Cerrar')").click();
  const otra = p.locator("li:has-text('Sonrisa Sin Web')");
  exigir(await otra.locator("details[data-estado]").getAttribute("data-estado") === "contactado", "al recargar sigue contactado (vive en la nube)");
  await otra.locator("button:has-text('Más')").click();
  exigir((await otra.locator("textarea").nth(1).inputValue()) === "Atiende sábados. Quiere agendar en línea.", "las notas siguen ahí");
  exigir(decodeURIComponent((await otra.locator("a:has-text('WhatsApp')").getAttribute("href")) ?? "").includes("mensaje escrito a mano"), "WhatsApp usa el mensaje escrito a mano");
  await otra.locator("button:has-text('Volver al de Imán')").click();
  await otra.locator("[role=status]:has-text('Volvió al mensaje de Imán')").waitFor({ timeout: 15000 });

  // Los ajustes van arriba (sistema/73): sin número de Unmake se abren solos; cada campo tiene su botón.
  const ajustes = p.locator("section[aria-label=Ajustes]");
  exigir(await p.locator("[role=note]:has-text('Falta tu WhatsApp')").isVisible() && !(await ajustes.count()), "sin número, una línea lo pide sin abrir los ajustes");
  await p.click("[role=note] button:has-text('Ponerlo')");
  exigir(await ajustes.isVisible() && await p.evaluate(() => { const a = document.querySelector("section[aria-label=Ajustes]"), b = document.querySelector("ul[aria-label=Negocios]"); return !!a && !!b && !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING); }), "«Ponerlo» abre los ajustes arriba de la lista");
  await p.fill("input[aria-label='Firma de los mensajes']", "Luna · Unmake");
  await ajustes.locator("div", { has: p.locator("input[aria-label='Firma de los mensajes']") }).last().locator("button:has-text('Guardar')").click();
  await p.locator("[role=status]:has-text('Firma guardada')").waitFor({ timeout: 15000 });
  exigir(decodeURIComponent((await otra.locator("a:has-text('WhatsApp')").getAttribute("href")) ?? "").includes("Luna · Unmake"), "la firma nueva entra en los mensajes");

  await p.selectOption("select[aria-label='Tipo de web']", "sin");
  exigir((await p.locator("ul[aria-label=Negocios] > li").count()) === 1, "el filtro «Sin web» deja solo al que no tiene");
  await p.selectOption("select[aria-label='Tipo de web']", "todas");

  await otra.locator("a:has-text('Convertir en pedido')").click();
  await p.waitForURL(/estudio\/nuevo\?/);
  exigir((await p.inputValue("input[name=cliente]")) === "Sonrisa Sin Web", "el pedido nuevo trae el nombre del cliente");
  exigir(/Una web para Sonrisa Sin Web, odontólogo en Cuenca/.test(await p.locator("textarea").first().inputValue()), "y lo que Imán sabe del negocio");
  await p.screenshot({ path: join(capturas, "3-pedido.png") });

  // Fase 2 del mapa (sistema/70): el pedido crea el proyecto unido a la ficha y al prospecto, y se vuelve por los dos lados.
  await p.click("button:has-text('Que Atlas arme el plan')");
  await p.waitForURL(/estudio\/sonrisa-sin-web(\/web)?(\?|$)/, { timeout: 120000 });
  // Desde sistema/143, si viene de su muestra va directo a «Su web»; el proyecto lo dice arriba.
  exigir(new URL(p.url()).pathname === "/estudio/sonrisa-sin-web/web", "al crear el pedido desde su muestra lleva directo a su web");
  await p.goto(`${B}/estudio/sonrisa-sin-web`);
  exigir(await p.locator("[data-viene-de-muestra] a:has-text('Ir a su web')").waitFor({ timeout: 15000 }).then(() => true, () => false), "y el proyecto avisa que su web sale de la muestra");
  const enlaceFicha = p.locator("a:has-text('Ficha de Sonrisa Sin Web')");
  exigir(await enlaceFicha.waitFor({ timeout: 15000 }).then(() => true, () => false), "el proyecto tiene el enlace a la ficha del cliente");
  await enlaceFicha.click();
  await p.waitForURL(/estudio\/cliente\/sonrisa-sin-web$/);
  await p.locator("#t-historia").waitFor({ timeout: 15000 });
  const ficha = await p.locator("main").innerText();
  exigir(/Vino de Imán/.test(ficha) && /4\.8 \(95\)/.test(ficha), "la ficha muestra de dónde vino y su fama");
  exigir((await p.locator("section[aria-labelledby=t-proyectos] a[href='/estudio/sonrisa-sin-web']").count()) === 1, "la ficha lista el proyecto");
  exigir(/Imán lo encontró buscando «odontólogo» en Cuenca/.test(ficha) && /Pasó a «Contactado»/.test(ficha) && /Se convirtió en pedido/.test(ficha) && /Pedido nuevo/.test(ficha), "la historia junta lo de Imán y el pedido");
  exigir((await p.inputValue("input[name=telefono]")) === "099 000 0003", "el teléfono viene del prospecto");
  await p.click("summary:has-text('Editar contacto y notas')");
  await p.fill("textarea[name=notas]", "Prefiere que lo llamen en la tarde.");
  await p.click("button:text-is('Guardar')");
  exigir(await p.locator("[role=status]:has-text('Ficha guardada')").waitFor({ timeout: 15000 }).then(() => true, () => false), "guardar la ficha dice qué pasó");
  exigir(new URL(p.url()).pathname === "/estudio/cliente/sonrisa-sin-web", "y se queda en la ficha");
  await p.reload();
  exigir((await p.inputValue("textarea[name=notas]")) === "Prefiere que lo llamen en la tarde.", "las notas quedan guardadas en la nube");
  exigir(await p.locator("section[aria-labelledby=t-datos] dl").getByText("Prefiere que lo llamen en la tarde.").waitFor({ timeout: 10000 }).then(() => true, () => false), "y se leen sin abrir el formulario");
  await p.screenshot({ path: join(capturas, "5-ficha.png"), fullPage: true });

  // La web final sale de la muestra (sistema/138): la misma plantilla, con sus datos, en borrador hasta ponerla en vivo.
  await p.goto(`${B}/estudio/sonrisa-sin-web/web`);
  await p.locator("button:has-text('Crear su web desde la muestra')").click();
  await p.waitForURL(/ok=/, { timeout: 30000 });
  exigir(await p.locator("[data-web-plantilla]").isVisible(), "crea su web desde la muestra, sin que nadie la rehaga");
  exigir(/confirma con el cliente/.test(await p.locator("[data-por-confirmar]").innerText()), "y dice qué falta confirmar con el cliente");
  // Un celular de verdad: los navegadores automáticos cuentan como robots y no suman visitas.
  const web = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1" });
  const w = await web.newPage();
  w.on("pageerror", (e) => fallas.push(`error en la web: ${e.message}`));
  exigir((await w.goto(`${B}/web/sonrisa-sin-web`))?.status() === 404, "en borrador no es pública");
  await p.locator("#en-vivo button:has-text('Poner en vivo')").click();
  await p.waitForURL(/ok=Su(%20|\+)web(%20|\+)est%C3%A1(%20|\+)en(%20|\+)vivo/, { timeout: 30000 });
  exigir((await w.goto(`${B}/web/sonrisa-sin-web`))?.status() === 200, "en vivo es pública");
  const ld = (await w.locator("script[type='application/ld+json']").allTextContents()).join("\n");
  exigir(/"@type":"Dentist"/.test(ld) && /"name":"Sonrisa Sin Web"/.test(ld) && /"telephone":"099 000 0003"/.test(ld) && /FAQPage/.test(ld), "lleva los datos del negocio y sus preguntas para Google y la IA");
  exigir(/Sonrisa Sin Web · Odontólogo en Cuenca/.test(await w.title()) && !(await w.locator("meta[name=robots][content*=noindex]").count()), "con su título y Google la puede indexar");
  exigir(!(await w.locator("[data-barra-muestra]").count()) && !(await w.locator("[data-saludo]").count()) && await w.locator("[data-plantilla]").count() === 1, "es su web: sin la barra ni el saludo de la muestra");
  exigir(await w.locator("[data-preguntas] details").count() >= 2, "con preguntas frecuentes a la vista");
  await web.route("https://wa.me/**", (r) => r.fulfill({ status: 200, body: "whatsapp falso" }));
  const [chatWa] = await Promise.all([web.waitForEvent("page"), w.locator("[data-demo]:has-text('WhatsApp')").first().click()]);
  await chatWa.waitForURL(/wa\.me/, { timeout: 10000 }).catch(() => {});
  exigir(chatWa.url().startsWith("https://wa.me/593990000003"), `sus botones abren su WhatsApp de verdad (${chatWa.url().slice(0, 40)})`);
  await chatWa.close();
  const archivos = await w.evaluate(async () => Promise.all(["llms.txt", "robots.txt", "sitemap.xml"].map(async (f) => { const r = await fetch(`/web/sonrisa-sin-web/${f}`); return [r.status, await r.text()]; })));
  exigir(archivos[0][0] === 200 && /# Sonrisa Sin Web/.test(archivos[0][1]) && /Teléfono y WhatsApp: 099 000 0003/.test(archivos[0][1]), "tiene su resumen para la IA (llms.txt)");
  exigir(archivos[1][0] === 200 && /User-agent: GPTBot\nAllow: \//.test(archivos[1][1]) && /ClaudeBot/.test(archivos[1][1]), "deja leerla a la IA (robots.txt)");
  exigir(archivos[2][0] === 200 && /<loc>[^<]*\/web\/sonrisa-sin-web<\/loc>/.test(archivos[2][1]), "y tiene su mapa del sitio");
  const viejo = await w.evaluate(async () => (await fetch("/w/sonrisa-sin-web/index.html", { redirect: "manual" })).status);
  exigir(viejo === 308 || viejo === 0, `su dirección de antes lleva a la nueva (${viejo})`);
  await w.waitForTimeout(1200);
  await w.screenshot({ path: join(capturas, "6-web-final.png") });
  await p.goto(`${B}/estudio/sonrisa-sin-web/web`);
  exigir(await p.locator("text=/Este mes: 1 visita/").waitFor({ timeout: 15000 }).then(() => true, () => false), "y su visita ya cuenta para el informe del mes");
  await p.screenshot({ path: join(capturas, "6b-estudio-web.png"), fullPage: true });
  await web.close();

  // El panel del cliente (sistema/139): desde su celular cambia su web por partes; se publica al guardar y se deshace.
  const enlacePanel = await p.locator("[data-panel-cliente] a:has-text('como lo ve él')").getAttribute("href");
  exigir(!!enlacePanel && await p.locator("[data-panel-cliente] a:has-text('Mandarle su panel por WhatsApp')").count() === 1, "el estudio le manda su panel por WhatsApp");
  const cel = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const c = await cel.newPage();
  c.on("pageerror", (e) => fallas.push(`error en el panel: ${e.message}`));
  await c.goto(`${B}${enlacePanel}`);
  // El panel es una app con cuatro partes (sistema/155): abre en Inicio, con su informe y atajos.
  exigir(await c.locator("[data-informe-cliente]").waitFor({ timeout: 15000 }).then(() => true, () => false), "el cliente abre su panel sin clave, con su enlace, en Inicio");
  exigir(await c.locator("nav[aria-label='Partes de tu panel (celular)'] a").count() === 4, "en el celular tiene abajo sus cuatro partes");
  await c.locator("[data-atajo=editar]").click();
  // El editor con su web en vivo (sistema/148): edita en borrador, ve su web al lado y publica de una vez.
  const editor = c.locator("[data-editor-cliente]");
  exigir(await editor.waitFor({ timeout: 15000 }).then(() => true, () => false), "«Cambiar textos y fotos» abre el editor");
  exigir(await editor.locator("[data-seccion=servicios]").waitFor({ timeout: 20000 }).then(() => true, () => false), "ve las partes de su web que puede cambiar");
  // Editor visual (sistema/190): en el celular su web queda arriba mientras edita, y cada parte dice qué tiene.
  exigir(await editor.locator("[data-vista-web=arriba]").isVisible() && await editor.locator("[data-panel-campos]").isVisible(), "en el celular ve su web arriba y lo que cambia abajo, a la vez");
  exigir(await editor.locator("[data-resumen]").count() >= 3, "cada parte de la lista dice qué tiene");
  exigir(await editor.locator("select[aria-label='Plantilla']").count() === 0 && await editor.locator("[data-subir]").count() >= 2 && await editor.locator("[data-avance-editor]").count() === 1, "sube y baja sus partes desde la lista y ve cuánto ya es suyo; la plantilla a mano es del estudio");
  const marcoC = c.frameLocator("iframe[title='Tu web en vivo']");
  // Esconder una sección (sistema/191): también el cliente, menos la portada y el cierre. Lo escondido no se edita.
  exigir(!(await editor.locator("[data-seccion=portada] [data-ocultar], [data-seccion=cierre] [data-ocultar]").count()), "la portada y el cierre no se pueden esconder");
  const esconder = editor.locator("[data-secciones] [data-ocultar]").first();
  const idEsc = await esconder.getAttribute("data-ocultar");
  await esconder.click();
  exigir(await editor.locator(`[data-seccion-escondida="${idEsc}"]`).waitFor({ timeout: 8000 }).then(() => true, () => false) && !(await editor.locator(`[data-secciones] [data-seccion="${idEsc}"]`).count()), `esconde «${idEsc}»: pasa a «Escondidas» y ya no hay nada que editar de ella`);
  exigir(await marcoC.locator(`[data-sec="${idEsc}"][data-oculta]`).count() === 1, "y desaparece de su web");
  await editor.locator(`[data-seccion-escondida="${idEsc}"] [data-ocultar]`).click();
  exigir(await editor.locator(`[data-secciones] [data-seccion="${idEsc}"]`).waitFor({ timeout: 8000 }).then(() => true, () => false) && /Todo publicado/.test(await editor.locator("[data-estado-borrador]").innerText()), "al mostrarla de nuevo vuelve a su lugar, sin cambios pendientes");
  // Desde sistema/156 cada cosa se abre sola: el aviso, al final de la lista.
  await editor.locator("[data-elegir-aviso]").click();
  await editor.getByLabel("Aviso", { exact: true }).fill("Cerrado el lunes por feriado");
  // Desde sistema/255 lo que se cambia sube en una hoja: «Listo» la cierra y «Ver la web entera» la deja a pantalla completa.
  await editor.locator("[data-listo-panel]").click();
  await editor.locator("[data-panel-editor=ver]").click();
  exigir(/Cerrado el lunes por feriado/.test(await marcoC.locator("[data-aviso-web]").innerText({ timeout: 10000 }).catch(() => "")), "en el celular toca «Ver mi web» y ya ve el aviso, sin publicar");
  // Tocar una parte de su web abre lo que se edita de ella.
  // Se toca un texto de la sección (su dirección u horario): el mapa es otra página y no avisa del toque.
  await marcoC.locator("[data-sec=ubicacion] p, [data-sec=ubicacion] dt").first().click();
  exigir(await editor.locator("[data-seccion-abierta=ubicacion]").waitFor({ timeout: 8000 }).then(() => true, () => false), "toca su ubicación en la web y se abre para editarla");
  await editor.locator("[data-volver-secciones]").click();
  await editor.locator("[data-seccion=servicios] [data-abrir-parte]").click();
  await editor.getByLabel("Servicio 1", { exact: true }).fill("Limpieza dental");
  await editor.getByLabel("Detalle del servicio 1").fill("Desde USD 30");
  await editor.locator("[data-volver-secciones]").click();
  await editor.locator("[data-seccion=galeria] [data-abrir-parte]").click();
  await editor.locator("input[type=file]").setInputFiles("scripts/pruebas/imagen.png");
  exigir(await editor.locator("[data-panel-editar] img[src*='/img/mw-']").first().waitFor({ timeout: 20000 }).then(() => true, () => false), "sube una foto suya desde el celular");
  exigir(/3 cambios sin publicar/.test(await editor.locator("[data-estado-borrador]").innerText()), "y todo queda en borrador hasta publicar");
  const vista = await (await nav.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await vista.goto(`${B}/web/sonrisa-sin-web`);
  exigir(!(await vista.locator("[data-aviso-web]").count()), "su web todavía no cambió");
  await editor.locator("[data-publicar-cambios]").click();
  exigir(await editor.locator("[data-aviso-editor]:has-text('ya está en tu web')").waitFor({ timeout: 15000 }).then(() => true, () => false), "«Publicar cambios» dice que ya está en su web");
  await vista.reload();
  exigir(/Cerrado el lunes por feriado/.test(await vista.locator("[data-aviso-web]").innerText().catch(() => "")), "y el aviso sale arriba de su web");
  const fotoSuya = await vista.locator("img[src*='/img/mw-']").first().getAttribute("src").catch(() => null);
  const st = fotoSuya ? await vista.evaluate(async (u) => (await fetch(u)).status, fotoSuya) : 0;
  exigir(/Limpieza dental/.test(await vista.locator("main, body").first().innerText()) && st === 200, `y su web ya muestra su servicio y su foto (${st})`);
  await editor.locator("[data-volver-como-estaba]").click();
  exigir(await editor.locator("[data-aviso-editor]:has-text('volvió como estaba')").waitFor({ timeout: 15000 }).then(() => true, () => false), "«Volver a como estaba» deshace lo publicado");
  await vista.reload();
  exigir(!(await vista.locator("[data-aviso-web]").count()), "y su web vuelve a como estaba");
  // Su asistente (sistema/140): lo enciende, le enseña una respuesta y en su web responde con eso y con sus datos.
  await c.locator("nav[aria-label='Partes de tu panel (celular)'] a:has-text('Asistente')").click();
  const panelA = c.locator("section[aria-label='Asistente de tu web']");
  await panelA.locator("input[type=checkbox]").check();
  await panelA.locator("button:has-text('Agregar pregunta')").click();
  await panelA.getByLabel("Pregunta 1", { exact: true }).fill("¿Aceptan tarjeta?");
  await panelA.getByLabel("Respuesta 1", { exact: true }).fill("Sí, aceptamos todas las tarjetas.");
  await panelA.locator("button:has-text('Guardar el asistente')").click();
  exigir(await c.locator("[role=status]:has-text('Ya sale en tu web')").waitFor({ timeout: 15000 }).then(() => true, () => false), "enciende su asistente y le enseña una respuesta");
  const visitante = await (await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1" })).newPage();
  await visitante.goto(`${B}/web/sonrisa-sin-web`);
  await visitante.locator("button[aria-label='Hacer una pregunta']").click();
  const chatV = visitante.locator("[data-asistente]");
  const preguntar = async (q) => { await chatV.getByLabel("Escribe una pregunta").fill(q); await chatV.getByLabel("Enviar").click(); await visitante.waitForTimeout(1200); };
  await preguntar("aceptan tarjeta de crédito?");
  exigir(/Sí, aceptamos todas las tarjetas/.test(await chatV.innerText()), "en su web responde con lo que él le enseñó");
  await preguntar("quiero una cita para el lunes");
  exigir(/wa\.me\/593990000003/.test(await chatV.locator("a[data-escribir-wa]").last().getAttribute("href") ?? ""), "quien quiere una cita va directo a su WhatsApp");
  await preguntar("llevan a domicilio los fines de semana");
  await visitante.waitForTimeout(800);
  await visitante.context().close();
  await c.reload();
  exigir(await c.locator("[data-sin-respuesta]:has-text('llevan a domicilio')").waitFor({ timeout: 15000 }).then(() => true, () => false), "lo que no supo le aparece en su panel para responderlo");
  exigir(await c.evaluate(() => document.documentElement.scrollWidth) <= 392, "el panel cabe en el celular");
  await c.locator("nav[aria-label='Partes de tu panel (celular)'] a:has-text('Reseñas')").click();
  exigir(await c.locator("[data-parte='Pide reseñas en Google'] svg").waitFor({ timeout: 15000 }).then(() => true, () => false), "su panel le da un código QR para pedir reseñas en Google");
  await c.evaluate(() => scrollTo(0, 0));
  await c.screenshot({ path: join(capturas, "7-panel-cliente.png"), fullPage: true });
  await vista.context().close();
  await cel.close();

  // Su dominio propio (sistema/141): el estudio lo anota y su dominio muestra su web, sin nada de Unmake.
  await p.goto(`${B}/estudio/sonrisa-sin-web/web`);
  await p.fill("#campo-dominio", "https://www.ClinicaSonrisa.com/");
  await p.locator("[data-dominio] button:has-text('Usar este dominio')").click();
  exigir(await p.locator("[data-dominio]:has-text('clinicasonrisa.com')").waitFor({ timeout: 15000 }).then(() => true, () => false) && await p.locator("[data-pasos-dominio] li").count() === 5, "anota su dominio y explica cómo conectarlo, paso a paso");
  const porDominio = async (ruta) => { const r = await fetch(`${B}${ruta}`, { headers: { "x-forwarded-host": "www.clinicasonrisa.com" } }); return { s: r.status, t: await r.text() }; };
  const inicio = await porDominio("/");
  exigir(inicio.s === 200 && /Sonrisa Sin Web/.test(inicio.t) && /data-plantilla/.test(inicio.t) && /"url":"https:\/\/clinicasonrisa\.com"/.test(inicio.t), "su dominio muestra su web, con su dirección propia para Google");
  const resumen = await porDominio("/llms.txt");
  exigir(resumen.s === 200 && /Web: https:\/\/clinicasonrisa\.com/.test(resumen.t), "y su resumen para la IA en la raíz de su dominio");
  exigir((await porDominio("/estudio")).s === 404 && (await porDominio("/m/algo")).s === 404, "en su dominio no hay estudio ni nada de Unmake");
  const icono = await porDominio("/web/sonrisa-sin-web/icon");
  exigir(icono.s === 200, "su web tiene su propio ícono");
  await p.goto(`${B}/estudio/clientes/nuevos`);
  if (!(await p.locator("#filtros-iman").count())) await p.click("button[aria-controls=filtros-iman]"); await p.selectOption("select[aria-label='Qué negocios']", "todos");
  const ya = p.locator("li:has-text('Sonrisa Sin Web')");
  exigir((await ya.locator("details[data-estado]").getAttribute("data-estado")) === "cliente", "el prospecto quedó como cliente");
  await ya.locator("button:has-text('Más')").click();
  exigir((await ya.locator("a:has-text('Ver el proyecto')").getAttribute("href")) === "/estudio/sonrisa-sin-web" && (await ya.locator("a:has-text('Ficha del cliente')").count()) === 1, "y desde el prospecto se llega al proyecto y a la ficha");
  await p.goto(`${B}/estudio/clientes`);
  exigir(await p.locator("ul[aria-label=Clientes] a[href='/estudio/cliente/sonrisa-sin-web']").waitFor({ timeout: 15000 }).then(() => true, () => false), "la cartera lo muestra");

  const movil = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, storageState: await ctx.storageState() });
  const m = await movil.newPage();
  await m.goto(`${B}/estudio/clientes/nuevos`);
  await m.waitForSelector("ul[aria-label=Negocios] > li");
  const ancho = await m.evaluate(() => document.documentElement.scrollWidth);
  exigir(ancho <= 392, `en celular no se sale de la pantalla (${ancho}px)`);
  // Orden en celular (sistema/74): la tanda antes que la lista, buscar plegado, tres botones por tarjeta en una fila (el estado va en su propia fila encima, sistema/153).
  exigir(!(await m.locator("section[aria-label='Buscar negocios']").count()) && await m.locator("button:has-text('+ Buscar negocios')").count() === 1, "en celular buscar queda plegado");
  const filas = await m.locator("ul[aria-label=Negocios] > li").first().evaluate((li) => [...li.querySelectorAll("[data-acciones] > :not(details)")].map((x) => Math.round(x.getBoundingClientRect().top)));
  exigir(filas.length === 3 && new Set(filas).size === 1, `cada tarjeta muestra sus tres botones en una sola fila (${filas.join(",")})`);
  exigir(!(await m.locator("select[aria-label='Tipo de web']").isVisible()) && await m.locator("button:has-text('Filtrar')").isVisible(), "los filtros van en «Filtrar»");
  await m.screenshot({ path: join(capturas, "4-celular.png"), fullPage: true });
  for (const ruta of ["/estudio/clientes", "/estudio/cliente/sonrisa-sin-web"]) {
    await m.goto(B + ruta);
    const w = await m.evaluate(() => document.documentElement.scrollWidth);
    exigir(w <= 392, `${ruta} cabe en celular (${w}px)`);
  }
  await m.screenshot({ path: join(capturas, "6-ficha-celular.png"), fullPage: true });
  await movil.close();
} catch (e) {
  fallas.push(`se cortó: ${e.message}`);
  await p.screenshot({ path: join(capturas, "error.png") }).catch(() => {});
} finally {
  await nav.close();
  google.close();
}
console.log(fallas.length ? `\n${fallas.length} fallas:\n- ${fallas.join("\n- ")}` : "\nTodo bien.");
process.exit(fallas.length ? 1 : 0);
