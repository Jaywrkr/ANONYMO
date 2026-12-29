// «Lo hacemos por ti» (sistema/245), con nube.sh recién levantado. El cliente ve en su panel lo que puede pedirnos, con
// su precio; pide algo y entra a Ventas como «Lo pidió desde su panel». En el estudio se le pone precio a lo que se
// cotiza, se le responde y sale en la semana. Nada se le manda solo.
// Uso: node scripts/pruebas/e2e-pedir.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-pedir";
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

  // 0 · Una web en vivo y otra que el negocio empieza a armar.
  const d = await p.evaluate(async () => {
    const j = (u, m, b) => fetch(u, { method: m, headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json());
    const c = await j("/estudio/clientes/prueba", "POST", { nombre: "Cafe Pedidos Prueba", rubro: "restaurante", telefono: "099 555 0246" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { aprobar: true });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { estado: "contactado" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { quiereAMano: true });
    const v = await j(`/estudio/clientes/${c.id}/venta`, "POST", { accion: "pago" });
    const s = await j("/estudio/clientes/prueba", "POST", { nombre: "Spa Arma Prueba", rubro: "spa facial", telefono: "099 555 0247" });
    await j(`/estudio/clientes/${s.id}`, "PATCH", { aprobar: true });
    await j(`/estudio/clientes/${s.id}`, "PATCH", { estado: "contactado" });
    const html = await (await fetch("/estudio/clientes/nuevos?q=Spa%20Arma")).text();
    const muestra = (html.match(/\/m\/spa-arma-prueba-[a-z0-9]+/) ?? [""])[0];
    const g = muestra ? await j(`${muestra}/empezar`, "POST", {}) : {};
    return { proyecto: v.prospecto?.proyectoId, guia: g.panel };
  });
  exigir(!!d.proyecto && !!d.guia, `hay una web pagada (${d.proyecto}) y una guía empezada`);
  await p.goto(`${B}/estudio/${d.proyecto}/web`);
  await p.locator("form:has(select[name=plan])").first().locator("select[name=plan]").selectOption("presencia");
  await p.getByRole("button", { name: "Poner en vivo" }).click();
  await espera(p.locator("[role=status]:has-text('en vivo')"));
  const enlace = new URL(await p.locator("a[href*='/mi-web?t=']").first().getAttribute("href"), B).href;

  // 1 · El cliente ve la lista, con cada precio.
  const cli = await nav.newContext({ viewport: { width: 1280, height: 900 } });
  const c = await cli.newPage();
  c.on("pageerror", (e) => fallas.push(`error en su panel: ${e.message}`));
  await c.goto(enlace);
  await c.locator("aside [data-ver-pedir]").click();
  const lista = c.locator("[data-lo-hacemos]");
  const ids = async () => lista.locator("[data-pedible]").evaluateAll((e) => e.map((x) => x.dataset.pedible));
  exigir(await espera(lista) && (await ids()).join() === "cambio,carga,fotos,video,contenido,marca,estrategia,dominio,modulo,otra", `su panel tiene «Lo hacemos por ti», en orden y sin «dejarte la web lista» (${(await ids()).join()})`);
  exigir(/USD 40 \+ IVA/.test(await lista.locator("[data-pedible=carga]").innerText()) && /al mes/.test(await lista.locator("[data-pedible=contenido]").innerText()) && /Te lo cotizamos/.test(await lista.locator("[data-pedible=otra]").innerText()), "cada cosa dice su precio, o que se cotiza");
  await c.screenshot({ path: join(capturas, "1-lista-compu.png"), fullPage: true });

  // 2 · Pide algo con precio y algo que se cotiza. La tarjeta se cierra sola y dice qué pasó.
  await lista.locator("[data-pedible=carga] [data-pedir]").click();
  await lista.locator("[data-nota-pedido]").fill("Tengo la carta en PDF, son unas 30 cosas.");
  await lista.locator("[data-confirmar-pedido]").click();
  exigir(await espera(lista.locator("[role=status]:has-text('Pedido: Cargar tu menú')")) && await lista.locator("[data-pedible=carga][data-pedido=si] [data-ya-pedido]").count() === 1 && await lista.locator("[data-nota-pedido]").count() === 0, "pide «Cargar tu menú»: queda como pedido y la tarjeta se cierra");
  await lista.locator("[data-pedible=otra] [data-pedir]").click();
  await lista.locator("[data-nota-pedido]").fill("Una inauguración para 40 personas en marzo.");
  await lista.locator("[data-confirmar-pedido]").click();
  exigir(await espera(lista.locator("[role=status]:has-text('con el precio')")), "pide «Otra cosa»: le dice que le escribimos con el precio");
  await c.reload();
  exigir(await espera(c.locator("[data-pedible=carga][data-pedido=si]")) && await c.locator("[data-pedible=otra][data-pedido=si]").count() === 1 && await c.locator("[data-pedible=fotos] [data-pedir]").count() === 1, "al volver, lo pedido sigue marcado y lo demás se puede pedir");

  // 3 · En el estudio: entra a Ventas como pedido, con lo que escribió.
  await p.goto(`${B}/estudio/ventas`);
  exigir(await espera(p.locator("[data-pedido-fila]")) && await p.locator("[data-pedido-fila]").count() === 2, "en Ventas salen los dos como «Lo pidió desde su panel»");
  await p.screenshot({ path: join(capturas, "2-ventas-estudio.png") });
  await p.locator("[data-fila-venta]", { hasText: "Cargar tu menú" }).click();
  const pedido = p.locator("[data-pedido-panel]");
  exigir(await espera(pedido) && /Tengo la carta en PDF/.test(await pedido.innerText()) && /\/v\/[A-Za-z0-9_-]+/.test(await p.locator("[data-mensaje-venta]").innerText().catch(() => "")) && /de \$46\b/.test(await p.locator("main").innerText()) && /Pedido por el cliente/.test(await p.locator("[data-estado-venta]").innerText()) && /Recibimos tu pedido/.test(await p.locator("[data-mensaje-venta]").innerText()), "la venta muestra lo que escribió, su total con IVA ($46) y el mensaje con su propuesta, listo para mandar");
  // La propuesta que va a ver: describe lo que pidió, no un servicio genérico.
  const prop = await ctx.newPage();
  await prop.goto(new URL(await p.locator("[data-ver-propuesta]").getAttribute("href"), B).href);
  exigir(/cargados en tu web/.test(await prop.locator("[data-linea]").innerText()) && /40/.test(await prop.locator("[data-precio-linea]").innerText()) && !/alcance, etapas/.test(await prop.locator("[data-linea]").innerText()), "su propuesta dice qué recibe al cargar su menú, con su precio");
  await prop.close();
  await p.screenshot({ path: join(capturas, "3-pedido-estudio.png") });
  await pedido.locator("[data-ya-le-escribi]").click();
  exigir(await espera(p.locator("[role=status]:has-text('ya le escribiste')")) && await p.locator("[data-pedido-panel]").count() === 0, "«Ya le escribí» lo saca de pendientes");

  // 4 · Lo que se cotiza: sin precio no hay propuesta que mandar; con precio, sí.
  await p.goto(`${B}/estudio/ventas`);
  await p.locator("[data-fila-venta]", { hasText: "Otra cosa" }).click();
  exigir(await espera(p.locator("[data-pedido-panel]")) && /Ponle precio/.test(await p.locator("[data-pedido-panel]").innerText()) && await p.locator("[data-mensaje-venta]").count() === 0 && await p.locator("[data-ya-le-escribi]").count() === 0, "lo que se cotiza pide precio antes de poder responder");
  await p.locator("[data-pedido-panel] input[name=precio]").fill("250");
  await p.locator("[data-poner-precio]").click();
  exigir(await espera(p.locator("[role=status]:has-text('Precio guardado')")) && await p.locator("[data-mensaje-venta]").count() === 1 && await p.locator("[data-ya-le-escribi]").count() === 1, "con el precio puesto aparece la propuesta para mandar");
  await p.goto(`${B}/estudio/semana`);
  exigir(await espera(p.locator("text=Responder su pedido: Otra cosa")), "y en la semana sale «Responder su pedido»");

  // 5 · En el celular: está en Inicio y en la ayuda; el dominio llega con su tarjeta abierta.
  const cel = await nav.newContext({ ...devices["iPhone 13"] });
  const m = await cel.newPage();
  m.on("pageerror", (e) => fallas.push(`error en el celular: ${e.message}`));
  await m.goto(enlace);
  await m.locator("[data-inicio-pedir] [data-ir-pedir]").click();
  exigir(await espera(m.locator("[data-lo-hacemos]")) && await m.evaluate(() => document.documentElement.scrollWidth) <= 392, "en el celular se llega desde Inicio, y la lista cabe");
  await m.screenshot({ path: join(capturas, "4-lista-celular.png") });
  await m.locator("header [data-abrir-ayuda]").click();
  await m.locator("[data-buscar-ayuda]").fill("quiero mi dominio");
  await m.locator("[data-tema=dominio]").click();
  await m.locator("[data-ir-ayuda=pedir]").click();
  exigir(await espera(m.locator("[data-pedible=dominio] [data-confirmar-pedido]")), "desde la ayuda, «Pedir mi dominio» abre esa tarjeta lista para pedir");

  // 6 · Mientras arma su web: puede pedir que se la dejemos lista.
  await m.goto(`${d.guia}&ver=pedir`);
  exigir(await espera(m.locator("[data-pedir-guia] [data-pedible=web-lista]")) && /USD 400 \+ IVA/.test(await m.locator("[data-pedible=web-lista]").innerText()) && await m.locator("[data-pedible=cambio]").count() === 0, "en su guía se ofrece «Dejarte la web lista» (USD 400), y no el cambio puntual");
  await cel.close();

  // 7 · La Oferta del estudio muestra la lista y cuáles precios faltan confirmar.
  await p.goto(`${B}/estudio/oferta`);
  const of = p.locator("[data-lo-hacemos-oferta]");
  exigir(await espera(of) && await of.locator("[data-pedible-oferta]").count() === 11 && await of.locator("[data-pedible-oferta]:has-text('por confirmar')").count() === 4, "la Oferta trae las once cosas y marca los cuatro precios por confirmar (el módulo extra entre ellos)");
} finally { await nav.close(); }
console.log(fallas.length ? `\nFallas (${fallas.length}):\n- ${fallas.join("\n- ")}` : "\nTodo bien.");
process.exit(fallas.length ? 1 : 0);
