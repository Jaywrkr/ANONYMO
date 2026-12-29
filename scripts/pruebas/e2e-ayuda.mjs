// La ayuda del panel del cliente (sistema/244), con nube.sh recién levantado. Un botón «Ayuda» siempre a la mano: los
// temas se buscan sin esperar y «Llévame ahí» abre la parte exacta del editor; lo que su plan no trae le dice en cuál
// viene; lo que no calza con ningún tema lo responde la IA (aquí, la falsa) o le ofrece escribirnos; y en el estudio se
// ve lo que preguntó. También en su guía, mientras arma su web.
// Uso: node scripts/pruebas/e2e-ayuda.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-ayuda";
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

  // 0 · Una web de prueba en vivo con Presencia, y otra que el negocio empieza a armar.
  const d = await p.evaluate(async () => {
    const j = (u, m, b) => fetch(u, { method: m, headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json());
    await j("/estudio/clientes/ajustes", "PATCH", { numero: "099 555 0000" });
    const c = await j("/estudio/clientes/prueba", "POST", { nombre: "Dental Ayuda Prueba", rubro: "odontólogo", telefono: "099 555 0244" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { aprobar: true });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { estado: "contactado" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { quiereAMano: true });
    const v = await j(`/estudio/clientes/${c.id}/venta`, "POST", { accion: "pago" });
    const s = await j("/estudio/clientes/prueba", "POST", { nombre: "Cafe Guia Prueba", rubro: "restaurante", telefono: "099 555 0245" });
    await j(`/estudio/clientes/${s.id}`, "PATCH", { aprobar: true });
    await j(`/estudio/clientes/${s.id}`, "PATCH", { estado: "contactado" });
    const html = await (await fetch("/estudio/clientes/nuevos?q=Cafe%20Guia")).text();
    const muestra = (html.match(/\/m\/cafe-guia-prueba-[a-z0-9]+/) ?? [""])[0];
    const g = muestra ? await j(`${muestra}/empezar`, "POST", {}) : {};
    return { proyecto: v.prospecto?.proyectoId, guia: g.panel };
  });
  exigir(!!d.proyecto && !!d.guia, `hay una web pagada (${d.proyecto}) y una guía empezada`);
  await p.goto(`${B}/estudio/${d.proyecto}/web`);
  await p.locator("form:has(select[name=plan])").first().locator("select[name=plan]").selectOption("presencia");
  await p.getByRole("button", { name: "Poner en vivo" }).click();
  await espera(p.locator("[role=status]:has-text('en vivo')"));
  const enlace = new URL(await p.locator("a[href*='/mi-web?t=']").first().getAttribute("href"), B).href;

  // 1 · En la computadora: el botón está en el menú y abre un panel a la derecha con lo más pedido.
  const cli = await nav.newContext({ viewport: { width: 1280, height: 900 } });
  await cli.route("https://wa.me/**", (r) => r.fulfill({ status: 200, contentType: "text/html", body: "whatsapp falso" }));
  const c = await cli.newPage();
  c.on("pageerror", (e) => fallas.push(`error en su panel: ${e.message}`));
  await c.goto(enlace);
  const abrir = () => c.locator("aside [data-abrir-ayuda]").click();
  exigir(await espera(c.locator("aside [data-abrir-ayuda]")), "el botón «Ayuda» está en el menú de su panel");
  await abrir();
  const hoja = c.locator("[data-ayuda]");
  exigir(await espera(hoja) && await hoja.locator("[data-tema]").count() === 6, "abre con las seis cosas que más se piden");
  const caja = await hoja.boundingBox();
  exigir(caja && caja.x > 800 && caja.height > 850, "en la computadora es un panel a la derecha, de alto completo");
  await c.screenshot({ path: join(capturas, "1-ayuda-compu.png") });

  // 2 · Busca sin esperar y «Llévame ahí» abre la parte exacta del editor.
  await hoja.locator("[data-buscar-ayuda]").fill("como cambio mi horario");
  exigir(await hoja.locator("[data-tema]").first().getAttribute("data-tema") === "horario", "al escribir «cómo cambio mi horario», el primer tema es el horario");
  await hoja.locator("[data-buscar-ayuda]").press("Enter");
  const tema = hoja.locator("[data-tema-ayuda=horario]");
  exigir(await espera(tema) && await tema.locator("ol li").count() === 3, "la respuesta va en tres pasos");
  await c.screenshot({ path: join(capturas, "2-tema-compu.png") });
  exigir(/ver=editar&abrir=ubicacion/.test(await tema.locator("[data-ir-ayuda=editar]").getAttribute("href") ?? ""), "con un botón que lleva a su horario");
  await tema.locator("[data-ir-ayuda=editar]").click();
  exigir(await espera(c.locator("[data-seccion-abierta^=ubicacion]")), "y el editor abre directo en «Ubicación y horario»");

  // 3 · Lo que su plan no trae: le dice en cuál viene y lo lleva a los planes.
  await abrir();
  await hoja.locator("[data-buscar-ayuda]").fill("pedir reseñas");
  await hoja.locator("[data-tema=resenas]").click();
  exigir(await espera(hoja.locator("[data-viene-con]")) && /plan Atención/.test(await hoja.locator("[data-viene-con]").innerText()) && /ver=plan/.test(await hoja.locator("[data-ir-ayuda=plan]").getAttribute("href") ?? ""), "con Presencia, las reseñas: «viene desde el plan Atención» y el botón a los planes");

  // 4 · Lo que no calza con ningún tema: se pregunta (responde la IA) y, si no lo sabe, ofrece escribirnos.
  await hoja.locator("[data-otra-cosa]").click();
  await hoja.locator("[data-buscar-ayuda]").fill("puedo cambiar la letra de mi web");
  exigir(await espera(hoja.locator("[data-preguntar]")), "si no hay un tema claro, ofrece preguntarlo");
  await hoja.locator("[data-preguntar]").click();
  exigir(await espera(hoja.locator("[data-sin-tema] [data-respuesta-ayuda]")) && /no se cambia desde tu panel/.test(await hoja.locator("[data-respuesta-ayuda]").innerText()), "la ayuda responde con IA lo que no está en un tema");
  const [ , ] = await Promise.all([c.waitForURL(/wa\.me\/593995550000/, { timeout: 15000 }).catch(() => undefined), hoja.locator("[data-sin-tema] [data-escribirnos]").click()]);
  exigir(/wa\.me\/593995550000/.test(c.url()) && decodeURIComponent(c.url()).includes("les escribo de Dental Ayuda Prueba. puedo cambiar la letra de mi web"), "«Escribirnos por WhatsApp» abre nuestro WhatsApp con quién es y qué preguntó");
  await c.goto(enlace);
  await abrir();
  await hoja.locator("[data-buscar-ayuda]").fill("quiero poner mi instagram");
  await hoja.locator("[data-preguntar]").click();
  exigir(await espera(hoja.locator("[data-tema-ayuda=contacto] [data-respuesta-ayuda]")), "cuando la IA reconoce el tema, responde y deja el botón que lo lleva");

  // 5 · Su color lo cambia él mismo, desde la ayuda.
  await hoja.locator("[data-otra-cosa]").click();
  await hoja.locator("[data-buscar-ayuda]").fill("cambiar el color");
  await hoja.locator("[data-tema=color]").click();
  await hoja.locator("[data-ir-ayuda=editar]").click();
  exigir(await espera(c.locator("[data-seccion-abierta=toda] [data-color-cliente]")), "«Ir a mi color» abre «Aviso, color y módulo»");
  await c.locator("[data-color-cliente] input[type=color]").fill("#0a7d5a");
  await c.locator("[data-publicar-cambios]").click();
  exigir(await espera(c.locator("[data-aviso-editor]:has-text('Publicado')")), "cambia su color y lo publica");
  await c.reload();
  await c.goto(`${enlace}&ver=editar&abrir=general`);
  exigir(await espera(c.locator("[data-color-cliente] [data-color-ejemplo]")) && (await c.locator("[data-color-cliente] input[type=color]").inputValue()).toLowerCase() === "#0a7d5a", "el color queda guardado, y puede volver al de su plantilla");

  // 6 · En el celular: el botón va arriba y la ayuda sube desde abajo, sin desbordar.
  const cel = await nav.newContext({ ...devices["iPhone 13"] });
  const m = await cel.newPage();
  m.on("pageerror", (e) => fallas.push(`error en el celular: ${e.message}`));
  await m.goto(enlace);
  await m.locator("header [data-abrir-ayuda]").click();
  exigir(await espera(m.locator("[data-ayuda]")) && await m.evaluate(() => document.documentElement.scrollWidth) <= 392, "en el celular la ayuda cabe");
  const cajaM = await m.locator("[data-ayuda]").boundingBox();
  exigir(cajaM && cajaM.y > 60 && Math.round(cajaM.y + cajaM.height) >= 660, "y sube desde abajo, al alcance del pulgar");
  await m.waitForTimeout(600);
  await m.screenshot({ path: join(capturas, "3-ayuda-celular.png") });
  await m.locator("[data-tema=aviso]").click();
  await espera(m.locator("[data-tema-ayuda=aviso]"));
  await m.waitForTimeout(300);
  await m.screenshot({ path: join(capturas, "4-tema-celular.png") });

  // 7 · En su guía, mientras arma su web: los temas son los de armarla, y lo llevan a su paso.
  await m.goto(d.guia);
  exigir(await espera(m.locator("[data-recorrido] header [data-abrir-ayuda]")), "en la guía también está «Ayuda»");
  await m.locator("[data-recorrido] header [data-abrir-ayuda]").click();
  const temasGuia = await m.locator("[data-ayuda] [data-tema]").evaluateAll((e) => e.map((x) => x.dataset.tema));
  exigir(temasGuia[0] === "publicar" && !temasGuia.includes("pago"), `en la guía, lo primero es cómo publicar (${temasGuia.join()})`);
  await m.locator("[data-tema=publicar]").click();
  await m.locator("[data-ir-ayuda=plan]").click();
  exigir(await espera(m.locator("[data-recorrido][data-paso=plan] [data-faltan-pasos]")) && await m.locator("[data-ayuda]").count() === 0, "«Ir a publicar» cierra la ayuda y lo lleva al último paso, que dice lo que le falta");
  await cel.close();

  // 8 · En el estudio se ve lo que preguntó (solo lo que no encontró a la primera).
  await p.goto(`${B}/estudio/${d.proyecto}/web`);
  const pre = p.locator("[data-preguntas-ayuda]");
  exigir(await espera(pre) && /cambiar la letra de mi web/.test(await pre.innerText()) && /Sin respuesta en la ayuda/.test(await pre.innerText()) && /instagram/.test(await pre.innerText()) && !/cómo cambio mi horario|como cambio mi horario/.test(await pre.innerText()), "el estudio ve lo que no encontró, y no lo que resolvió solo");
  await pre.scrollIntoViewIfNeeded();
  await p.screenshot({ path: join(capturas, "5-preguntas-estudio.png") });
} finally { await nav.close(); }
console.log(fallas.length ? `\nFallas (${fallas.length}):\n- ${fallas.join("\n- ")}` : "\nTodo bien.");
process.exit(fallas.length ? 1 : 0);
