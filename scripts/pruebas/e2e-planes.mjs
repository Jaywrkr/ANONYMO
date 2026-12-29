// Los cuatro planes de autoservicio (sistema/242), con nube.sh recién levantado. Una web de plantilla sale en vivo con
// Presencia: el cliente la edita, no tiene asistente, reseñas ni módulo; sube él mismo a Atención y a Negocio, enciende
// el módulo de su negocio, y baja de plan sin perder nada. Tienda todavía no se puede contratar.
// Uso: node scripts/pruebas/e2e-planes.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-planes";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 30000) => loc.first().waitFor({ timeout: ms }).then(() => true, () => false);

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 950 } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);

  // 0 · La oferta del estudio muestra los cuatro, y Tienda avisa que aún no se vende.
  await p.goto(`${B}/estudio/oferta`);
  const nombres = await p.locator("[data-plan-oferta]").evaluateAll((e) => e.map((x) => x.dataset.planOferta));
  exigir(nombres.join() === "presencia,atencion,negocio,tienda" && /Todavía no se vende/.test(await p.locator("[data-plan-oferta=tienda]").innerText()), `la oferta trae los cuatro planes (${nombres.join()})`);
  exigir(!/hecho por nosotros|lo hacemos nosotros/i.test(await p.locator("[data-planes-oferta]").innerText()), "ningún plan promete trabajo nuestro");

  const proyecto = await p.evaluate(async () => {
    const j = (u, m, b) => fetch(u, { method: m, headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json());
    const c = await j("/estudio/clientes/prueba", "POST", { nombre: "Clinica Planes Prueba", rubro: "odontólogo", telefono: "099 555 0242" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { aprobar: true });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { estado: "contactado" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { quiereAMano: true });
    const v = await j(`/estudio/clientes/${c.id}/venta`, "POST", { accion: "pago" });
    return v.prospecto?.proyectoId;
  });
  exigir(!!proyecto, `hay una web pagada de prueba (${proyecto})`);

  // 1 · En el estudio: Tienda no se puede elegir; sale en vivo con Presencia.
  await p.goto(`${B}/estudio/${proyecto}/web`);
  const sel = p.locator("form:has(select[name=plan])").first().locator("select[name=plan]");
  exigir(await sel.locator("option[value=tienda]").isDisabled() && await sel.locator("option").count() === 4, "en el estudio se eligen cuatro planes y Tienda está apagado");
  await sel.selectOption("presencia");
  await p.getByRole("button", { name: "Poner en vivo" }).click();
  exigir(await espera(p.locator("[role=status]:has-text('en vivo con el plan Presencia')")), "la web sale en vivo con Presencia");
  const enlace = new URL(await p.locator("a[href*='/mi-web?t=']").first().getAttribute("href"), B).href;

  exigir(!/data-modulo=/.test(await (await fetch(`${B}/web/${proyecto}`)).text()), "con Presencia su web sale sin módulo");
  // 2 · El cliente, con Presencia: edita, y no tiene asistente, reseñas ni «de dónde llegan».
  const cli = await nav.newContext({ viewport: { width: 1280, height: 900 } });
  const c = await cli.newPage();
  c.on("pageerror", (e) => fallas.push(`error en su panel: ${e.message}`));
  await c.goto(enlace);
  const menu = c.locator("nav[aria-label='Partes de tu panel']").first();
  await espera(c.locator("[data-ver-plan]"));
  const partes = async () => (await c.locator("aside nav a, aside nav button").allInnerTexts()).map((x) => x.replace(/\d+/g, "").trim()).filter(Boolean).join(",");
  exigir(/Inicio/.test(await partes()) && /Editar/.test(await partes()) && !/Asistente|Reseñas/.test(await partes()), `con Presencia su panel tiene Inicio y Editar, sin Asistente ni Reseñas (${await partes()})`);
  exigir(await c.locator("[data-subir-origen]").count() === 1 && /plan Atención/.test(await c.locator("[data-subir-origen]").innerText()), "en vez de «de dónde llegaron» ve que viene en Atención");
  exigir(/Plan Presencia · USD 23,00/.test(await c.locator("[data-ver-plan]").innerText()), "su plan se ve en el menú, como botón");
  await c.goto(`${enlace}&ver=editar`);
  exigir(await espera(c.locator("[data-editor-cliente]")), "con Presencia ya tiene el editor de su web");
  await c.locator("[data-elegir-aviso]").click();
  exigir(await espera(c.locator("[data-modulos-plan]")) && /plan Negocio/.test(await c.locator("[data-modulos-plan]").innerText()) && await c.locator("[data-modulo-activo]").count() === 0, "el módulo de su negocio le dice en qué plan viene");

  // 3 · «Tu plan»: ve los cuatro y sube a Atención él mismo.
  await c.goto(enlace);
  await c.locator("[data-ver-plan]").click();
  await c.waitForURL(/ver=plan/);
  const planes = c.locator("[data-planes-cliente]");
  exigir(await espera(planes) && await planes.locator("[data-plan]").count() === 4 && await planes.locator("[data-plan=presencia][data-mio=si] [data-plan-mio]").count() === 1, "«Tu plan» muestra los cuatro y marca el suyo");
  exigir(await planes.locator("[data-plan=tienda] [data-elegir-plan]").count() === 0 && /Disponible pronto/.test(await planes.locator("[data-plan=tienda]").innerText()), "Tienda no se puede elegir todavía");
  exigir(/USD 34,50/.test(await planes.locator("[data-plan=atencion]").innerText()), "los precios van con IVA");
  await c.screenshot({ path: join(capturas, "1-tu-plan.png"), fullPage: true });
  await planes.locator("[data-plan=atencion] [data-elegir-plan]").click();
  exigir(await espera(planes.locator("[data-plan=atencion] [data-confirmar-plan]")) && /próxima mensualidad/.test(await planes.locator("[data-plan=atencion]").innerText()), "al elegir, pide confirmar y dice desde cuándo paga");
  await planes.locator("[data-plan=atencion] [data-confirmar-plan]").click();
  exigir(await espera(c.locator("[role=status]:has-text('ahora tienes el plan Atención')")) && await espera(planes.locator("[data-plan=atencion][data-mio=si]")), "un toque más y ya tiene Atención, sin escribirle a nadie");
  exigir(/Asistente/.test(await partes()) && /Reseñas/.test(await partes()), `su panel ya trae Asistente y Reseñas (${await partes()})`);
  await c.goto(enlace);
  exigir(await c.locator("[data-subir-origen]").count() === 0, "y la invitación a subir desaparece");

  // 4 · Sube a Negocio: el módulo de su negocio (que vio en su muestra) vuelve a su web, y lo cambia por otro él mismo.
  const web = async () => (await fetch(`${B}/web/${proyecto}`)).text();
  exigir(!/data-modulo="turnos"/.test(await web()), "con Atención su web no muestra los turnos");
  await c.goto(`${enlace}&ver=plan`);
  await c.locator("[data-plan=negocio] [data-elegir-plan]").click();
  await c.locator("[data-plan=negocio] [data-confirmar-plan]").click();
  await espera(c.locator("[data-plan=negocio][data-mio=si]"));
  exigir(/data-modulo="turnos"/.test(await web()), "al subir a Negocio, los turnos salen en su web sin hacer nada más");
  await c.goto(`${enlace}&ver=editar`);
  await espera(c.locator("[data-editor-cliente]"));
  await c.locator("[data-elegir-aviso]").click();
  exigir(await espera(c.locator("[data-modulo-activo=turnos]")) && await c.locator("[data-modulo-activo]").count() === 6 && await c.locator("[data-modulo-activo]:checked").count() === 1 && await c.locator("[data-modulo-activo=turnos]").isChecked(), "con Negocio elige el módulo de su negocio entre seis; trae encendido el suyo y solo ese");
  await c.locator("[data-modulo-activo=catalogo]").check();
  exigir(!(await c.locator("[data-modulo-activo=turnos]").isChecked()) && await c.locator("[data-modulo-activo=catalogo]").isChecked(), "elige otro y reemplaza al que tenía (sistema/255: el plan trae uno)");
  await c.locator("[data-publicar-cambios]:visible").first().click();
  exigir(await espera(c.locator("[data-aviso-editor]")) && !/No se pudo|viene en el plan/i.test(await c.locator("[data-aviso-editor]").first().innerText()), "publica el cambio de módulo él mismo");
  exigir(/data-modulo="catalogo"/.test(await web()) && !/data-modulo="turnos"/.test(await web()), "su web ya muestra el catálogo en lugar de los turnos");
  await c.screenshot({ path: join(capturas, "2-modulo.png") });

  // 5 · El estudio ve su plan nuevo; el cliente baja y el módulo se apaga sin borrarse.
  await p.goto(`${B}/estudio/${proyecto}/web`);
  exigir(/Negocio/.test(await p.locator("form:has(select[name=plan])").first().locator("select[name=plan] option:checked").innerText()), "el estudio ve su plan nuevo");
  await c.goto(`${enlace}&ver=plan`);
  await c.locator("[data-plan=presencia] [data-elegir-plan]").click();
  exigir(/no se borra/.test(await c.locator("[data-plan=presencia]").innerText()), "al bajar le avisa que nada se borra");
  await c.locator("[data-plan=presencia] [data-confirmar-plan]").click();
  await espera(c.locator("[data-plan=presencia][data-mio=si]"));
  exigir(!/Asistente|Reseñas/.test(await partes()) && !/data-modulo="catalogo"/.test(await web()), "con Presencia otra vez, su panel vuelve a lo básico y el módulo se apaga en su web");
  await c.locator("[data-plan=negocio] [data-elegir-plan]").click();
  await c.locator("[data-plan=negocio] [data-confirmar-plan]").click();
  await espera(c.locator("[data-plan=negocio][data-mio=si]"));
  exigir(/data-modulo="catalogo"/.test(await web()), "y al volver a subir, vuelve tal como lo dejó");
  await c.locator("[data-plan=presencia] [data-elegir-plan]").click();
  await c.locator("[data-plan=presencia] [data-confirmar-plan]").click();
  await espera(c.locator("[data-plan=presencia][data-mio=si]"));

  // 6 · La ruta no deja contratar Tienda ni un plan inventado, y sin enlace válido no se cambia nada.
  const t = new URL(enlace).searchParams.get("t");
  const pedir = (cuerpo) => c.evaluate(async ([u, b]) => { const r = await fetch(u, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) }); return { estado: r.status, ...(await r.json().catch(() => ({}))) }; }, [`/portal/${proyecto}/mi-web/cambiar`, cuerpo]);
  const tienda = await pedir({ t, accion: "plan", plan: "tienda" });
  exigir(tienda.estado === 400 && /todavía no se puede contratar/.test(tienda.error ?? ""), "Tienda no se contrata ni llamando directo");
  exigir((await pedir({ t, accion: "plan", plan: "oro" })).estado === 400 && (await pedir({ t: "otro", accion: "plan", plan: "negocio" })).estado === 403, "ni un plan inventado, ni con un enlace falso");

  // 7 · En el celular.
  const cel = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const m = await cel.newPage();
  await m.goto(`${enlace}&ver=plan`);
  await espera(m.locator("[data-planes-cliente]"));
  exigir(await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "«Tu plan» no se desborda en el celular");
  await m.screenshot({ path: join(capturas, "3-tu-plan-celular.png"), fullPage: true });
  await m.goto(enlace);
  exigir(await espera(m.locator("[data-salud] a:has-text('Ver los planes')")), "en el celular llega a los planes desde «Tu web, al día»");
} finally { await nav.close(); }
if (fallas.length) { console.error(`\n${fallas.length} falla(s):\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
