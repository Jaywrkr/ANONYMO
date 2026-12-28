// Hoy (sistema/144), con nube.sh recién levantado: el recorrido entero de una venta en una sola pantalla.
// Negocio de prueba → Revisar (A) → Enviar → el negocio toca «La quiero» → Cobrar → «Ya pagó» crea su web → Publicar → su panel.
// Uso: node scripts/pruebas/e2e-hoy.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-hoy";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 20000) => loc.waitFor({ timeout: ms }).then(() => true, () => false);

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1360, height: 950 } });
  await ctx.route("https://wa.me/**", (r) => r.fulfill({ status: 200, body: "whatsapp falso" }));
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="luna"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-luna"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);

  // Clientes abre en Hoy.
  await p.click("aside nav >> a:has-text('Clientes')");
  await p.waitForURL(/clientes\/hoy/);
  exigir(await espera(p.locator("nav[aria-label='Pasos de hoy'] [data-paso]").first()) && await p.locator("nav[aria-label='Pasos de hoy'] [data-paso]").count() === 5, "Clientes abre en Hoy, con sus cinco pasos (los cuatro de vender y Cuidar)");

  // Un negocio de prueba.
  // Desde sistema/146 se crea en el paso a paso; aquí se crea y se vuelve a Hoy para recorrerlo desde ahí.
  await p.goto(`${B}/estudio/clientes/guia`);
  await p.getByLabel("Nombre del negocio de prueba").fill("Barberia Hoy Prueba");
  await p.getByLabel("Tu WhatsApp").fill("099 555 0001");
  await p.click("[data-guia-crear]");
  await p.waitForURL(/guia\?id=/);

  // 1 · Revisar: abre solo en ese paso, la muestra grande, y A la aprueba.
  await p.goto(`${B}/estudio/clientes/hoy`);
  exigir(await espera(p.locator("[data-revisar]")) && await p.locator("[data-paso=revisar][aria-current=step]").count() === 1, "sin nadie por cobrar, Hoy abre en «Revisar»");
  exigir(/Barberia Hoy Prueba/.test(await p.locator("[data-revisar] h2").innerText()), "la prueba va primero");
  exigir(/previa=1/.test(await p.locator("[data-revisar] iframe").getAttribute("src") ?? ""), "la muestra se ve sin la cortina de entrada");
  await p.screenshot({ path: join(capturas, "1-revisar.png") });
  await p.keyboard.press("a");
  exigir(await espera(p.locator("[role=status]:has-text('queda lista para enviar')")), "la tecla A la aprueba y lo dice");

  // 2 · Enviar.
  await p.click("[data-paso=enviar]");
  await p.waitForURL(/paso=enviar/);
  exigir(await espera(p.locator("article h2", { hasText: "Barberia Hoy Prueba" })), "aparece en «Enviar»");
  const [wa] = await Promise.all([ctx.waitForEvent("page"), p.locator("a:has-text('Enviar por WhatsApp')").click()]);
  await wa.close();
  exigir(await espera(p.locator("[role=status]:has-text('Enviado')")), "enviar lo marca y sigue");
  const muestra = await p.evaluate(async () => {
    const r = await fetch("/estudio/clientes/hoy?paso=enviar"); return r.ok;
  });
  exigir(muestra, "la pantalla sigue respondiendo");

  // El negocio abre su muestra y toca «La quiero» (desde otro celular, sin sesión).
  const lista = await p.evaluate(async () => (await (await fetch("/estudio/clientes/ahora", { cache: "no-store" })).json()));
  void lista;
  const enlace = await p.evaluate(async () => {
    const html = await (await fetch("/estudio/clientes/nuevos?q=Barberia%20Hoy")).text();
    return (html.match(/\/m\/barberia-hoy-prueba-[a-z0-9]+/) ?? [""])[0];
  });
  exigir(!!enlace, `se encuentra el enlace de su muestra (${enlace})`);
  // La tarjeta de WhatsApp (sistema/145): su nombre en el título y una imagen hecha para él.
  const html = await (await fetch(`${B}${enlace}`)).text();
  exigir(/og:title" content="Barberia Hoy Prueba: así podría verse su web"/.test(html) && /og:image" content="[^"]*\/opengraph-image/.test(html), "la vista previa de WhatsApp lleva su nombre y su imagen");
  const img = await fetch(`${B}${enlace}/opengraph-image`);
  exigir(img.status === 200 && (img.headers.get("content-type") ?? "").includes("image/png"), "la imagen con su nombre se genera");
  const cel = await nav.newContext({ ...devices["iPhone 13"] });
  const c = await cel.newPage();
  await c.goto(`${B}${enlace}`);
  await c.waitForTimeout(1200);
  await c.evaluate(async (u) => { await fetch(`${u}/vista`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ accion: "quiere" }) }); }, enlace);
  await cel.close();

  // 3 · Cobrar: Hoy abre aquí sola, porque es plata esperando.
  await p.goto(`${B}/estudio/clientes/hoy`);
  const cobro = p.locator("[data-cobrar]", { hasText: "Barberia Hoy Prueba" });
  exigir(await espera(cobro) && await p.locator("[data-paso=cobrar][aria-current=step]").count() === 1, "quien tocó «La quiero» abre Hoy en «Cobrar»");
  const href = await cobro.locator("[data-escribir-pago]").getAttribute("href");
  exigir(/wa\.me\/593995550001/.test(href ?? "") && /transferencia/.test(decodeURIComponent(href ?? "")) && /Luna · Unmake/.test(decodeURIComponent(href ?? "")), "el mensaje de pago va a su WhatsApp, habla de la transferencia y lo firma Luna");
  exigir(/\/pagar\/barberia-hoy-prueba-/.test(decodeURIComponent(href ?? "")), "y lleva el enlace a su página de pago");
  await p.screenshot({ path: join(capturas, "3-cobrar.png") });
  const [wa2] = await Promise.all([ctx.waitForEvent("page"), cobro.locator("[data-escribir-pago]").click()]);
  await wa2.close();
  exigir(await espera(cobro.locator("[role=status]:has-text('Cuando pague')")), "escribirle queda anotado y dice qué sigue");
  // Pago por transferencia (sistema/159): el negocio sube su comprobante desde su propuesta y el estudio lo aprueba.
  const cel2 = await nav.newContext({ ...devices["iPhone 13"] });
  const prop = await cel2.newPage();
  await prop.goto(`${B}${enlace.replace("/m/", "/pagar/")}`);
  exigir(await espera(prop.locator("[data-pagar]")) && /Cuenta de ahorros/.test(await prop.locator("[data-datos-cuenta]").innerText()) && /230,00/.test(await prop.locator("[data-pagar]").innerText()), "su página de pago muestra el monto con IVA y la cuenta para transferir");
  exigir(await prop.locator("[data-copiar-cuenta]").count() === 1, "con un botón para copiar los datos");
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  await prop.locator("[data-subir-comprobante]").setInputFiles({ name: "comprobante.png", mimeType: "image/png", buffer: png });
  exigir(await espera(prop.locator("[data-comprobante-enviado]")), "sube la foto del comprobante y le dice que lo revisamos");
  await prop.screenshot({ path: join(capturas, "3b-propuesta-pagar.png"), fullPage: true });
  await cel2.close();
  await p.reload();
  exigir(await espera(cobro.locator("[data-comprobante]")), "en Cobrar aparece «Subió su comprobante»");
  const ver = await p.evaluate(async (u) => { const r = await fetch(u); return { s: r.status, t: r.headers.get("content-type") }; }, await cobro.locator("[data-ver-comprobante]").getAttribute("href"));
  exigir(ver.s === 200 && ver.t === "image/png", "y el comprobante se puede ver desde el estudio");
  exigir((await cobro.locator("[data-ya-pago]").innerText()).includes("Aprobar pago"), "el botón dice «Aprobar pago»");
  await p.screenshot({ path: join(capturas, "3c-cobrar-comprobante.png") });
  await cobro.locator("[data-ya-pago]").click();
  exigir(await espera(cobro.locator("[data-registrar-pago]")) && (await cobro.locator("[data-monto]").inputValue()) === "230,00", "«Aprobar pago» pide el monto que llegó, ya escrito con el anticipo con IVA (USD 230)");
  // Llegó menos: queda como abono y no arranca el trabajo (sistema/159).
  await cobro.locator("[data-monto]").fill("100");
  exigir(await espera(cobro.locator("[data-falta]:has-text('130,00')")) && (await cobro.locator("[data-confirmar-pago]").innerText()).includes("Anotar abono"), "si llegó menos, avisa cuánto falta antes de confirmar");
  await cobro.locator("[data-nota]").fill("Pichincha ref 1");
  await cobro.locator("[data-confirmar-pago]").click();
  exigir(await espera(cobro.locator("[role=status]:has-text('Abono anotado. Faltan USD 130,00')")), "el abono se anota y sigue en Cobrar");
  await cobro.locator("[data-ya-pago]").click();
  exigir((await cobro.locator("[data-monto]").inputValue()) === "130,00", "y la próxima vez pide solo lo que falta");
  await cobro.locator("[data-confirmar-pago]").click();
  exigir(await espera(p.locator("[role=status]:has-text('Su web ya está creada')"), 60000) && await p.locator("[role=status] a:has-text('Revisarla y publicarla')").isVisible(), "al confirmar el pago se crea su web, sin pedido ni Atlas");

  // 4 · Publicar.
  await p.goto(`${B}/estudio/clientes/hoy`);
  const pub = p.locator("[data-publicar]", { hasText: "Barberia Hoy Prueba" });
  exigir(await espera(pub) && await p.locator("[data-paso=publicar][aria-current=step]").count() === 1, "lo pagado abre Hoy en «Publicar»");
  await p.waitForTimeout(1500);
  await p.screenshot({ path: join(capturas, "4-publicar.png") });
  // El saldo (sistema/159): se confirma con el monto antes de publicar.
  exigir(/Saldo por cobrar: USD 230,00/.test(await pub.locator("[data-saldo]").innerText()), "Publicar muestra el saldo por cobrar (USD 230 con IVA)");
  await pub.locator("[data-registrar-saldo]").click();
  await pub.locator("[data-confirmar-pago]").click();
  exigir(await espera(pub.locator("[role=status]:has-text('Saldo pagado')")) && /pagada completa/.test(await pub.locator("[data-saldo]").innerText()), "confirmar el saldo deja la web pagada completa");
  // La nota de calidad (sistema/165): se ve antes de publicar; si hay algo grave, pide «Publicar igual».
  const nota = await pub.locator("[data-calidad]").getAttribute("data-calidad");
  exigir(nota !== null && Number(nota) >= 0 && Number(nota) <= 10 && /\/10/.test(await pub.locator("[data-calidad]").innerText()), `Publicar muestra la nota de calidad (${nota}/10) y lo que falta`);
  if (await pub.locator("[data-publicar-igual]").count()) {
    exigir(await pub.locator("[data-publicar-web]").isDisabled(), "con algo grave, «Publicar» espera a que lo arregles o decidas publicar igual");
    await pub.locator("[data-publicar-igual]").click();
  }
  await pub.locator("[data-publicar-web]").click();
  exigir(await espera(pub.locator("[data-mandar-panel]"), 30000), "publicar la pone en vivo y deja listo el mensaje con su panel");
  const panel = decodeURIComponent(await pub.locator("[data-mandar-panel]").getAttribute("href") ?? "");
  exigir(/wa\.me\/593995550001\?text=/.test(panel) && /mi-web\?t=/.test(panel) && /\/web\//.test(panel), "el mensaje lleva su web y su panel");
  const web = panel.match(/https?:\/\/\S+\/web\/[a-z0-9-]+/)?.[0];
  const v = await (await nav.newContext()).newPage();
  const r = await v.goto(web);
  exigir(r?.status() === 200 && await v.locator("h1").count() > 0, `su web está en vivo (${web})`);
  await v.context().close();
  // Su muestra traía Turnos, así que su web nace con Negocio (sistema/242). Lo que sigue se prueba con Atención y sube después.
  await p.goto(`${B}/estudio/${web.split("/web/")[1]}/web`);
  await p.selectOption("#plan-web", "atencion");
  await p.click("button[name=accion][value=plan]");
  await p.waitForTimeout(2500);

  // La mensualidad por transferencia (sistema/159): el servidor de prueba vive el 3 de mayo de 2027, así que ya le toca.
  const urlPanel = panel.match(/https?:\/\/\S+\/mi-web\?t=[A-Za-z0-9_-]+/)?.[0];
  const cli = await (await nav.newContext({ ...devices["iPhone 13"] })).newPage();
  await cli.goto(urlPanel);
  exigir(await espera(cli.locator("[data-pagar-mensualidad]")), "su panel le muestra la mensualidad pendiente con la cuenta");
  // Arreglos del recorrido (sistema/167): el asistente sale encendido, Google tiene su botón y no hay porcentaje.
  exigir(!(await cli.locator("[data-punto=asistente][data-ok=false]").count()), "su asistente salió encendido al publicar");
  exigir(/google\.com\/maps/.test(await cli.locator("[data-punto=en-google] [data-accion-externa]").getAttribute("href") ?? ""), "«Tu web en tu perfil de Google» tiene el botón para abrir su perfil");
  exigir(!/\d+ %/.test(await cli.locator("[data-salud]").innerText()), "y «Tu web, al día» dice cuántas cosas faltan, sin porcentaje");
  // Los primeros días (sistema/172): sin visitas todavía, en vez de ceros, cómo buscarse en Google y su web como la ven.
  const primeros = cli.locator("[data-primeros-dias]");
  exigir(await espera(primeros) && /google\.com\/search\?q=Barberia/i.test(await primeros.locator("a:has-text('Buscar en Google')").getAttribute("href") ?? ""), "recién publicada, su panel le dice cómo buscarse en Google");
  exigir(/\/web\//.test(await primeros.locator("iframe").getAttribute("src") ?? "") && !(await cli.locator("[data-cifra=Visitas]").count()), "y le muestra su web como la ven sus clientes, sin ceros sueltos");
  exigir(/en línea\. Ahora, que te encuentren/.test(await cli.locator("[data-frase-mes]").innerText()), "con una frase que le dice qué sigue");
  await primeros.scrollIntoViewIfNeeded(); await cli.waitForTimeout(1500);
  await cli.screenshot({ path: join(capturas, "5a-panel-primeros-dias.png") });
  const urlWebCli = panel.match(/https?:\/\/\S+\/web\/[a-z0-9_-]+/)?.[0];
  const og = urlWebCli ? await fetch(`${urlWebCli}/opengraph-image`) : undefined;
  exigir(og?.status === 200 && og.headers.get("content-type") === "image/png", "su web tiene su propia tarjeta para WhatsApp");
  await cli.locator("[data-pagar-mensualidad] [data-subir-comprobante]").setInputFiles({ name: "mes.png", mimeType: "image/png", buffer: png });
  exigir(await espera(cli.locator("[data-pagar-mensualidad] [data-comprobante-enviado]")), "sube el comprobante de su mensualidad desde su panel");
  await cli.screenshot({ path: join(capturas, "5b-panel-mensualidad.png") });
  await cli.context().close();
  await p.goto(`${B}/estudio/clientes/hoy?paso=cuidar`);
  const mes = p.locator("[data-tarea=mensualidad]", { has: p.locator("[data-comprobante]") }).first();
  exigir(await espera(mes) && (await mes.locator("[data-ya-pago]").innerText()).includes("Aprobar pago"), "en Cuidar sale con su comprobante y «Aprobar pago»");
  await mes.scrollIntoViewIfNeeded();
  await p.screenshot({ path: join(capturas, "5c-cuidar-comprobante.png") });
  await mes.locator("[data-ya-pago]").click();
  // Cuántos meses debe depende del día en que corre la prueba (se publica hoy; el servidor vive el 3 de mayo de 2027):
  // lo que no cambia es que son meses enteros de USD 34,50 (Atención con IVA).
  await espera(mes.locator("[data-registrar-pago]"));
  const debe = await mes.locator("[data-monto]").inputValue();
  const meses = Number(debe.replace(",", ".")) / 34.5;
  exigir(Number.isInteger(meses) && meses >= 1, `aprobarla pide el monto (${meses} meses de USD 34,50: ${debe})`);
  await mes.locator("[data-confirmar-pago]").click();
  exigir(await espera(p.locator(`[data-cuidar] [role=status]:has-text('pagó USD ${debe}')`)), "aprobarlo anota el pago con su monto");

  // Cobros (sistema/159): todo lo que entró, con su monto, y para el contador.
  const mesHoy = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Guayaquil", year: "numeric", month: "2-digit" }).format(new Date());
  await p.goto(`${B}/estudio/clientes/cobros?mes=${mesHoy}`);
  exigir(await espera(p.locator("[data-cobros-resumen]")), "Cobros abre con el resumen");
  const filas = await p.locator("[data-recibidos] tbody tr", { hasText: "Barberia Hoy Prueba" }).allInnerTexts();
  exigir(filas.some((f) => /Mensualidad/.test(f) && (f.includes(debe) || /34,50/.test(f))), "las mensualidades aprobadas salen en lo que entró");
  await p.screenshot({ path: join(capturas, "6-cobros.png"), fullPage: true });
  const csv = await p.evaluate(async (u) => (await fetch(u)).text(), `/estudio/clientes/cobros/csv?mes=${mesHoy}`);
  exigir(/Fecha;Cliente;Concepto/.test(csv) && /Barberia Hoy Prueba;Anticipo de la web;50 % para empezar;100,00/.test(csv) && /Pichincha ref 1/.test(csv) && /Saldo de la web/.test(csv), "el CSV del mes tiene el abono, el resto del anticipo y el saldo, con su referencia");

  // SEO (sistema/161): una sola dirección oficial y los dos pasos de Google en Cuidar, una vez por web.
  const htmlWeb = await (await fetch(web)).text();
  exigir(new RegExp(`rel="canonical" href="${web.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`).test(htmlWeb), "su web dice cuál es su dirección oficial (canonical)");
  exigir(/"@type":"[A-Za-z]*(LocalBusiness|Store|Barber|Hair|Beauty|Dent|Medical|Restaurant|Professional)/.test(htmlWeb) || /application\/ld\+json/.test(htmlWeb), "y lleva los datos del negocio para Google");
  // Aviso de privacidad (sistema/163): al pie de su web, con su nombre.
  exigir(/data-privacidad/.test(htmlWeb) && /Barberia Hoy Prueba es responsable de los datos/.test(htmlWeb.replace(/<!-- -->/g, "")), "su web lleva el aviso de privacidad con el nombre del negocio");
  await p.goto(`${B}/estudio/clientes/hoy?paso=cuidar`);
  const suya = () => p.locator("[data-cliente-cuidado]", { hasText: "Barberia Hoy Prueba" });
  const g = suya().locator("[data-tarea=google]", { hasText: "Avisar a Google" });
  exigir(await espera(g) && /sitemap\.xml/.test(await g.innerText()) && /search-console/.test(await g.locator("[data-enlace-externo]").getAttribute("href") ?? ""), "Cuidar pide avisar a Google con su sitemap y el enlace a Search Console");
  const perfil = suya().locator("[data-tarea=google]", { hasText: "Su web en su perfil de Google" });
  exigir(await espera(perfil) && /Editar perfil/.test(decodeURIComponent(await perfil.locator("[data-mandar]").getAttribute("href") ?? "")), "y mandarle al cliente cómo poner su web en su perfil de Google");
  await p.screenshot({ path: join(capturas, "7-google.png"), fullPage: true });
  await g.locator("[data-ya-esta]").click();
  await espera(p.locator("[data-cuidar] [role=status]:has-text('Anotado')"));
  await perfil.locator("[data-ya-esta]").click();
  await p.waitForTimeout(1500);
  await p.reload();
  await espera(p.locator("[data-cuidar]"));
  exigir(!(await suya().locator("[data-tarea=google]").count()), "hechos los dos, no vuelven a salir");
  const cli2 = await (await nav.newContext()).newPage();
  await cli2.goto(urlPanel);
  await espera(cli2.locator("[data-salud]"));
  exigir(await cli2.locator("[data-punto=en-google][data-ok=true]").count() === 1, "y su panel le muestra que ya está registrada en Google y en su perfil");
  await cli2.context().close();

  // Plan Pro (sistema/162): la IA propone la respuesta a lo que el asistente no supo; el cliente la revisa y la guarda.
  const idWeb = web.split("/web/")[1];
  // Lo pregunta un visitante cualquiera (sin la sesión del estudio, que no cuenta).
  const asis = await (await nav.newContext({ ...devices["iPhone 13"] })).newPage();
  await asis.goto(web);
  await asis.evaluate(async (u) => { await fetch(u, { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify({ e: "sin-respuesta", p: "inicio", q: "¿Atienden con cita previa?" }) }); }, `/w/${idWeb}/_registro`);
  await asis.goto(`${urlPanel}&ver=asistente`);
  exigir(await espera(asis.locator("[data-sin-respuesta]:has-text('Atienden con cita previa')")) && await asis.locator("[data-pro-propone]").count() === 1 && !(await asis.locator("[data-proponer]").count()), "en Atención ve lo que no supo y que Negocio se lo propone");
  await p.goto(`${B}/estudio/${idWeb}/web`);
  await p.selectOption("#plan-web", "negocio");
  await p.click("button[name=accion][value=plan]");
  await p.waitForTimeout(2500);
  await asis.reload();
  await asis.locator("[data-sin-respuesta] [data-proponer]").first().click();
  exigir(await espera(asis.locator("[data-aviso-ia]:has-text('Propuesta lista')")), "con Negocio, «Que la IA la proponga» la escribe");
  exigir((await asis.locator("textarea[aria-label^='Respuesta']").last().inputValue()).includes("cita previa"), "y queda escrita para revisarla");
  await asis.screenshot({ path: join(capturas, "8-ia-propone.png"), fullPage: true });
  await asis.locator("[data-guardar-asistente]").click();
  await asis.waitForTimeout(2500);
  await asis.reload();
  exigir(!(await asis.locator("[data-sin-respuesta]:has-text('Atienden con cita previa')").count()), "al guardarla, la pregunta ya tiene respuesta");
  await asis.context().close();

  // El proyecto en una pantalla (sistema/176): tocarlo en la barra lleva a todo lo suyo; cobros y cliente sin buscar enlaces.
  await p.goto(`${B}/estudio/${idWeb}`);
  await p.waitForURL(/\/web/);
  exigir(await espera(p.locator("[data-cobro-proyecto]")) && /Web: pagó USD/.test(await p.locator("[data-resumen-cobro]").innerText()), "el proyecto muestra cuánto pagó de su web");
  exigir(await p.locator("[data-cliente-web]").count() === 1 && await p.locator("[data-whatsapp-cliente]").count() === 1, "y el cliente con su WhatsApp a la vista");
  exigir(!(await p.locator("text=Notas, archivos y marca del proyecto").count()), "ya no hay que buscar «Notas, archivos y marca»");
  exigir(await p.locator("[data-ir-informe]").evaluate((a) => getComputedStyle(a).textDecorationLine !== "underline" && a.getBoundingClientRect().height >= 40), "«Ver el informe» es un botón, no un enlace subrayado");
  await p.screenshot({ path: join(capturas, "9-proyecto-web.png"), fullPage: true });

  // Enlace nuevo del panel (sistema/164): el anterior deja de servir.
  await p.goto(`${B}/estudio/${idWeb}/web`);
  await p.locator("[data-nuevo-enlace] summary").click();
  await p.locator("[data-nuevo-enlace] button").click();
  await p.waitForURL(/ok=/);
  const viejo = await (await nav.newContext()).newPage();
  await viejo.goto(urlPanel);
  exigir(!(await viejo.locator("[data-salud]").count()) && !(await viejo.locator("[data-asistente]").count()), "con un enlace nuevo, el panel viejo ya no abre");
  await viejo.context().close();
  const nuevoPanel = await p.locator("[data-panel-cliente] a[href*='/portal/']").getAttribute("href");
  exigir(!!nuevoPanel && !urlPanel.endsWith(nuevoPanel.split("t=")[1] ?? "x"), "y el estudio ya muestra el enlace nuevo");

  // Ya no queda nada por hacer con ella.
  await p.goto(`${B}/estudio/clientes/hoy?paso=publicar`);
  exigir(!(await p.locator("[data-publicar]", { hasText: "Barberia Hoy Prueba" }).count()), "una vez publicada, sale de Hoy");

  // En celular cabe.
  const m = await (await nav.newContext({ ...devices["iPhone 13"], storageState: await ctx.storageState() })).newPage();
  await m.goto(`${B}/estudio/clientes/hoy?paso=revisar`);
  await m.waitForSelector("nav[aria-label='Pasos de hoy']");
  exigir(await m.evaluate(() => document.documentElement.scrollWidth) <= 392, "Hoy cabe en el celular");
  await m.screenshot({ path: join(capturas, "5-celular.png") });
  await m.context().close();
} catch (x) {
  fallas.push(`la prueba se cayó: ${x.message}`);
  console.log(`✗ la prueba se cayó: ${x.message}`);
}
await nav.close();
if (fallas.length) { console.log(`\n${fallas.length} fallas:\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
