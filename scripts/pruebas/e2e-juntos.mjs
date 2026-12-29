// Varios módulos, equipo y partes propias (sistema/250). Con el plan Negocio, el cliente tiene turnos y catálogo a la vez;
// pone quiénes atienden y en su web se elige con quién, cada uno con su agenda; y agrega una parte propia con foto, botón
// y fecha, que deja de salir sola cuando vence.
// Uso: bash scripts/pruebas/una.sh e2e-juntos [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, devices } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-juntos";
mkdirSync(capturas, { recursive: true });
const AQUI = dirname(fileURLToPath(import.meta.url));
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 30000) => loc.first().waitFor({ timeout: ms }).then(() => true, () => false);

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 950 } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio/);
  const proyecto = await p.evaluate(async () => {
    const j = (u, m, b) => fetch(u, { method: m, headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json());
    const c = await j("/estudio/clientes/prueba", "POST", { nombre: "Barbería Juntos Prueba", rubro: "barbería", telefono: "099 555 0500" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { aprobar: true });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { estado: "contactado" });
    await j(`/estudio/clientes/${c.id}`, "PATCH", { quiereAMano: true });
    const v = await j(`/estudio/clientes/${c.id}/venta`, "POST", { accion: "pago" });
    return v.prospecto?.proyectoId;
  });
  exigir(!!proyecto, `hay una barbería pagada de prueba (${proyecto})`);
  await p.goto(`${B}/estudio/${proyecto}/web`);
  await p.locator("form:has(select[name=plan])").first().locator("select[name=plan]").selectOption("negocio");
  await p.getByRole("button", { name: "Poner en vivo" }).click();
  await espera(p.locator("[role=status]:has-text('en vivo')"));
  const enlace = new URL(await p.locator("a[href*='/mi-web?t=']").first().getAttribute("href"), B).href;

  const cli = await nav.newContext({ viewport: { width: 1280, height: 900 } });
  const c = await cli.newPage();
  c.on("pageerror", (e) => fallas.push(`error en su panel: ${e.message}`));
  const publicar = async () => { await c.locator("[data-publicar-cambios]").click(); return espera(c.locator("[data-aviso-editor]:has-text('Publicado')")); };
  const cel = await nav.newContext({ ...devices["iPhone 13"] });
  await cel.route("https://wa.me/**", (r) => r.fulfill({ status: 200, contentType: "text/html", body: "whatsapp falso" }));
  const w = await cel.newPage();
  w.on("pageerror", (e) => fallas.push(`error en su web: ${e.message}`));

  // 1 · El plan trae un módulo (sistema/255): el cliente elige cuál, y uno nuevo reemplaza al que tenía.
  await c.goto(`${enlace}&ver=editar&abrir=general`);
  await espera(c.locator("[data-modulos]"));
  exigir(await c.locator("[data-modulo-activo=turnos]").isChecked() && await c.locator("[data-modulo-activo]:checked").count() === 1, "nace con sus turnos encendidos");
  await c.locator("[data-modulo-activo=catalogo]").check();
  exigir(!(await c.locator("[data-modulo-activo=turnos]").isChecked()) && await c.locator("[data-modulo-activo=catalogo]").isChecked() && await c.locator("[data-segundo-modulo] [data-pedir-modulo]").count() === 1, "elegir el catálogo reemplaza a los turnos, y dice cómo pedir un segundo módulo");
  await c.locator("[data-modulo-activo=turnos]").check();
  exigir(await c.locator("[data-modulo-activo]:checked").count() === 1 && await c.locator("[data-modulo-activo=turnos]").isChecked(), "vuelve a sus turnos: sigue siendo uno");
  // El segundo módulo es un extra: lo pone el estudio. Desde ahí el cliente conserva los dos.
  await p.goto(`${B}/estudio/${proyecto}/web/editar`);
  await espera(p.locator("[data-secciones] li").first());
  await p.locator("[data-panel-campos] button:has-text('Toda la web')").click();
  await p.locator("[data-modulo-activo=catalogo]").check();
  exigir(await p.locator("[data-modulo-activo=turnos]").isChecked() && await p.locator("[data-modulo-activo=catalogo]").isChecked(), "el estudio enciende el catálogo y los turnos siguen");
  await p.locator("[data-publicar-cambios]").click();
  exigir(await espera(p.locator("[data-aviso-editor]:has-text('Publicado')")), "y lo publica: el segundo módulo es un extra que pone el estudio");
  await c.goto(`${enlace}&ver=editar&abrir=general`);
  await espera(c.locator("[data-modulos]"));
  exigir(await c.locator("[data-modulo-activo=turnos]").isChecked() && await c.locator("[data-modulo-activo=catalogo]").isChecked(), "el cliente ve sus dos módulos encendidos");
  await c.locator("[data-modulo-activo=clase]").check();
  exigir(!(await c.locator("[data-modulo-activo=turnos]").isChecked()) && await c.locator("[data-modulo-activo=clase]").isChecked() && await c.locator("[data-modulo-activo=catalogo]").isChecked(), "otra forma de reservar reemplaza a la anterior, sin tocar el catálogo");
  await c.locator("[data-modulo-activo=turnos]").check();
  await c.screenshot({ path: join(capturas, "1-dos-modulos.png") });
  exigir(/Todo publicado/.test(await c.locator("[data-publicar-cambios]").innerText()), "vuelve a turnos y catálogo: queda como estaba, nada que publicar");
  await w.goto(`${B}/web/${proyecto}`);
  exigir(await espera(w.locator("[data-modulo=turnos]")) && await w.locator("[data-modulo]").count() === 2, "su web muestra los dos módulos, cada uno como una parte");

  // 2 · Quiénes atienden: en su web se elige con quién, y cada uno tiene su agenda.
  await c.goto(`${enlace}&ver=editar&abrir=turnos`);
  const eq = c.locator("[data-equipo]");
  await espera(eq);
  await eq.locator("[data-otra-persona]").click();
  await eq.locator("[data-persona='0']").fill("Leo");
  await eq.locator("[data-otra-persona]").click();
  await eq.locator("[data-persona='1']").fill("Mateo");
  await c.locator("[data-bloquear-turnos]").check();
  await eq.scrollIntoViewIfNeeded();
  await c.screenshot({ path: join(capturas, "2-quienes-atienden.png") });
  exigir(await publicar(), "pone a Leo y a Mateo, enciende «contar» y publica");
  await w.goto(`${B}/web/${proyecto}`);
  const caja = w.locator("#turnos");
  await caja.scrollIntoViewIfNeeded();
  exigir(await espera(caja.locator("[data-con-quien]")) && (await caja.locator("[data-con]").allInnerTexts()).join() === "Cualquiera,Leo,Mateo", "su web pregunta «Con quién»: Cualquiera, Leo o Mateo");
  await caja.locator("[data-con=Mateo]").click();
  await caja.locator("[data-dia]").nth(1).click();
  const dia = await caja.locator("[data-dia]").nth(1).getAttribute("data-dia");
  const hora = await caja.locator("[data-hora]").first().getAttribute("data-hora");
  await caja.locator("[data-hora]").first().click();
  await caja.locator("input[autocomplete=given-name]").fill("Ana");
  exigir(/quiero un turno: .+ con Mateo, /.test(await caja.locator("button[data-demo]").getAttribute("data-mensaje") ?? ""), "el mensaje dice con quién");
  await w.screenshot({ path: join(capturas, "3-con-quien-celular.png") });
  const [r1] = await Promise.all([w.waitForResponse((r) => r.url().endsWith("/_turno")), caja.locator("button[data-demo]").click()]);
  exigir(r1.ok() && (await r1.json()).reserva?.con === "Mateo", `el turno queda con Mateo (${dia} ${hora})`);
  await w.reload();
  await w.locator("#turnos").scrollIntoViewIfNeeded();
  const horaDe = async (con) => { await w.locator(`#turnos [data-con="${con}"]`).click(); await w.locator(`#turnos [data-dia="${dia}"]`).click(); await w.waitForTimeout(600); return w.locator(`#turnos [data-hora="${hora}"]`).count(); };
  await espera(w.locator("#turnos [data-con]"));
  await w.waitForTimeout(1200);
  exigir(await horaDe("Mateo") === 0 && await horaDe("Leo") === 1 && await horaDe("") === 1, "esa hora ya no está con Mateo, pero sí con Leo y con «Cualquiera»");
  await w.locator(`#turnos [data-hora="${hora}"]`).click();
  await w.locator("#turnos input[autocomplete=given-name]").fill("Beto");
  const [r2] = await Promise.all([w.waitForResponse((r) => r.url().endsWith("/_turno")), w.locator("#turnos button[data-turno]").click()]);
  exigir(r2.ok() && (await r2.json()).reserva?.con === "Leo", "con «Cualquiera», le toca a Leo, que estaba libre");
  await w.reload();
  await espera(w.locator("#turnos [data-con]"));
  await w.waitForTimeout(1200);
  exigir(await horaDe("") === 0, "con los dos ocupados, esa hora deja de ofrecerse");
  await c.goto(enlace);
  const pedidos = c.locator("[data-turnos-pedidos]");
  exigir(await espera(pedidos) && /con Mateo/.test(await pedidos.innerText()) && /con Leo/.test(await pedidos.innerText()), "en su panel cada turno dice con quién es");

  // 3 · Una parte propia: título, texto, foto, botón y fecha.
  await c.goto(`${enlace}&ver=editar`);
  await espera(c.locator("[data-secciones] [data-seccion]"));
  await c.locator("[data-agregar-parte]").click();
  const nota = c.locator("[data-panel-nota]");
  exigir(await espera(nota), "«Agregar una parte propia» abre su panel de una");
  await nota.locator("[data-nota-titulo]").fill("Martes de 2x1");
  await nota.locator("[data-nota-texto]").fill("Ven con alguien los martes y el segundo corte va por la casa.\n\nSolo en enero.");
  await nota.locator("[data-nota-foto]").setInputFiles(join(AQUI, "imagen.png"));
  exigir(await espera(nota.locator("img")), "sube su foto");
  await nota.locator("[data-tipo-boton=whatsapp]").click();
  await c.waitForTimeout(2500);
  await c.screenshot({ path: join(capturas, "4-parte-propia-en-el-editor.png") });
  exigir(await publicar(), "la publica");
  await w.goto(`${B}/web/${proyecto}`);
  const parte = w.locator("[data-nota]");
  exigir(await espera(parte) && /Martes de 2x1/.test(await parte.innerText()) && /Solo en enero/.test(await parte.innerText()) && await parte.locator("img").count() === 1, "su web muestra la parte nueva, con su texto y su foto");
  exigir(/vi «Martes de 2x1» en su web/.test(await parte.locator("[data-boton-nota]").getAttribute("data-mensaje") ?? ""), "y su botón abre WhatsApp con el mensaje armado");
  await parte.scrollIntoViewIfNeeded();
  await w.screenshot({ path: join(capturas, "5-parte-propia-celular.png") });
  await c.goto(`${enlace}&ver=editar`);
  await espera(c.locator("[data-secciones] [data-seccion]"));
  await c.waitForTimeout(1500);
  const fila = c.locator("[data-secciones] [data-seccion]", { hasText: "Martes de 2x1" });
  exigir(await fila.count() === 1, "en su editor aparece con su título, como una parte más");
  const sid = await fila.getAttribute("data-seccion");
  exigir(await c.locator(`[data-subir="${sid}"]`).count() === 1, "se puede mover como cualquier otra");
  // Con fecha de ayer deja de salir sola, y el editor la sigue mostrando para cambiarle la fecha.
  await fila.locator("button").first().click();
  const ayer = await c.evaluate(() => { const d = new Date(Date.now() - 2 * 86_400_000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; });
  await espera(nota);
  await nota.locator("[data-nota-hasta]").fill(ayer);
  exigir(await publicar(), "le pone «mostrar hasta» una fecha que ya pasó");
  await w.goto(`${B}/web/${proyecto}`);
  await espera(w.locator("[data-modulo=turnos]"));
  exigir(await w.locator("[data-nota]").count() === 0, "vencida, ya no sale en su web");
  await c.goto(`${enlace}&ver=editar`);
  await espera(c.locator("[data-secciones] [data-seccion]"));
  await c.waitForTimeout(1500);
  exigir(/Martes de 2x1 \(ya venció\)/.test(await c.locator("[data-escondidas]").innerText().catch(() => "")), "en su editor queda entre las escondidas, marcada como vencida");
  await cel.close();
} finally { await nav.close(); }
console.log(fallas.length ? `\nFallas (${fallas.length}):\n- ${fallas.join("\n- ")}` : "\nTodo bien.");
process.exit(fallas.length ? 1 : 0);
