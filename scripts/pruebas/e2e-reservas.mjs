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
  exigir(await espera(c.locator("[data-modulos]")) && (await opciones()).join() === "turnos,mesa,clase,estadia,catalogo,cotizador", `puede elegir entre seis módulos (${(await opciones()).join()})`);
  exigir(await c.locator("[data-recomendado=mesa]").count() === 1 && await c.locator("[data-recomendado]").count() === 1, "a un restaurante le marca «Reserva de mesa» como la que va con su rubro");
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
  exigir(await w.locator("#turnos [data-mi-reserva]").count() === 1 && /Mesa para 4/.test(await w.locator("#turnos [data-mis-reservas]").innerText()), "quien reservó ve su reserva en la misma web, con «Cancelar»");

  // 3 · En su panel se ve la mesa reservada, con cuántos son.
  await c.goto(enlace);
  const pedidos = c.locator("[data-turnos-pedidos]");
  exigir(await espera(pedidos) && /Mesas reservadas/.test(await pedidos.innerText()) && /Ana/.test(await pedidos.locator("[data-quien-reservo]").first().innerText()) && /Mesa para 4/.test(await pedidos.innerText()), "su panel dice «Mesas reservadas»: Mesa para 4 · Ana");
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
  await w.locator("#turnos input[autocomplete=given-name]").fill("Ana");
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

  // 7 · Mesas de distinto tamaño, un día cerrado y una clase de un solo día, desde el editor.
  await c.goto(`${enlace}&ver=editar&abrir=turnos`);
  await espera(clases);
  await clases.locator("[data-clase='0'] [data-clase-de-un-dia]").click();
  exigir(await clases.locator("[data-clase='0'] [data-clase-suelta]").count() === 1, "a una clase se le suma una fecha suelta");
  const cerrar = await c.evaluate(() => { const d = new Date(Date.now() + 3 * 86_400_000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; });
  await clases.locator("[data-agregar-cerrado]").fill(cerrar);
  exigir(await espera(clases.locator("[data-dia-cerrado]")), "y un día que no atiende");
  exigir(await publicar(), "lo publica");

  // 8 · Se llena la clase: queda «lista de espera». Alguien se anota, otro cancela desde la web, y el panel lo dice.
  await w.goto(`${B}/web/${proyecto}`);
  await w.locator("#turnos").scrollIntoViewIfNeeded();
  await espera(w.locator("#turnos [data-dia]"));
  const claveCerrada = cerrar.split("-").map(Number).join("-");
  exigir(await w.locator(`#turnos [data-dia="${claveCerrada}"]`).count() === 0, `el día cerrado (${claveCerrada}) ya no se ofrece`);
  const diaClase = await w.locator("#turnos [data-dia]").evaluateAll((l) => l.map((x) => x.dataset.dia));
  // Busca el día donde ya hay un cupo tomado (queda 1) y toma el último.
  let lleno = "";
  for (const d of diaClase) {
    await w.locator(`#turnos [data-dia="${d}"]`).click();
    if (await w.locator(`#turnos [data-hora="${horaClase}"] [data-quedan='1']`).count()) { lleno = d; break; }
  }
  exigir(!!lleno, `encuentra la clase a la que le queda un cupo (${lleno})`);
  await w.locator(`#turnos [data-hora="${horaClase}"]`).click();
  await w.locator("#turnos input[autocomplete=given-name]").first().fill("Beto");
  const [r3] = await Promise.all([w.waitForResponse((r) => r.url().endsWith("/_turno")), w.locator("#turnos button[data-demo]").click()]);
  exigir(r3.ok(), "el último cupo queda separado");
  await w.reload();
  await w.locator("#turnos").scrollIntoViewIfNeeded();
  await w.locator(`#turnos [data-dia="${lleno}"]`).click();
  exigir(await espera(w.locator(`#turnos [data-llena="${horaClase}"]`)) && await w.locator(`#turnos [data-hora="${horaClase}"]`).count() === 0, "la clase llena ya no se reserva: ofrece lista de espera");
  await w.locator(`#turnos [data-llena="${horaClase}"]`).click();
  await w.locator("#turnos [data-lista-espera] input[autocomplete=given-name]").fill("Caro");
  await w.locator("#turnos [data-telefono-espera]").fill("099 555 0300");
  await w.screenshot({ path: join(capturas, "8-lista-de-espera-celular.png") });
  await w.locator("#turnos [data-anotarme]").click();
  exigir(await espera(w.locator("#turnos [data-aviso-espera]:has-text('Anotado')")), "Caro queda anotada en la lista de espera");
  await c.goto(enlace);
  exigir(await espera(c.locator("[data-en-espera] [data-espera]")) && /Caro · 0995550300/.test(await c.locator("[data-en-espera]").innerText()) && await c.locator("[data-hay-lugar]").count() === 0, "en su panel ve quién espera, con su número, y que todavía no hay lugar");
  // Beto cancela desde la web.
  const mias = w.locator("#turnos [data-mi-reserva]");
  exigir(await mias.count() >= 2, `la web recuerda las reservas hechas desde este celular (${await mias.count()})`);
  await mias.last().locator("[data-cancelar-reserva]").click();
  await mias.last().locator("[data-si-cancelar]").click();
  exigir(await espera(w.locator("#turnos [data-aviso-reserva]:has-text('cancelamos tu cupo')")), "cancela su cupo desde la misma web, en dos toques");
  await w.locator(`#turnos [data-dia="${lleno}"]`).click();
  exigir(await espera(w.locator(`#turnos [data-hora="${horaClase}"] [data-quedan='1']`)), "y el cupo vuelve a ofrecerse al instante");
  await c.goto(enlace);
  exigir(await espera(c.locator("[data-hay-lugar]")) && /Cancelaron desde la web/.test(await c.locator("[data-turnos-pedidos]").innerText()) && /Beto/.test(await c.locator("[data-cancelaron]").innerText()), "su panel dice quién canceló y que ya hay lugar para Caro");
  exigir(/wa\.me\/593995550300\?text=Hola%20Caro/.test(await c.locator("[data-avisarle]").getAttribute("href") ?? ""), "«Avisarle por WhatsApp» lleva el mensaje armado a su número");
  await c.locator("[data-turnos-pedidos]").scrollIntoViewIfNeeded();
  await c.screenshot({ path: join(capturas, "9-panel-espera-y-cancelados.png") });
  await c.locator("[data-quitar-espera]").click();
  exigir(await espera(c.locator("[role=status]:has-text('ya no está en la lista de espera')")), "y la quita de la lista cuando ya le avisó");

  // 9 · Mesas de distinto tamaño: dos personas no ocupan la mesa grande.
  await c.goto(`${enlace}&ver=editar&abrir=general`);
  await c.locator("[data-modulo-activo=mesa]").check();
  await publicar();
  await c.goto(`${enlace}&ver=editar&abrir=turnos`);
  await espera(panel);
  await panel.locator("[data-mesas-distintas]").check();
  await panel.locator("[data-mesas-de='2']").fill("1");
  await panel.locator("[data-mesas-de='4']").fill("0");
  await panel.locator("[data-mesas-de='8']").fill("1");
  await panel.locator("[data-bloquear-turnos]").check();
  await c.screenshot({ path: join(capturas, "10-mesas-por-tamano.png") });
  exigir(await publicar(), "pone una mesa de dos y una de ocho, y lo publica");
  const reservar = (personas) => w.evaluate(async ([web, personas, hora]) => {
    const dias = [...document.querySelectorAll("#turnos [data-dia]")].map((x) => x.dataset.dia);
    const r = await fetch(`/w/${web}/_turno`, { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify({ dia: dias.at(-1), hora, servicio: "Mesa", personas }) });
    return { ok: r.ok, ...(await r.json()) };
  }, [proyecto, personas, horaMesa]);
  await w.goto(`${B}/web/${proyecto}`);
  await espera(w.locator("#turnos [data-dia]"));
  await w.locator("#turnos [data-dia]").last().click();
  const horaMesa = await w.locator("#turnos [data-hora]").first().getAttribute("data-hora");
  await w.waitForTimeout(61_000); // el freno deja cuatro pedidos por minuto desde una misma conexión
  const a2 = await reservar(2), b2 = await reservar(2), c7 = await reservar(7);
  exigir(a2.ok && b2.ok && !c7.ok && /ya no queda una mesa para 7/.test(c7.error ?? ""), `dos parejas ocupan la de dos y la de ocho; un grupo de siete ya no entra (${a2.ok} ${a2.error ?? ""} · ${b2.ok} ${b2.error ?? ""} · ${c7.error})`);
  await cel.close();
} finally { await nav.close(); }
console.log(fallas.length ? `\nFallas (${fallas.length}):\n- ${fallas.join("\n- ")}` : "\nTodo bien.");
process.exit(fallas.length ? 1 : 0);
