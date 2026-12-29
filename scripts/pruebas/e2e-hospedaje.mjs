// Tienda y hospedaje (sistema/251). Dos rubros nuevos con su muestra completa: la tienda nace con catálogo y el hospedaje
// con reserva por noches. Con el plan Negocio, el dueño pone sus habitaciones, y en su web se elige llegada, salida y
// cuántos son; las noches tomadas ya no se ofrecen y quien reservó cancela él mismo.
// Uso: bash scripts/pruebas/una.sh e2e-hospedaje [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-hospedaje";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 30000) => loc.first().waitFor({ timeout: ms }).then(() => true, () => false);
const enDias = (n) => { const d = new Date(Date.now() + n * 86_400_000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 950 } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio/);
  const crear = (nombre, rubro, telefono, pagar) => p.evaluate(async ([nombre, rubro, telefono, pagar]) => {
    const j = (u, m, b) => fetch(u, { method: m, headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json());
    const c = await j("/estudio/clientes/prueba", "POST", { nombre, rubro, telefono });
    if (!c.id) return { error: JSON.stringify(c) };
    await j(`/estudio/clientes/${c.id}`, "PATCH", { aprobar: true });
    const muestra = /\/m\/([a-z0-9-]+)/.exec(c.prospectos.find((x) => x.id === c.id)?.mensaje ?? "")?.[1];
    if (!pagar) return { muestra };
    await j(`/estudio/clientes/${c.id}`, "PATCH", { estado: "contactado" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { quiereAMano: true });
    const v = await j(`/estudio/clientes/${c.id}/venta`, "POST", { accion: "pago" });
    return { muestra, proyecto: v.prospecto?.proyectoId };
  }, [nombre, rubro, telefono, pagar]);

  const cel = await nav.newContext({ ...devices["iPhone 13"] });
  await cel.route("https://wa.me/**", (r) => r.fulfill({ status: 200, contentType: "text/html", body: "whatsapp falso" }));
  const w = await cel.newPage();
  w.on("pageerror", (e) => fallas.push(`error en la web: ${e.message}`));

  // 1 · La muestra de una tienda: sus textos, y catálogo con pedido.
  const tienda = await crear("Tienda Lino Prueba", "tienda", "099 555 0601", false);
  exigir(!!tienda.muestra, `una tienda de prueba tiene su muestra (${tienda.muestra ?? tienda.error})`);
  await w.goto(`${B}/m/${tienda.muestra}`);
  exigir(await espera(w.locator("[data-modulo=catalogo]")) && /Precios de ejemplo/.test(await w.locator("[data-modulo=catalogo]").innerText()), "nace con «catálogo con pedido», con precios de ejemplo");
  exigir(/Lo que buscas, elegido con cuidado/.test(await w.locator("body").innerText()) && !/turno|cita/i.test(await w.locator("h1").first().innerText()), "y habla como una tienda");
  exigir(await w.evaluate(() => document.documentElement.scrollWidth) <= 392, "cabe en el celular, sin desbordarse");
  exigir(!/tu piel|Reservar cita/i.test(await w.locator("body").innerText()) && /Hacer un pedido/i.test(await w.locator("body").innerText()), "sin palabras de spa: dice «Hacer un pedido», no «Reservar cita» ni «tu piel»");
  await w.waitForTimeout(5000); // la muestra abre con su entrada: se espera a que termine
  await w.screenshot({ path: join(capturas, "1-muestra-tienda.png") });
  await w.locator("[data-modulo=catalogo]").scrollIntoViewIfNeeded();
  await w.screenshot({ path: join(capturas, "2-catalogo-tienda.png") });

  // 2 · La muestra de un hospedaje: reserva por noches, con habitaciones de ejemplo.
  const hotel = await crear("Hostal Nube Prueba", "hospedaje", "099 555 0602", true);
  exigir(!!hotel.muestra && !!hotel.proyecto, `un hospedaje de prueba tiene su muestra y su web (${hotel.proyecto ?? hotel.error})`);
  await w.goto(`${B}/m/${hotel.muestra}`);
  const caja = w.locator("#turnos");
  exigir(await espera(caja.locator("text=Reserva tus noches.")) && /Habitaciones de ejemplo/.test(await caja.innerText()) && await caja.locator("[data-habitacion]").count() === 2, "nace con «Reserva tus noches», dos habitaciones de ejemplo");
  exigir(/Llega, deja las maletas y descansa/.test(await w.locator("body").innerText()) && !/tu piel|Reservar cita/i.test(await w.locator("body").innerText()) && /Reservar noches/i.test(await w.locator("body").innerText()), "y habla como un hospedaje: «Reservar noches», sin «tu piel»");
  await w.waitForTimeout(5000); // la muestra abre con su entrada: se espera a que termine
  await w.screenshot({ path: join(capturas, "3-muestra-hospedaje.png") });
  await caja.scrollIntoViewIfNeeded();
  exigir(await espera(caja.locator("[data-estado-estadia]:has-text('1 noche')")), "llega con mañana y pasado ya puestos: «1 noche»");
  await w.screenshot({ path: join(capturas, "4-reserva-por-noches-muestra.png") });

  // 3 · El dueño pone sus habitaciones en su panel.
  await p.goto(`${B}/estudio/${hotel.proyecto}/web`);
  await p.locator("form:has(select[name=plan])").first().locator("select[name=plan]").selectOption("negocio");
  await p.getByRole("button", { name: "Poner en vivo" }).click();
  await espera(p.locator("[role=status]:has-text('en vivo')"));
  const enlace = new URL(await p.locator("a[href*='/mi-web?t=']").first().getAttribute("href"), B).href;
  const cli = await nav.newContext({ viewport: { width: 1280, height: 900 } });
  const c = await cli.newPage();
  c.on("pageerror", (e) => fallas.push(`error en su panel: ${e.message}`));
  const publicar = async () => { await c.locator("[data-publicar-cambios]").click(); return espera(c.locator("[data-aviso-editor]:has-text('Publicado')")); };
  await c.goto(`${enlace}&ver=editar&abrir=general`);
  exigir(await espera(c.locator("[data-modulo-activo=estadia]")) && await c.locator("[data-modulo-activo=estadia]").isChecked() && await c.locator("[data-recomendado=estadia]").count() === 1, "en su panel, «Reserva por noches» está encendida y marcada como la de su rubro");
  await c.goto(`${enlace}&ver=editar&abrir=turnos`);
  const panel = c.locator("[data-panel-reserva=estadia]");
  exigir(await espera(panel) && await panel.locator("[data-habitacion-editor]").count() === 2, "abre sus habitaciones: nombre, cuántas hay, para cuántos y precio por noche");
  await panel.locator("[data-campo-reserva=cuantas-0]").fill("1");
  await panel.locator("[data-campo-reserva=precio-0]").fill("45");
  await panel.locator("[data-bloquear-turnos]").check();
  await c.screenshot({ path: join(capturas, "5-habitaciones-en-el-editor.png") });
  exigir(await publicar(), "deja una sola doble a USD 45, enciende «contar» y publica");

  // 4 · En su web: llegada, salida y cuántos son. Reservadas, esas noches ya no se ofrecen.
  await w.goto(`${B}/web/${hotel.proyecto}`);
  await w.locator("#turnos").scrollIntoViewIfNeeded();
  const web = w.locator("#turnos");
  await espera(web.locator("[data-llegada]"));
  exigir(!/de ejemplo/.test(await web.innerText()) && /USD 45/.test((await web.locator("[data-precio-noche]").first().innerText()).replace(/\s+/g, " ")), "ya no dice «de ejemplo» y muestra el precio por noche");
  const poner = async (llegada, salida) => { await web.locator("[data-llegada]").fill(enDias(llegada)); await web.locator("[data-salida]").fill(enDias(salida)); await w.waitForTimeout(500); return (await web.locator("[data-estado-estadia]").innerText()).replace(/\s+/g, " "); };
  const libre = await poner(3, 5);
  exigir(/2 noches · hay lugar · USD 90/.test(libre), `dos noches: «${libre}»`);
  await web.locator("input[autocomplete=given-name]").fill("Ana");
  exigir(/quiero reservar: Habitación doble, del .+ al .+ \(2 noches\), para 2 personas\. Soy Ana\./.test(await web.locator("button[data-demo]").getAttribute("data-mensaje") ?? ""), "el mensaje dice la habitación, las fechas, las noches y cuántos son");
  await w.screenshot({ path: join(capturas, "6-reservar-noches-celular.png") });
  const [r1] = await Promise.all([w.waitForResponse((r) => r.url().endsWith("/_turno")), web.locator("button[data-demo]").click()]);
  exigir(r1.ok(), "la reserva queda separada");
  await w.reload();
  await w.locator("#turnos").scrollIntoViewIfNeeded();
  exigir(await espera(web.locator("[data-mi-reserva]")) && /Habitación doble para 2/.test(await web.locator("[data-mis-reservas]").innerText()), "al volver, la web le recuerda su reserva");
  await w.waitForTimeout(1200);
  const tomada = await poner(4, 6);
  exigir(/ya no está libre la noche del/.test(tomada) && await web.locator("button[data-demo]").isDisabled(), `si otro pide noches que se cruzan, no puede: «${tomada}»`);
  exigir(/1 noche · hay lugar/.test(await poner(5, 6)), "el día que ella sale, la habitación vuelve a ofrecerse");
  await web.locator("[data-habitacion='Habitación familiar']").click();
  exigir(/2 noches · hay lugar/.test(await poner(4, 6)) && await web.locator("[data-personas-n]").count() === 4, "y la otra habitación sigue libre esas noches, para hasta 4");
  const saltado = await w.evaluate(async (web) => { const r = await fetch(`/w/${web}/_turno`, { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify({ dia: "2027-13-40", hora: "15:00", servicio: "Habitación doble", personas: 2, noches: 2 }) }); return { ok: r.ok, ...(await r.json()) }; }, hotel.proyecto);
  exigir(!saltado.ok, `y el servidor no acepta fechas inventadas (${saltado.error})`);

  // 5 · El dueño lo ve en su panel; ella cancela desde la web y las noches vuelven.
  await c.goto(enlace);
  const pedidos = c.locator("[data-turnos-pedidos]");
  exigir(await espera(pedidos) && /Noches reservadas/.test(await pedidos.innerText()) && /→ .+ · 2 noches/.test(await pedidos.innerText()) && /Ana/.test(await pedidos.locator("[data-quien-reservo]").first().innerText()) && /Habitación doble para 2/.test(await pedidos.innerText()), "su panel dice «Noches reservadas»: de cuándo a cuándo, cuántas noches, quién y para cuántos");
  await pedidos.scrollIntoViewIfNeeded();
  await c.screenshot({ path: join(capturas, "7-noches-reservadas-en-el-panel.png") });
  await web.locator("[data-cancelar-reserva]").click();
  await web.locator("[data-si-cancelar]").click();
  exigir(await espera(web.locator("[data-aviso-reserva]:has-text('cancelamos tu reserva')")), "ella cancela desde la misma web");
  await web.locator("[data-habitacion='Habitación doble']").click();
  exigir(/2 noches · hay lugar/.test(await poner(3, 5)), "y esas noches vuelven a estar libres");
  await cel.close();
} finally { await nav.close(); }
console.log(fallas.length ? `\nFallas (${fallas.length}):\n- ${fallas.join("\n- ")}` : "\nTodo bien.");
process.exit(fallas.length ? 1 : 0);
