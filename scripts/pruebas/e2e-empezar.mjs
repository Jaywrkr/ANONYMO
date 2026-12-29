// Lo que le faltaba al autoservicio (sistema/248), con nube.sh recién levantado. Un negocio arma su web sin muestra, por
// el enlace «Empieza tu web» que Jay o Luna encienden; el que perdió el enlace de su panel lo pide con su WhatsApp y a
// ellos les sale el mensaje armado; y desde su panel el cliente ordena las partes de su web y elige otro diseño de su rubro.
// Uso: node scripts/pruebas/e2e-empezar.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-empezar";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 30000) => loc.first().waitFor({ timeout: ms }).then(() => true, () => false);

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 950 }, permissions: ["clipboard-read", "clipboard-write"] });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio/);
  // El autoservicio nace apagado (sistema/255): esta prueba lo enciende, porque prueba ese camino.
  await p.evaluate(() => fetch("/estudio/clientes/empezar", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ autoservicio: true }) }));

  // 1 · El enlace nace apagado; Jay lo enciende en Oferta.
  await p.goto(`${B}/estudio/oferta`);
  const caja = p.locator("[data-enlace-empezar]");
  await caja.scrollIntoViewIfNeeded();
  exigir(await espera(caja) && /Apagado/.test(await caja.locator("[data-estado-enlace]").innerText()) && await caja.locator("[data-el-enlace]").count() === 0, "en Oferta, el enlace «Empieza tu web» nace apagado y sin dirección a la vista");
  await caja.locator("[data-encender-enlace]").click();
  exigir(await espera(caja.locator("[data-el-enlace]")), "al encenderlo aparece la dirección para compartir");
  const enlace = (await caja.locator("[data-el-enlace]").innerText()).trim();
  exigir(/\/empezar\/[A-Za-z0-9_-]{12,}$/.test(enlace), `con un código que no se adivina (${enlace.replace(/.*\//, "…/")})`);
  await p.screenshot({ path: join(capturas, "1-enlace-en-oferta.png") });

  // 2 · Un negocio lo abre en su celular, sin sesión, y arma su web.
  const cel = await nav.newContext({ ...devices["iPhone 13"] });
  await cel.route("https://wa.me/**", (r) => r.fulfill({ status: 200, contentType: "text/html", body: "whatsapp falso" }));
  const n = await cel.newPage();
  n.on("pageerror", (e) => fallas.push(`error en el celular: ${e.message}`));
  exigir((await n.goto(`${B}/empezar/codigo-inventado-123`)).status() === 404, "con un código inventado no hay nada");
  await n.goto(enlace);
  exigir(await espera(n.locator("[data-empezar-solo]")) && await n.locator("[data-rubro]").count() === 22 && await n.evaluate(() => document.documentElement.scrollWidth) <= 392, "la página pide nombre, rubro (22 para tocar), ciudad y WhatsApp, y cabe en el celular");
  await n.locator("[data-campo-empezar=nombre]").fill("Estudio Sol Prueba");
  await n.locator("[data-campo-empezar=ciudad]").fill("Loja");
  await n.locator("[data-campo-empezar=telefono]").fill("099 555 0411");
  await n.locator("[data-empezar]").click();
  exigir(await espera(n.locator("[data-fallo-empezar]:has-text('a qué te dedicas')")), "sin rubro no avanza y dice qué falta");
  await n.locator("[data-rubro='estudio de pilates y yoga']").click();
  await n.screenshot({ path: join(capturas, "2-empieza-tu-web-celular.png"), fullPage: true });
  await n.locator("[data-empezar]").click();
  await n.waitForURL(/\/portal\/[a-z0-9-]+\/mi-web\?t=/, { timeout: 90000 }).catch(() => undefined);
  const guia = n.url();
  const proyecto = /\/portal\/([a-z0-9-]+)\//.exec(guia)?.[1];
  exigir(!!proyecto && await espera(n.locator("[data-seguir]"), 60000), `entra directo a su guía, con su web ya armada (${proyecto})`);
  exigir(/Estudio Sol Prueba/.test(await n.locator("body").innerText()), "con su nombre");
  await n.screenshot({ path: join(capturas, "3-su-guia.png") });

  // 3 · En el estudio aparece en Cuidar como alguien que arma su web.
  await p.goto(`${B}/estudio/clientes/hoy?paso=cuidar`);
  exigir(await espera(p.locator("[data-tarea=publicar]")) && /Estudio Sol Prueba/.test(await p.locator("main").innerText()), "en Hoy → Cuidar sale «Estudio Sol Prueba», armando su web");

  // 4 · Pierde el enlace: lo pide con su WhatsApp. La respuesta es la misma con un número cualquiera.
  const otro = await cel.newPage();
  await otro.goto(`${B}/mi-panel`);
  await otro.locator("[data-telefono-panel]").fill("098 000 0000");
  await otro.locator("[data-pedir-enlace]").click();
  exigir(await espera(otro.locator("[data-pedido-enlace]")), "con un número que no es de nadie responde lo mismo, sin decir si hay web");
  await otro.goto(`${B}/mi-panel`);
  await otro.locator("[data-telefono-panel]").fill("+593 99 555 0411");
  await otro.screenshot({ path: join(capturas, "4-pedir-mi-enlace.png") });
  await otro.locator("[data-pedir-enlace]").click();
  exigir(await espera(otro.locator("[data-pedido-enlace]")) && !/portal/.test(await otro.locator("body").innerText()), "con el suyo también, y el enlace no se muestra ahí");
  await p.goto(`${B}/estudio/clientes/hoy?paso=cuidar`);
  const tarea = p.locator("[data-tarea=enlace]");
  exigir(await espera(tarea) && /Pidió el enlace de su panel/.test(await tarea.innerText()) && new RegExp(`/portal/${proyecto}/mi-web\\?t=`).test(decodeURIComponent(await tarea.locator("[data-mandar]").getAttribute("href") ?? "")), "a Jay le sale en Cuidar con el mensaje armado y su enlace");
  exigir(/wa\.me\/593995550411\?text=/.test(await tarea.locator("[data-mandar]").getAttribute("href") ?? ""), "con el botón de WhatsApp a su número: lo manda él");
  await tarea.scrollIntoViewIfNeeded();
  await p.screenshot({ path: join(capturas, "5-cuidar-pide-enlace.png") });
  await tarea.locator("[data-ya-esta]").click();
  await p.waitForTimeout(1500);
  await p.reload();
  await espera(p.locator("[data-tarea=publicar]"));
  exigir(await p.locator("[data-tarea=enlace]").count() === 0, "con «Ya está» deja de pedirlo");

  // 5 · Apagado el enlace, ya nadie empieza por ahí.
  await p.goto(`${B}/estudio/oferta`);
  await p.locator("[data-encender-enlace]").click();
  await espera(p.locator("[data-estado-enlace]:has-text('Apagado')"));
  exigir((await n.goto(enlace)).status() === 404, "apagado en el estudio, el enlace deja de abrir");

  // 6 · Desde su panel, el cliente ordena sus partes y elige otro diseño de su rubro.
  const pagado = await p.evaluate(async () => {
    const j = (u, m, b) => fetch(u, { method: m, headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json());
    const c = await j("/estudio/clientes/prueba", "POST", { nombre: "Consulta Orden Prueba", rubro: "psicóloga", telefono: "099 555 0412" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { aprobar: true });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { estado: "contactado" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { quiereAMano: true });
    const v = await j(`/estudio/clientes/${c.id}/venta`, "POST", { accion: "pago" });
    return v.prospecto?.proyectoId;
  });
  await p.goto(`${B}/estudio/${pagado}/web`);
  await p.locator("form:has(select[name=plan])").first().locator("select[name=plan]").selectOption("negocio");
  await p.getByRole("button", { name: "Poner en vivo" }).click();
  await espera(p.locator("[role=status]:has-text('en vivo')"));
  const panel = new URL(await p.locator("a[href*='/mi-web?t=']").first().getAttribute("href"), B).href;
  const cli = await nav.newContext({ viewport: { width: 1280, height: 900 } });
  const c = await cli.newPage();
  c.on("pageerror", (e) => fallas.push(`error en su panel: ${e.message}`));
  await c.goto(`${panel}&ver=editar`);
  await espera(c.locator("[data-secciones] [data-seccion]"));
  await c.waitForTimeout(1500);
  const orden = () => c.locator("[data-secciones] [data-seccion]").evaluateAll((l) => l.map((x) => x.dataset.seccion));
  const antes = await orden();
  const movible = antes.find((id) => !/^(portada|cierre)/.test(id));
  exigir(await c.locator(`[data-subir="${antes[0]}"]`).count() === 0 && await c.locator(`[data-subir="${movible}"]`).isDisabled(), "cada parte trae sus flechas a la vista (sistema/255); la portada no se mueve y nada sube por encima de ella");
  await c.locator(`[data-bajar="${movible}"]`).click();
  await c.waitForTimeout(800);
  const despues = await orden();
  exigir(despues.indexOf(movible) > antes.indexOf(movible) && despues[0] === antes[0] && despues.at(-1) === antes.at(-1), `baja una parte de su web (${movible}: ${antes.indexOf(movible)} → ${despues.indexOf(movible)}), con portada y cierre en su lugar`);
  await c.screenshot({ path: join(capturas, "6-cambiar-el-orden.png") });
  await c.locator("[data-publicar-cambios]").click();
  exigir(await espera(c.locator("[data-aviso-editor]:has-text('Publicado')")), "y lo publica él mismo");
  await c.reload();
  await espera(c.locator("[data-secciones] [data-seccion]"));
  await c.waitForTimeout(1500);
  exigir((await orden()).join() === despues.join(), "al volver a entrar, el orden quedó");
  await c.locator("[data-elegir-aviso]").click();
  const disenos = c.locator("[data-diseno]");
  exigir(await espera(disenos) && await disenos.count() === 2 && await c.locator("[data-diseno][aria-pressed=true]").count() === 1, "en «Aviso, color y módulo» ve los dos diseños de su rubro, con el suyo marcado");
  const otroDiseno = await c.locator("[data-diseno][aria-pressed=false]").getAttribute("data-diseno");
  await c.locator(`[data-diseno="${otroDiseno}"]`).click();
  await c.waitForTimeout(2500);
  await c.screenshot({ path: join(capturas, "7-elegir-diseno.png") });
  await c.locator("[data-publicar-cambios]").click();
  exigir(await espera(c.locator("[data-aviso-editor]:has-text('Publicado')")), `cambia al otro diseño (${otroDiseno}) y lo publica`);
  await c.reload();
  await espera(c.locator("[data-secciones] [data-seccion]"));
  await c.locator("[data-elegir-aviso]").click();
  exigir(await espera(c.locator(`[data-diseno="${otroDiseno}"][aria-pressed=true]`)), "y su web queda con ese diseño");
  await cel.close();
} finally { await nav.close(); }
console.log(fallas.length ? `\nFallas (${fallas.length}):\n- ${fallas.join("\n- ")}` : "\nTodo bien.");
process.exit(fallas.length ? 1 : 0);
