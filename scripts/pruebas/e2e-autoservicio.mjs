// La web que arma el propio negocio (sistema/243), con nube.sh recién levantado. Desde su muestra toca «La quiero» →
// «Armarla yo»: se crea su web en borrador y entra a su guía de siete pasos. Confirma sus datos, sube una foto, elige su
// plan y sube el comprobante de su primer mes. Nada es público hasta que Jay o Luna aprueban el pago: ahí sale en vivo.
// Uso: node scripts/pruebas/e2e-autoservicio.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, devices } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-autoservicio";
const imagen = join(dirname(fileURLToPath(import.meta.url)), "imagen.png");
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 30000) => loc.first().waitFor({ timeout: ms }).then(() => true, () => false);

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 950 } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio/);
  // El autoservicio nace apagado (sistema/255): esta prueba lo enciende, porque prueba ese camino.
  await p.evaluate(() => fetch("/estudio/clientes/empezar", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ autoservicio: true }) }));

  // 0 · Un negocio de prueba con su muestra enviada.
  const muestra = await p.evaluate(async () => {
    const j = (u, m, b) => fetch(u, { method: m, headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json());
    const c = await j("/estudio/clientes/prueba", "POST", { nombre: "Estudio Sola Prueba", rubro: "abogado", telefono: "099 555 0243" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { aprobar: true });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { estado: "contactado" });
    const html = await (await fetch("/estudio/clientes/nuevos?q=Estudio%20Sola")).text();
    return (html.match(/\/m\/estudio-sola-prueba-[a-z0-9]+/) ?? [""])[0];
  });
  exigir(!!muestra, `hay un negocio de prueba con su muestra (${muestra})`);

  // 1 · El negocio, en su celular y sin sesión: «La quiero» abre los dos caminos.
  const cel = await nav.newContext({ ...devices["iPhone 13"] });
  await cel.route("https://wa.me/**", (r) => r.fulfill({ status: 200, body: "whatsapp falso" }));
  const c = await cel.newPage();
  c.on("pageerror", (e) => fallas.push(`error en el celular: ${e.message}`));
  await c.goto(`${B}${muestra}`);
  await c.locator("[data-saludo]").click({ timeout: 3000 }).catch(() => {});
  await c.waitForTimeout(800);
  await c.locator("[data-la-quiero]").click();
  exigir(await espera(c.locator("[data-caminos]")), "«La quiero» abre los dos caminos");
  const tCaminos = await c.locator("[data-caminos]").innerText();
  exigir(/Armarla yo/.test(tCaminos) && /desde USD 20 al mes/.test(tCaminos) && /Que me la dejen lista/.test(tCaminos) && /USD 400/.test(tCaminos), "armarla él (desde USD 20 al mes) o que se la dejemos lista (USD 400)");
  await c.screenshot({ path: join(capturas, "1-caminos-celular.png") });
  await Promise.all([c.waitForURL(/\/portal\/[a-z0-9-]+\/mi-web\?t=/, { timeout: 60000 }), c.locator("[data-armarla]").click()]);
  const panel = c.url();
  const id = panel.match(/\/portal\/([a-z0-9-]+)\//)[1];
  exigir(await espera(c.locator("[data-recorrido][data-paso=nombre]")), `«Armarla yo» crea su web y lo lleva a su guía, en el primer paso (${id})`);
  exigir(/Paso 1 de 7/.test(await c.locator("[data-avance]").innerText()), "son siete pasos y va en el primero");
  exigir((await fetch(`${B}/web/${id}`)).status === 404, "su web todavía no es pública");
  const otra = await c.evaluate(async (u) => (await (await fetch(`${u}/empezar`, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" })).json()).panel, `${B}${muestra}`);
  exigir(otra === panel, "si vuelve a tocar «Armarla yo», llega a la misma guía (no se crea otra web)");

  // 2 · Paso a paso. Cada uno guarda lo suyo y pasa al siguiente.
  const seguir = () => c.locator("[data-seguir]").click();
  const enPaso = (x) => espera(c.locator(`[data-recorrido][data-paso=${x}]`));
  await c.locator("[data-campo=nombre]").fill("Vega y Asociados");
  await c.locator("[data-campo=bajada]").fill("Abogados de familia que explican sin enredos.");
  await seguir();
  exigir(await enPaso("contacto") && /Nombre: guardado/.test(await c.locator("[role=status]").first().innerText()), "nombre: guarda y pasa a contacto");
  await c.locator("[data-campo=telefono]").fill("");
  await seguir();
  exigir(await espera(c.locator("[role=alert]:has-text('tu WhatsApp')")) && await c.locator("[data-recorrido][data-paso=contacto]").count() === 1, "sin WhatsApp no avanza, y dice por qué");
  await c.locator("[data-campo=telefono]").fill("099 555 0243");
  await c.locator("[data-campo=direccion]").fill("Av. Solano 1-23 y Remigio Crespo");
  await seguir();
  exigir(await enPaso("horario"), "contacto: guarda y pasa a horario");
  exigir(await c.evaluate(() => scrollY) < 40, "al cambiar de paso la guía queda arriba (no salta a la vista previa)");
  await c.locator("[data-campo=dias-0]").fill("Lunes a viernes");
  await c.locator("[data-campo=horas-0]").fill("9:00 – 18:00");
  await c.waitForTimeout(900);
  await c.screenshot({ path: join(capturas, "2-horario-celular.png"), fullPage: true });
  await seguir();
  if (!(await enPaso("servicios"))) console.log("  aviso:", await c.locator("[role=alert]").allInnerTexts());
  exigir(await enPaso("servicios"), "horario: guarda y pasa a servicios");
  await c.locator("[data-campo=servicio-0]").fill("Divorcios de mutuo acuerdo");
  await seguir();
  exigir(await enPaso("fotos"), "servicios: guarda y pasa a fotos");
  await c.locator("[data-subir-fotos]").setInputFiles(imagen);
  exigir(await espera(c.locator("[data-recorrido] li:has-text('Portada') img[src*='/img/mw-']")), "sube una foto suya y queda de portada");
  await seguir();
  exigir(await enPaso("color"), "fotos: guarda y pasa a color");
  await seguir();
  exigir(await enPaso("plan"), "color: se puede dejar como está, y pasa a publicar");

  // 3 · Elige su plan y paga su primer mes.
  exigir(await c.locator("[role=radio]").count() === 4 && await c.locator("[data-plan=tienda]").isDisabled(), "ve los cuatro planes; Tienda todavía no se puede elegir");
  exigir(/Reuniones agendadas/.test(await c.locator("[data-plan=negocio]").innerText()) && /primera reunión/.test(await c.locator("[data-plan=atencion]").innerText()), "cada plan se explica con las palabras de su rubro (sistema/253)");
  await c.locator("[data-plan=presencia]").click();
  exigir(await espera(c.locator("[data-plan=presencia][data-elegido=si]")) && /USD 23,00/.test(await c.locator("[data-primer-mes]").innerText()), "elige Presencia: su primer mes son USD 23,00 con IVA");
  await c.screenshot({ path: join(capturas, "3-plan-celular.png"), fullPage: true });
  // En la computadora, la misma guía con su web al lado.
  const compu = await nav.newContext({ viewport: { width: 1440, height: 950 } });
  const d = await compu.newPage();
  d.on("pageerror", (e) => fallas.push(`error en la compu: ${e.message}`));
  await d.goto(panel);
  await espera(d.locator("[data-recorrido][data-paso=plan]"));
  await d.locator("[data-ir-paso=servicios]").click();
  exigir(await espera(d.locator("[data-recorrido][data-paso=servicios]")) && await d.locator("[data-campo=servicio-0]").inputValue() === "Divorcios de mutuo acuerdo", "puede volver a un paso ya hecho, y ahí está lo que guardó");
  exigir(await d.frameLocator("[data-vista-recorrido]").locator("text=Vega y Asociados").first().waitFor({ timeout: 30000 }).then(() => true, () => false), "su web al lado ya dice su nombre");
  await d.waitForTimeout(1200);
  await d.screenshot({ path: join(capturas, "4-guia-compu.png") });
  await compu.close();

  await c.locator("[data-subir-comprobante]").setInputFiles(imagen);
  exigir(await espera(c.locator("[data-espera-pago]")) && /Lista/.test(await c.locator("[data-avance]").innerText()), "sube su comprobante y queda esperando la confirmación");
  await c.screenshot({ path: join(capturas, "5-lista-celular.png") });
  exigir((await fetch(`${B}/web/${id}`)).status === 404, "con el comprobante subido, su web sigue sin ser pública");
  await c.reload();
  exigir(await espera(c.locator("[data-espera-pago]")), "si recarga, sigue viendo que espera la confirmación");
  await c.locator("[data-seguir-editando]").click();
  exigir(await espera(c.locator("[data-editor-cliente] [data-publicar-cambios]")) && /Todo guardado|Guardar \d+ cambio/.test(await c.locator("[data-publicar-cambios]").innerText()), "mientras espera puede seguir mejorándola en el editor, que guarda sin publicar");

  // 4 · En el estudio: no entra a «Cobrar» (no paga la web); sale en «Cuidar» con su comprobante y «Aprobar y publicar».
  await p.goto(`${B}/estudio/clientes/hoy?paso=cobrar`);
  await espera(p.locator("section[aria-label=Cobrar], [data-paso=cobrar]"));
  exigir(await p.locator("[data-cobrar]", { hasText: /Estudio Sola Prueba|Vega y Asociados/ }).count() === 0, "quien arma su web no aparece en «Cobrar»");
  const ahora = p.locator("section[aria-label='Ahora mismo']");
  exigir(!(await ahora.count()) || (!/Cobrarle/.test(await ahora.innerText()) && await ahora.locator("[data-ver-guia]").count() >= 1), "y en «Ahora mismo» no dice «Cobrarle»: lleva a ver cómo va");
  await p.goto(`${B}/estudio/clientes/hoy?paso=cuidar`);
  const fila = p.locator(`[data-cliente-cuidado="${id}"]`);
  exigir(await espera(fila.locator("[data-tarea=publicar]")) && /pagó su primer mes · USD 23,00/.test(await fila.innerText()) && /7 de 7 pasos/.test(await fila.locator("[data-avance-guia]").innerText()), "en «Cuidar» se ve que armó su web y pagó su primer mes");
  exigir(await fila.locator("[data-ver-comprobante]").count() === 1, "con su comprobante a la mano");
  await p.screenshot({ path: join(capturas, "6-cuidar-estudio.png") });
  await fila.locator("[data-aprobar-publicar]").click();
  await fila.locator("button:has-text('Aprobar y publicar')").click();
  const lista = p.locator(`[data-recien-publicada="${id}"]`);
  exigir(await espera(lista) && new RegExp(`/portal/${id}/mi-web\\?t=`).test(await lista.innerText()), "al aprobar, su web sale en vivo y queda el mensaje con su web y su panel");
  exigir(await lista.locator("[data-mandar-enlace]").count() === 1, "con el botón para mandárselo por WhatsApp");
  await p.screenshot({ path: join(capturas, "7-publicada-estudio.png") });

  // 5 · Ya es pública, y su panel es el de siempre.
  const html = await (await fetch(`${B}/web/${id}`)).text();
  exigir(/Vega y Asociados/.test(html) && /Divorcios de mutuo acuerdo/.test(html), "su web ya es pública, con lo que él escribió");
  await c.goto(panel);
  exigir(await espera(c.locator("header:has-text('Vega y Asociados')")) && await c.locator("[data-recorrido]").count() === 0, "su enlace ahora abre su panel de siempre");
  const r = await c.evaluate(async (u) => { const x = await fetch(`${u}/empezar`, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }); return { s: x.status, j: await x.json() }; }, `${B}${muestra}`);
  exigir(r.s === 409 && /ya está en línea/.test(r.j.error ?? "") && !r.j.panel, "con la web en línea, su muestra ya no abre su panel");
  await p.goto(`${B}/estudio/clientes/hoy?paso=cuidar`);
  exigir(await p.locator(`[data-cliente-cuidado="${id}"] [data-tarea=publicar]`).count() === 0, "y deja de salir como «por publicar»");
  await cel.close();
} finally { await nav.close(); }
console.log(fallas.length ? `\nFallas (${fallas.length}):\n- ${fallas.join("\n- ")}` : "\nTodo bien.");
process.exit(fallas.length ? 1 : 0);
