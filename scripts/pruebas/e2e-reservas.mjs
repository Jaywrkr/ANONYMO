// Mesas y clases (sistema/246), con nube.sh recién levantado. Con el plan Negocio, el cliente enciende él mismo
// «Reserva de mesa» o «Cupos por clase», los configura y los publica. En su web, una hora se deja de ofrecer cuando se
// llenan las mesas, y una clase muestra cuántos cupos quedan. Lo reservado se ve en su panel.
// Uso: node scripts/pruebas/e2e-reservas.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-reservas";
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

  // 0 · Un restaurante de prueba, en vivo con el plan Negocio.
  const proyecto = await p.evaluate(async () => {
    const j = (u, m, b) => fetch(u, { method: m, headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json());
    const c = await j("/estudio/clientes/prueba", "POST", { nombre: "Fonda Reservas Prueba", rubro: "restaurante", telefono: "099 555 0248" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { aprobar: true });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { estado: "contactado" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { quiereAMano: true });
    const v = await j(`/estudio/clientes/${c.id}/venta`, "POST", { accion: "pago" });
    return v.prospecto?.proyectoId;
  });
  exigir(!!proyecto, `hay una web pagada de prueba (${proyecto})`);
  await p.goto(`${B}/estudio/${proyecto}/web`);
  await p.locator("form:has(select[name=plan])").first().locator("select[name=plan]").selectOption("negocio");
  await p.getByRole("button", { name: "Poner en vivo" }).click();
  await espera(p.locator("[role=status]:has-text('en vivo')"));
  const enlace = new URL(await p.locator("a[href*='/mi-web?t=']").first().getAttribute("href"), B).href;

  // 1 · El cliente enciende «Reserva de mesa» él mismo y la configura: una sola mesa, y que se cuente.
  const cli = await nav.newContext({ viewport: { width: 1280, height: 900 } });
  const c = await cli.newPage();
  c.on("pageerror", (e) => fallas.push(`error en su panel: ${e.message}`));
  const publicar = async () => { await c.locator("[data-publicar-cambios]").click(); return espera(c.locator("[data-aviso-editor]:has-text('Publicado')")); };
  await c.goto(`${enlace}&ver=editar&abrir=general`);
  const opciones = async () => c.locator("[data-modulo-activo]").evaluateAll((e) => e.map((x) => x.dataset.moduloActivo));
  exigir(await espera(c.locator("[data-modulos]")) && (await opciones()).join() === "turnos,mesa,clase,catalogo,cotizador", `puede elegir entre cinco módulos (${(await opciones()).join()})`);
  await c.locator("[data-modulo-activo=mesa]").check();
  exigir(await c.locator("[data-modulo-activo]:checked").count() === 1, "encender «Reserva de mesa» deja uno solo encendido");
  await c.screenshot({ path: join(capturas, "1-elegir-modulo.png") });
  exigir(await publicar(), "lo publica");
  await c.goto(`${enlace}&ver=editar&abrir=turnos`);
  const panel = c.locator("[data-panel-reserva=mesa]");
  exigir(await espera(panel), "su web ahora tiene la parte «Reserva de mesa», con sus ajustes");
  await panel.locator("[data-campo-reserva=mesas]").fill("1");
  await panel.locator("[data-campo-reserva=personas]").fill("6");
  await panel.locator("[data-bloquear-turnos]").check();
  await c.screenshot({ path: join(capturas, "2-ajustes-mesa.png") });
  exigir(await publicar(), "pone una mesa, hasta seis personas y que se cuente, y lo publica");

  // 2 · En su web: quien reserva elige cuántos son, día y hora. Con la mesa tomada, esa hora ya no se ofrece.
  const cel = await nav.newContext({ ...devices["iPhone 13"] });
  await cel.route("https://wa.me/**", (r) => r.fulfill({ status: 200, contentType: "text/html", body: "whatsapp falso" }));
  const w = await cel.newPage();
  w.on("pageerror", (e) => fallas.push(`error en su web: ${e.message}`));
  await w.goto(`${B}/web/${proyecto}`);
  const caja = w.locator("#turnos");
  await caja.scrollIntoViewIfNeeded();
  exigir(await espera(caja.locator("text=Reserva tu mesa.")) && await caja.locator("[data-personas-n]").count() === 6, "su web dice «Reserva tu mesa» y deja elegir de 1 a 6 personas");
  await caja.locator("[data-personas-n='4']").click();
  await caja.locator("[data-dia]").nth(1).click();
  const dia = await caja.locator("[data-dia]").nth(1).getAttribute("data-dia");
  const hora = await caja.locator("[data-hora]").first().getAttribute("data-hora");
  await caja.locator("[data-hora]").first().click();
  await caja.locator("input[autocomplete=given-name]").fill("Ana");
  exigir(/quiero reservar una mesa para 4 personas/.test(await caja.locator("button[data-demo]").getAttribute("data-mensaje") ?? ""), "el mensaje dice que es una mesa para 4");
  await w.screenshot({ path: join(capturas, "3-reservar-mesa-celular.png") });
  const [r1] = await Promise.all([w.waitForResponse((r) => r.url().endsWith("/_turno")), caja.locator("button[data-demo]").click()]);
  exigir(r1.ok(), `la reserva queda separada (${dia} ${hora})`);
  await w.reload();
  await w.locator("#turnos").scrollIntoViewIfNeeded();
  await w.locator(`#turnos [data-dia="${dia}"]`).click();
  await w.waitForTimeout(1200);
  exigir(await w.locator(`#turnos [data-hora="${hora}"]`).count() === 0 && await w.locator("#turnos [data-hora]").count() > 0, "con su única mesa tomada, esa hora ya no se ofrece (las que no se cruzan, sí)");

  // 3 · En su panel se ve la mesa reservada, con cuántos son.
  await c.goto(enlace);
  const pedidos = c.locator("[data-turnos-pedidos]");
  exigir(await espera(pedidos) && /Mesas reservadas/.test(await pedidos.innerText()) && /Mesa para 4 · Ana/.test(await pedidos.innerText()), "su panel dice «Mesas reservadas»: Mesa para 4 · Ana");
  await pedidos.scrollIntoViewIfNeeded();
  await c.screenshot({ path: join(capturas, "4-mesas-reservadas.png") });

  // 4 · Cambia a «Cupos por clase»: dos cupos por clase, y que se cuenten.
  await c.goto(`${enlace}&ver=editar&abrir=general`);
  await c.locator("[data-modulo-activo=clase]").check();
  exigir(await c.locator("[data-modulo-activo]:checked").count() === 1 && await c.locator("[data-modulo-activo=clase]").isChecked(), "al elegir «Cupos por clase» reemplaza a la mesa");
  await publicar();
  await c.goto(`${enlace}&ver=editar&abrir=turnos`);
  const clases = c.locator("[data-panel-reserva=clase]");
  exigir(await espera(clases) && await clases.locator("[data-clase]").count() >= 1 && await clases.locator("[data-clase='0'] [data-dia-clase][aria-pressed=true]").count() === 3, "cada clase llega con su hora y tres días marcados");
  await clases.locator("[data-campo-reserva=cupos-0]").fill("2");
  await clases.locator("[data-bloquear-turnos]").check();
  await c.screenshot({ path: join(capturas, "5-ajustes-clase.png"), fullPage: true });
  exigir(await publicar(), "pone dos cupos, que se cuenten, y lo publica");

  // 5 · En su web: se ve cuántos quedan, y baja al reservar.
  await w.goto(`${B}/web/${proyecto}`);
  await w.locator("#turnos").scrollIntoViewIfNeeded();
  exigir(await espera(w.locator("#turnos >> text=Reserva tu cupo.")) && await espera(w.locator("#turnos [data-quedan='2']")), "su web dice «Reserva tu cupo» y que quedan 2");
  await w.screenshot({ path: join(capturas, "6-clase-celular.png") });
  const horaClase = await w.locator("#turnos [data-hora]").first().getAttribute("data-hora");
  await w.locator("#turnos [data-hora]").first().click();
  exigir(/quiero un cupo en /.test(await w.locator("#turnos button[data-demo]").getAttribute("data-mensaje") ?? ""), "el mensaje pide un cupo en esa clase");
  const [r2] = await Promise.all([w.waitForResponse((r) => r.url().endsWith("/_turno")), w.locator("#turnos button[data-demo]").click()]);
  exigir(r2.ok(), "el cupo queda separado");
  await w.reload();
  await w.locator("#turnos").scrollIntoViewIfNeeded();
  exigir(await espera(w.locator(`#turnos [data-hora="${horaClase}"] [data-quedan='1']`)), "y ahora en esa clase queda 1");

  // 6 · La muestra de un estudio de clases ya nace con «Cupos por clase», y dice que los horarios son de ejemplo.
  const muestra = await p.evaluate(async () => {
    const j = (u, m, b) => fetch(u, { method: m, headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json());
    const c = await j("/estudio/clientes/prueba", "POST", { nombre: "Estudio Clases Prueba", rubro: "estudio de pilates y yoga", telefono: "099 555 0249" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { aprobar: true });
    return /\/m\/([a-z0-9-]+)/.exec(c.prospectos.find((x) => x.id === c.id)?.mensaje ?? "")?.[1];
  });
  exigir(!!muestra, `el estudio de pilates de prueba tiene su muestra (${muestra})`);
  await w.goto(`${B}/m/${muestra}`);
  const clasesMuestra = w.locator("#turnos");
  exigir(await espera(clasesMuestra.locator("text=Reserva tu cupo.")) && /de ejemplo: los pones tú/.test(await clasesMuestra.innerText()), "la muestra de un estudio de pilates nace con «Reserva tu cupo» y avisa que los días y horas son de ejemplo");
  exigir(await clasesMuestra.locator("[data-servicio-turno]").count() >= 2 && await clasesMuestra.locator("[data-hora]").count() >= 1, "con sus clases y la hora de cada una");
  await clasesMuestra.scrollIntoViewIfNeeded();
  await w.screenshot({ path: join(capturas, "7-muestra-de-clases.png") });
  await cel.close();
} finally { await nav.close(); }
console.log(fallas.length ? `\nFallas (${fallas.length}):\n- ${fallas.join("\n- ")}` : "\nTodo bien.");
process.exit(fallas.length ? 1 : 0);
