// El editor de su web (sistema/147), con nube.sh recién levantado. Arma una web pagada de prueba por la API y la edita:
// secciones (ordenar, ocultar), textos, servicios, plantilla, deshacer y publicar; la web en vivo cambia al instante.
// Uso: node scripts/pruebas/e2e-editor.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-editor";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 20000) => loc.waitFor({ timeout: ms }).then(() => true, () => false);
// Desde sistema/156 una sección se abre sola en el panel: para volver a la lista, «← Secciones».
const aLista = async (q) => { const v = q.locator("[data-volver-secciones]"); if (await v.count()) await v.click(); };

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 950 } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);

  // Una web pagada de prueba, por la API (lo mismo que el paso a paso).
  const proyecto = await p.evaluate(async () => {
    const j = (u, m, b) => fetch(u, { method: m, headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json());
    const c = await j("/estudio/clientes/prueba", "POST", { nombre: "Barberia Editor Prueba", rubro: "barbería", telefono: "099 555 0001" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { aprobar: true });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { estado: "contactado" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { quiereAMano: true });
    const v = await j(`/estudio/clientes/${c.id}/venta`, "POST", { accion: "pago" });
    return v.prospecto?.proyectoId;
  });
  exigir(!!proyecto, `hay una web pagada para editar (${proyecto})`);

  // Desde «Su web» se abre el editor.
  await p.goto(`${B}/estudio/${proyecto}/web`);
  await p.click("[data-abrir-editor]");
  await p.waitForURL(/web\/editar$/);
  const vista = p.frameLocator("iframe[title='Su web en vivo']");
  exigir(await espera(p.locator("[data-secciones] li").nth(6)) && await p.locator("[data-secciones] li").first().getAttribute("data-seccion") === "portada", "el editor lista las secciones de su plantilla, en orden");
  exigir(await espera(vista.locator("[data-sec=portada]")), "y a la derecha su web en vivo");
  exigir(/Todo publicado/.test(await p.locator("[data-estado-borrador]").innerText()), "sin cambios dice «Todo publicado»");
  await p.screenshot({ path: join(capturas, "1-editor.png") });

  // Textos: el nombre cambia en la web al escribir.
  await p.locator("[data-seccion=portada] button").first().click();
  await p.getByLabel("Nombre", { exact: true }).fill("Barbería Luomo Real");
  exigir(await espera(vista.locator("text=Barbería Luomo Real").first()), "lo que escribes se ve al instante en su web");
  exigir(/1 cambio sin publicar/.test(await p.locator("[data-estado-borrador]").innerText()), "y queda como borrador sin publicar");
  // El titular de la portada es suyo (sistema/205).
  await p.getByLabel("Titular", { exact: true }).fill("Cortes con calma en el centro");
  exigir(await espera(vista.locator("h1", { hasText: "Cortes con calma" }).first()), "el titular nuevo se ve al instante en su portada");

  // Ordenar y ocultar.
  const orden = async () => vista.locator("[data-sec]").evaluateAll((xs) => xs.map((x) => x.getAttribute("data-sec")));
  const antes = await orden();
  await aLista(p);
  await p.locator("[data-seccion=ubicacion] button[aria-label^='Subir']").click();
  await p.waitForTimeout(400);
  const despues = await orden();
  exigir(despues.indexOf("ubicacion") === antes.indexOf("ubicacion") - 1, "subir una sección la sube en su web");
  // La portada y el cierre siempre se ven (sistema/191): se oculta otra.
  exigir(!(await p.locator("[data-ocultar=cierre], [data-ocultar=portada]").count()), "la portada y el cierre no se pueden ocultar");
  await p.click("[data-ocultar=pasos]");
  exigir(await vista.locator("[data-sec=pasos][data-oculta]").waitFor({ state: "attached", timeout: 10000 }).then(() => true, () => false), "ocultar una sección la saca de su web (y queda en la lista para volver a mostrarla)");

  // Servicios.
  await aLista(p);
  await p.locator("[data-seccion=servicios], [data-seccion=carta]").first().locator("button").first().click();
  await p.click("[data-agregar-servicio]");
  await p.locator("input[aria-label^='Servicio']").last().fill("Diseño de barba");
  exigir(await espera(vista.locator("text=Diseño de barba").first()), "un servicio nuevo aparece en su web");

  // Deshacer.
  await p.click("button:has-text('Deshacer')");
  await p.waitForTimeout(300);
  exigir(!(await vista.locator("text=Diseño de barba").count()), "«Deshacer» vuelve un paso atrás");
  await p.locator("input[aria-label^='Servicio']").last().fill("Diseño de barba");

  // Otra plantilla.
  await aLista(p);
  await p.click("button:has-text('Toda la web')");
  await p.selectOption("select[aria-label=Plantilla]", "noche");
  exigir(await espera(vista.locator("[data-plantilla=noche]")), "cambiar la plantilla cambia su web al instante");
  await p.selectOption("select[aria-label=Plantilla]", "navaja");
  await espera(vista.locator("[data-plantilla=navaja]"));
  await aLista(p);
  await espera(p.locator("[data-seccion=preguntas]"));
  // Al cambiar de plantilla se pierde el orden: se vuelve a subir la ubicación (por encima de las preguntas; desde la 151
  // la barbería trae Turnos justo antes de la ubicación) y a ocultar «Cómo funciona».
  for (let i = 0; i < 4; i++) {
    const lis = await p.locator("[data-secciones] li").evaluateAll((xs) => xs.map((x) => x.getAttribute("data-seccion")));
    if (lis.indexOf("ubicacion") < lis.indexOf("preguntas")) break;
    await aLista(p);
  await p.locator("[data-seccion=ubicacion] button[aria-label^='Subir']").click();
    await p.waitForTimeout(250);
  }
  await p.click("[data-ocultar=pasos]");
  await p.waitForTimeout(400);
  // Secciones de listas (sistema/194): los precios de ejemplo de la barbería se cambian por los suyos desde el mismo panel.
  await aLista(p);
  const precios = p.locator("[data-secciones] li").filter({ hasText: "Precios" }).first();
  const idPrecios = await precios.getAttribute("data-seccion");
  exigir(/^rubro-\d+$/.test(idPrecios ?? ""), `los precios de su rubro son su propia sección (${idPrecios})`);
  await precios.locator("button").first().click();
  exigir(await espera(p.locator("[data-aviso-ejemplo]")), "el panel avisa que los precios son de ejemplo");
  await p.locator("[data-panel-bloque] input[aria-label='Precio · plan 1']").fill("USD 12");
  exigir(await espera(vista.locator(`[data-sec="${idPrecios}"]`).getByText("USD 12").first()) && !(await vista.locator(`[data-sec="${idPrecios}"]`).getByText("Precios de ejemplo").count()), "su precio se ve al instante y ya no dice «de ejemplo»");
  await p.locator("[data-panel-bloque] [data-agregar-fila]").click();
  exigir(await p.locator("[data-panel-bloque] [data-fila-bloque]").count() === 4, "puede agregar un plan");
  await p.locator("[data-panel-bloque] [data-fila-bloque]").last().getByRole("button", { name: /Quitar/ }).click();
  await aLista(p);

  // «Quién atiende» (sistema/204): de ejemplo con su inicial; pone su nombre y sube su foto.
  const equipo = p.locator("[data-secciones] li[data-seccion=equipo]").first();
  exigir(await equipo.count() === 1, "«Quién atiende» está en la lista de secciones");
  exigir(await espera(vista.locator("[data-sec=equipo] [data-equipo]")) && /Equipo de ejemplo/.test(await vista.locator("[data-sec=equipo]").innerText()), "la vista previa muestra una persona de ejemplo, no un aviso");
  await equipo.locator("button").first().click();
  await p.locator("[data-panel-bloque] input[aria-label='Nombre · persona 1']").fill("Juan Barbero");
  await p.locator("[data-panel-bloque] input[type=file]").first().setInputFiles("scripts/pruebas/imagen.png");
  exigir(await espera(p.locator("[data-panel-bloque] [data-subir-foto-bloque] img")), "sube la foto de la persona");
  exigir(await espera(vista.locator("[data-sec=equipo]").getByText("Juan Barbero").first()) && await espera(vista.locator("[data-sec=equipo] img[alt='Juan Barbero']")), "su nombre y su foto se ven al instante");
  await aLista(p);
  await p.screenshot({ path: join(capturas, "2-borrador.png") });

  // Publicar.
  await p.click("[data-publicar-cambios]");
  exigir(await espera(p.locator("[role=status]:has-text('Publicado')")) && /Todo publicado/.test(await p.locator("[data-estado-borrador]").innerText()), "«Publicar cambios» guarda todo de una vez");
  const w = await (await nav.newContext()).newPage();
  await w.context().addCookies(await ctx.cookies());
  await w.goto(`${B}/web/${proyecto}`);
  await espera(w.locator("[data-sec=portada]"));
  const pub = await w.locator("[data-sec]").evaluateAll((xs) => xs.map((x) => [x.getAttribute("data-sec"), x.hasAttribute("data-oculta")]));
  const ids = pub.map(([id]) => id);
  exigir(await w.locator("text=Barbería Luomo Real").count() > 0 && await w.locator("text=Diseño de barba").count() > 0, "su web publicada tiene el nombre y el servicio nuevos");
  exigir(pub.some(([id, o]) => id === "pasos" && o) && ids.indexOf("ubicacion") < ids.indexOf("preguntas"), "y el orden y lo oculto se mantienen");
  exigir(await w.locator("[data-plantilla=navaja]").count() === 1, "y la plantilla elegida");
  { const h = await w.locator("h1").allInnerTexts(); exigir(h.some((x) => /Cortes con calma/i.test(x.replace(/\s+/g, " "))), `y su titular (${h.join(" / ").slice(0, 160)})`); }
  exigir(await w.locator(`[data-sec="${idPrecios}"]`).getByText("USD 12").count() > 0, "y sus precios");
  exigir(await w.locator("[data-sec=equipo] img[alt='Juan Barbero']").count() === 1 && !/Equipo de ejemplo/.test(await w.locator("[data-sec=equipo]").innerText()), "y su persona con foto, sin «de ejemplo»");
  const est = await ctx.newPage();
  await est.goto(`${B}/estudio/${proyecto}/web`);
  exigir(await espera(est.locator("[data-en-vivo]")) && !(await est.locator("[data-de-ejemplo]").filter({ hasText: "Precios" }).count()), "con sus precios puestos, el estudio ya no avisa que los precios son de ejemplo");
  await est.close();
  await w.context().close();
  await p.reload();
  exigir(await espera(p.locator("[data-estado-borrador]:has-text('Todo publicado')")), "al volver al editor, sigue todo publicado");

  // Los módulos (sistema/150): se activan en «Toda la web», salen en la vista previa antes de «Ubicación», se editan y se publican.
  await aLista(p);
  await p.locator("button:has-text('Toda la web')").click();
  for (const m of ["turnos", "catalogo", "cotizador"]) await p.check(`[data-modulo-activo=${m}]`);
  const marcoM = p.frameLocator("iframe[title='Su web en vivo']");
  exigir(await espera(marcoM.locator("[data-modulo=turnos]")) && await espera(marcoM.locator("[data-modulo=catalogo]")) && await espera(marcoM.locator("[data-modulo=cotizador]")), "activar Turnos, Catálogo y Cotizador los muestra en la vista previa");
  const idsM = await marcoM.locator("[data-sec]").evaluateAll((xs) => xs.map((x) => x.getAttribute("data-sec")));
  exigir(idsM.indexOf("catalogo-pedido") >= 0 && idsM.indexOf("catalogo-pedido") < idsM.indexOf("ubicacion"), "un módulo nuevo va antes de «Ubicación»");
  // Turnos bloqueados (sistema/151).
  await aLista(p);
  await p.locator("[data-seccion=turnos] button").first().click();
  await p.check("[data-bloquear-turnos]");
  await aLista(p);
  await p.locator("[data-seccion=catalogo-pedido] button").first().click();
  await p.getByLabel("Precio del producto 1", { exact: true }).fill("12");
  exigir(await espera(marcoM.locator("[data-modulo=catalogo] li").first().filter({ hasText: "USD 12" })), "cambiar un precio se ve al instante");
  await aLista(p);
  await p.locator("[data-seccion=cotizador] button").first().click();
  await p.getByLabel("Precio de la opción 1 de la pregunta 1", { exact: true }).fill("100");
  await p.click("[data-publicar-cambios]");
  exigir(await espera(p.locator("[role=status]:has-text('Publicado')")), "se publican los módulos");
  // Se pone en vivo: los turnos se separan solo en una web en vivo.
  await p.goto(`${B}/estudio/${proyecto}/web`);
  await p.locator("button[value=activar]").click();
  await espera(p.locator("button[value=apagar]"));
  const CEL = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1" };
  const w2 = await (await nav.newContext(CEL)).newPage();
  // WhatsApp no se abre: se anota a dónde iría.
  await w2.addInitScript(() => { window.open = (u) => { window.__wa = String(u); return null; }; });
  await w2.goto(`${B}/web/${proyecto}`);
  const turnos = w2.locator("[data-modulo=turnos]");
  await espera(turnos);
  await turnos.locator("[data-dia]").nth(1).click();
  const horaTomada = await turnos.locator("[data-hora]").first().getAttribute("data-hora");
  await turnos.locator("[data-hora]").first().click();
  await turnos.locator("input[autocomplete=given-name]").fill("Leo");
  await turnos.locator("button[data-turno]").click();
  // Desde sistema/255 la reserva se confirma en la web; avisar por WhatsApp queda a un toque.
  exigir(await espera(turnos.locator("[data-reserva-hecha]")), "al pedir el turno, su web dice «Reserva hecha» ahí mismo");
  await turnos.locator("[data-avisar-wa]").click();
  await w2.waitForFunction(() => !!window.__wa, null, { timeout: 10000 }).catch(() => {});
  const wa1 = decodeURIComponent(await w2.evaluate(() => window.__wa ?? ""));
  exigir(/^https:\/\/wa\.me\/\d+\?text=/.test(await w2.evaluate(() => window.__wa ?? "")) && /quiero un turno: .+ a las \d{1,2}:\d{2}/.test(wa1), `en su web, pedir un turno abre su WhatsApp con el turno elegido («${wa1.slice(0, 90)}…»)`);
  // Otra persona ya no ve esa hora; el estudio la ve pedida y la libera; vuelve a estar libre.
  const otra = await (await nav.newContext(CEL)).newPage();
  await otra.goto(`${B}/web/${proyecto}`);
  const tOtra = otra.locator("[data-modulo=turnos]");
  await espera(tOtra.locator("[data-dia]").nth(1));
  await otra.waitForTimeout(1200);
  await tOtra.locator("[data-dia]").nth(1).click();
  exigir(!(await tOtra.locator(`[data-hora="${horaTomada}"]`).count()), `con turnos bloqueados, la hora pedida (${horaTomada}) ya no se le ofrece a nadie más`);
  await p.goto(`${B}/estudio/${proyecto}/web`);
  const pedidos = p.locator("[data-turnos-pedidos]");
  exigir(await espera(pedidos.locator("[data-turno-pedido]")) && (await pedidos.innerText()).includes(horaTomada), "el estudio ve el turno pedido");
  await pedidos.locator("button:has-text('Liberar')").first().click();
  exigir(await espera(pedidos.locator("[role=status]:has-text('vuelve a estar libre')")), "y lo libera");
  await otra.reload();
  await espera(tOtra.locator("[data-dia]").nth(1)); await otra.waitForTimeout(1200);
  await tOtra.locator("[data-dia]").nth(1).click();
  exigir(await tOtra.locator(`[data-hora="${horaTomada}"]`).count() === 1, "liberado, la hora vuelve a ofrecerse");
  await otra.context().close();
  const cat = w2.locator("[data-modulo=catalogo]");
  const primero = await cat.locator("li[data-producto]").first().getAttribute("data-producto");
  await cat.getByLabel(`Agregar ${primero}`, { exact: true }).click(); await cat.getByLabel(`Agregar ${primero}`, { exact: true }).click();
  exigir(/USD 24/.test(await cat.locator("[data-pedido]").innerText()), "el catálogo suma el pedido (2 × USD 12 = USD 24)");
  await cat.locator("button[data-mensaje]").click();
  exigir(/quiero hacer un pedido[\s\S]*2 × [\s\S]*Total: USD 24/.test(decodeURIComponent(await w2.evaluate(() => window.__wa ?? ""))), "y lo manda por WhatsApp con el total");
  const cot = w2.locator("[data-modulo=cotizador]");
  for (const f of await cot.locator("fieldset").all()) await f.locator("button").first().click();
  exigir(/USD \d+ – USD \d+/.test(await cot.locator("[data-rango]").innerText()), "el cotizador da un rango de precio");
  await cot.locator("button[data-mensaje]").click();
  exigir(/quiero una cotización[\s\S]*entre USD/.test(decodeURIComponent(await w2.evaluate(() => window.__wa ?? ""))), "y pide la cotización por WhatsApp");
  exigir(await w2.evaluate(() => document.documentElement.scrollWidth) <= 392, "los módulos caben en el celular");
  await cat.scrollIntoViewIfNeeded();
  await w2.screenshot({ path: join(capturas, "4-modulos-celular.png") });
  await turnos.scrollIntoViewIfNeeded();
  await w2.screenshot({ path: join(capturas, "5-turnos-celular.png") });
  await w2.context().close();

  // Cuidar (sistema/152): en Hoy sale su informe del mes y el aviso del Día de la Madre (el servidor de prueba vive el 3 de mayo de 2027).
  // Desde sistema/154 «Cuidar» es el quinto paso de Hoy.
  await p.goto(`${B}/estudio/clientes/hoy?paso=cuidar`);
  const tarjeta = p.locator(`[data-cliente-cuidado="${proyecto}"]`);
  exigir(await espera(tarjeta), "en Hoy, «Cuidar» muestra al cliente con su web en vivo");
  exigir(await tarjeta.locator("[data-tarea=informe]").count() === 1 && /informe de abril 2027/i.test(await tarjeta.innerText()), "con su informe del mes que terminó");
  exigir(/^https:\/\/wa\.me\/593\d+\?text=Hola.+resumen de su web/.test(decodeURIComponent(await tarjeta.locator("[data-tarea=informe] [data-mandar]").getAttribute("href") ?? "")), "que se manda por WhatsApp con el mensaje escrito");
  exigir(/Día de la Madre en 6 días/.test(await tarjeta.locator("[data-tarea=temporada]").innerText()), "y el aviso del Día de la Madre, 6 días antes");
  await tarjeta.scrollIntoViewIfNeeded();
  await p.screenshot({ path: join(capturas, "6a-cuidar-antes.png") });
  await tarjeta.locator("[data-tarea=temporada] [data-poner-aviso]").click();
  exigir(await espera(p.locator("[data-cuidar] [role=status]:has-text('el aviso ya está')")), "«Ponerle el aviso en su web» lo pone");
  const wAviso = await (await nav.newContext()).newPage();
  await wAviso.goto(`${B}/web/${proyecto}`);
  exigir(/Día de la Madre/.test(await wAviso.locator("[data-aviso-web]").innerText().catch(() => "")), "y su web ya lo muestra arriba");
  await wAviso.context().close();
  await tarjeta.locator("[data-tarea=informe] [data-ya-esta]").click();
  exigir(await espera(p.locator("[data-cuidar] [role=status]:has-text('ya se mandó')")) && !(await tarjeta.locator("[data-tarea=informe]").count()), "«Ya lo mandé» lo saca de la lista");
  await p.reload();
  await espera(p.locator("[data-cuidar]"));
  exigir(!(await p.locator(`[data-cliente-cuidado="${proyecto}"] [data-tarea=informe]`).count()) && !(await p.locator(`[data-cliente-cuidado="${proyecto}"] [data-tarea=temporada]`).count()), "y no vuelve a salir al recargar");
  // Mensualidades (sistema/159): la web salió hoy y el servidor vive el 3 de mayo de 2027: debe varios meses.
  exigir(await p.locator("[data-cobros] [data-por-cobrar]").innerText() !== "0", "arriba, cuánto entra al mes y cuántos hay por cobrar");
  const mens = p.locator(`[data-cliente-cuidado="${proyecto}"] [data-tarea=mensualidad]`);
  exigir(await mens.count() === 1 && /Debe \d+ mensualidades · USD [\d,]+/.test(await mens.innerText()), "la mensualidad atrasada sale con lo que debe, con IVA");
  exigir(/^https:\/\/wa\.me\/593\d+\?text=Hola.+mensualidad de su web/s.test(decodeURIComponent(await mens.locator("[data-mandar]").getAttribute("href") ?? "")), "y el recordatorio va por WhatsApp, escrito según el acuerdo");
  await mens.scrollIntoViewIfNeeded();
  await p.screenshot({ path: join(capturas, "6b-mensualidad.png") });
  await mens.locator("[data-ya-pago]").click();
  await mens.locator("[data-confirmar-pago]").click();
  exigir(await espera(p.locator("[data-cuidar] [role=status]:has-text('pagó USD')")) && !(await mens.count()), "«Ya pagó» la saca de la lista");
  await p.reload();
  await espera(p.locator("[data-cuidar]"));
  exigir(!(await p.locator(`[data-cliente-cuidado="${proyecto}"] [data-tarea=mensualidad]`).count()), "y no vuelve a salir al recargar");
  await p.screenshot({ path: join(capturas, "6-cuidar.png"), fullPage: true });

  // En celular.
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(500);
  exigir(await p.evaluate(() => document.documentElement.scrollWidth) <= 392, "el editor cabe en el celular");
  await p.screenshot({ path: join(capturas, "3-celular.png") });
} catch (x) {
  fallas.push(`la prueba se cayó: ${x.message}`);
  console.log(`✗ la prueba se cayó: ${x.message}`);
}
await nav.close();
if (fallas.length) { console.log(`\n${fallas.length} fallas:\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
