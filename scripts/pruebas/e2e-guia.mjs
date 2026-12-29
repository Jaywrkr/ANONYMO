// El paso a paso (sistema/146), con nube.sh recién levantado: de crear un negocio de prueba a su web entregada,
// todo desde una sola pantalla. El «La quiero» lo toca Jay en su muestra con su sesión del estudio abierta: en una prueba cuenta.
// Uso: node scripts/pruebas/e2e-guia.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-guia";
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
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);

  // 0 · Desde Hoy se entra al paso a paso.
  await p.goto(`${B}/estudio/clientes/hoy`);
  await p.click("[data-probar-guia]");
  await p.waitForURL(/clientes\/guia$/);
  exigir(await espera(p.locator("[data-guia=crear]")), "«Probar con un negocio de prueba» abre el paso 1: crearlo");
  // El sector es una lista cerrada, no un texto libre.
  exigir(await p.locator("select[aria-label=Sector]").count() === 1 && await p.locator("input[aria-label=Rubro]").count() === 0, "el sector se elige de una lista");
  const malo = await p.evaluate(async () => (await fetch("/estudio/clientes/prueba", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ nombre: "Tienda X", rubro: "rropa", telefono: "099 555 0001" }) })).status);
  exigir(malo === 400, "un sector que no está en la lista no entra");
  await p.getByLabel("Nombre del negocio de prueba").fill("Barberia Guia Prueba");
  await p.selectOption("select[aria-label=Sector]", "barbería");
  await p.getByLabel("Tu WhatsApp").fill("099 555 0001");
  await p.screenshot({ path: join(capturas, "0-crear.png") });
  await p.click("[data-guia-crear]");

  // 1 · Revisar.
  exigir(await espera(p.locator("[data-guia=revisar]")) && await p.waitForURL(/guia\?id=/, { timeout: 10000 }).then(() => true, () => false), "crearlo pasa solo a revisar su muestra, y la dirección lo recuerda");
  exigir(await p.locator("[data-paso-guia=crear][aria-current]").count() === 0 && await p.locator("[data-paso-guia=revisar][aria-current=step]").count() === 1, "la lista de pasos marca dónde va");
  await p.waitForTimeout(1200);
  await p.screenshot({ path: join(capturas, "1-revisar.png") });
  await p.click("[data-guia-aprobar]");

  // 2 · Enviar: el botón está ahí, a la vista, con el mensaje.
  exigir(await espera(p.locator("[data-guia=enviar] [data-guia-enviar]")), "aprobarla pasa a «Mandarle el WhatsApp», con el botón a la vista");
  const wa = await p.locator("[data-guia-enviar]").getAttribute("href");
  exigir(wa?.startsWith("https://wa.me/593995550001?text="), "el WhatsApp va a tu número");
  const [w1] = await Promise.all([ctx.waitForEvent("page"), p.click("[data-guia-enviar]")]);
  await w1.close();

  // 3 · Esperar su «La quiero». Jay abre la muestra con su sesión: en una prueba sí cuenta.
  exigir(await espera(p.locator("[data-guia=esperar]")), "mandarlo pasa a esperar su «La quiero»");
  exigir(/Todavía no abre su muestra/.test(await p.locator("[data-esperando]").innerText()), "la vista previa del estudio no cuenta como que la abrió");
  await p.screenshot({ path: join(capturas, "3-esperar.png") });
  const muestra = await p.locator("a:has-text('Abrir la muestra aquí')").getAttribute("href");
  const cel = await nav.newContext({ ...devices["iPhone 13"], storageState: await ctx.storageState() });
  await cel.route("https://wa.me/**", (r) => r.fulfill({ status: 200, body: "whatsapp falso" }));
  const c = await cel.newPage();
  await c.goto(muestra);
  await c.locator("[data-saludo]").click({ timeout: 3000 }).catch(() => {});
  await c.waitForTimeout(800);
  await c.locator("[data-barra-muestra] button:has-text('La quiero')").click();
  await c.waitForTimeout(1500);
  await cel.close();
  exigir(await espera(p.locator("[data-guia=conversar]"), 20000), "su «La quiero» llega solo, aunque la abra Jay con su sesión (es una prueba)");

  // 4 · Conversar y elegir su plan (sistema/256): la respuesta lleva el precio y sus planes; el plan elegido queda anotado.
  const planes = await p.locator("[data-mensaje-planes]").innerText();
  exigir(/USD 400 \+ IVA, una sola vez/.test(planes) && /3 meses de plan/.test(planes) && /Presencia · USD 23,00 al mes/.test(planes) && /Negocio · USD 57,50 al mes/.test(planes), "la respuesta a «La quiero» dice lo que cuesta una vez, los meses incluidos y sus planes");
  exigir(decodeURIComponent(await p.locator("[data-guia-responder]").getAttribute("href") ?? "").includes("¿Cuál te sirve más?") && await p.locator("[data-plan-guia]").count() === 3, "con el botón para responderle por WhatsApp y los tres planes para anotar el que elija");
  await p.screenshot({ path: join(capturas, "4-conversar.png") });
  await p.click("[data-plan-guia=atencion]");
  exigir(/3 meses del plan Atención incluidos\. Después, USD 34,50 al mes/.test(await p.locator("[data-resumen-venta]").innerText()), "al tocar un plan dice qué paga ahora y qué paga después");
  await p.click("[data-guia-plan]");
  exigir(await espera(p.locator("[data-guia=cobrar]")) && /plan Atención/.test(await p.locator("[data-guia=cobrar]").innerText()), "anotar el plan pasa al cobro, que dice con qué plan va");

  // 5 · Cobrar.
  exigir(/3 meses del plan Atención; después son USD 34,50 al mes/.test(decodeURIComponent(await p.locator("[data-guia-cobrar]").getAttribute("href") ?? "")), "el mensaje del pago lleva su plan y lo que paga después");
  await p.screenshot({ path: join(capturas, "4-cobrar.png") });
  const [w2] = await Promise.all([ctx.waitForEvent("page"), p.click("[data-guia-cobrar]")]);
  await w2.close();
  exigir(await espera(p.locator("[data-guia-ya-pago]")), "escribirle para el pago deja listo «Ya pagó»");
  await p.click("[data-guia-ya-pago]");
  await p.click("[data-guia-confirmar]");

  // 5 · Publicar.
  exigir(await espera(p.locator("[data-guia=publicar] [data-guia-publicar]"), 60000), "confirmar el pago crea su web y pasa a personalizarla y publicarla");
  exigir(await p.locator("[data-lista-guia=pedir] [role=checkbox]").count() === 5 && /logo o sus colores/.test(decodeURIComponent(await p.locator("[data-guia-pedir-datos]").getAttribute("href") ?? "")) && await p.locator("[data-guia-editar]").count() === 1, "con la lista de lo que hay que pedirle, el WhatsApp para pedírselo y el editor a un toque");
  await p.locator("[data-lista-guia=pedir] [role=checkbox]").first().click();
  exigir(await p.locator("[data-lista-guia=pedir] [role=checkbox][aria-checked=true]").count() === 1, "y se va tachando lo que ya mandó");
  await p.waitForTimeout(1500);
  await p.screenshot({ path: join(capturas, "5-publicar.png") });
  await p.click("[data-guia-publicar]");

  // 6 · Entregada: el mensaje con su web y su panel.
  exigir(await espera(p.locator("[data-guia=listo] [data-guia-panel]"), 30000), "publicarla deja listo el mensaje con su web y su panel");
  exigir(await p.locator("[data-lista-guia=ensenar] [role=checkbox]").count() === 5, "y la lista de lo que hay que enseñarle al entregar");
  // Su web nació con el plan que eligió al conversar.
  const idWeb = new URL(await p.locator("a:has-text('Su web en el estudio')").getAttribute("href"), B).pathname;
  const q = await ctx.newPage(); await q.goto(`${B}${idWeb}`);
  exigir(await q.locator("select[name=plan]").first().inputValue().catch(() => "") === "atencion" || /Atención/.test(await q.locator("body").innerText()), "su web quedó con el plan Atención, el que eligió");
  await q.close();
  const panel = decodeURIComponent(await p.locator("[data-guia-panel]").getAttribute("href") ?? "");
  exigir(/wa\.me\/593995550001\?text=/.test(panel) && /mi-web\?t=/.test(panel), "el mensaje va a tu WhatsApp con su panel");
  await p.screenshot({ path: join(capturas, "6-listo.png") });
  // Volver más tarde sigue donde quedó.
  await p.reload();
  exigir(await espera(p.locator("[data-guia=listo] [data-guia-preparar]")), "al volver, sigue en «Entregada» y puede preparar otra vez el mensaje");

  // En celular cabe.
  const m = await (await nav.newContext({ ...devices["iPhone 13"], storageState: await ctx.storageState() })).newPage();
  await m.goto(`${B}/estudio/clientes/guia`);
  await m.waitForSelector("[data-guia=crear]");
  exigir(await m.evaluate(() => document.documentElement.scrollWidth) <= 392, "el paso a paso cabe en el celular");
  await m.screenshot({ path: join(capturas, "7-celular.png") });
  await m.context().close();

  // Borrar todos los de prueba (sistema/168): con confirmación, y no quedan en las listas.
  await p.goto(`${B}/estudio/clientes/guia`);
  exigir(await espera(p.locator("[data-limpiar-pruebas]:has-text('negocio')")), "el paso a paso muestra los negocios de prueba que hay");
  await p.click("[data-borrar-pruebas]");
  await p.click("[data-confirmar-borrar]");
  exigir(await espera(p.locator("[data-limpiar-pruebas] [role=status]:has-text('Listo')")), "«Borrar todos los de prueba» los borra y dice qué pasó");
  const quedan = await p.evaluate(async () => (await (await fetch("/estudio/clientes/limpiar-pruebas", { method: "POST" })).json()).borrados);
  exigir(quedan === 0, "y ya no queda ninguno");
  await p.goto(`${B}/estudio/clientes/hoy?paso=publicar`);
  exigir(!(await p.locator("text=Barberia Guia Prueba").count()), "ni aparece en Hoy");
} catch (x) {
  fallas.push(`la prueba se cayó: ${x.message}`);
  console.log(`✗ la prueba se cayó: ${x.message}`);
}
await nav.close();
if (fallas.length) { console.log(`\n${fallas.length} fallas:\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
