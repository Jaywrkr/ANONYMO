// La portada de Unmake (sistema/102), con nube.sh levantado. Solo lee la web pública: no escribe nada.
// Comprueba que la portada es la web nueva, que nada dice el nombre anterior, que las páginas viejas llevan a la portada,
// el laboratorio, el caso de proyecto y el ancho de celular. Uso: node scripts/pruebas/e2e-portada.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-portada";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});

try {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error en la página: ${e.message}`));
  await p.goto(B, { waitUntil: "load" });
  await p.waitForTimeout(2600);
  exigir(/Unmake/.test(await p.title()), "la portada es la web de Unmake");
  const texto = await p.locator("body").innerText();
  exigir(!/anonymo/i.test(texto) && !/anonymo/i.test(await p.content()), "nada dice el nombre anterior");
  exigir(/Agencia de estrategia, diseño y tecnología/.test(texto) && /^trabajo$/i.test(await p.locator("#trabajo h2").getAttribute("aria-label") ?? ""), "se presenta como agencia y muestra su trabajo");
  exigir(await p.locator("#heroC").count() === 1 && await p.locator("#pieC").count() === 1 && await p.locator("[data-desarmar]").count() >= 2, "el logo se desarma arriba, vuelve en el pie y se puede desarmar la web");
  exigir(!/\$\s?\d|USD/.test(texto), "no hay precios en la portada");
  // web/186: que la IA y Google la encuentren, y que cada caso tenga su página.
  const html = await p.content();
  exigir(/application\/ld\+json/.test(html) && /"ProfessionalService"/.test(html) && !/fonts\.googleapis/.test(html), "datos para Google y la IA, y fuentes propias");
  const llms = await (await fetch(`${B}/llms.txt`)).text();
  const mapa = await (await fetch(`${B}/sitemap.xml`)).text();
  exigir(/# Unmake/.test(llms) && /casos\/coresolutions/.test(llms) && /casos\/whitedot/.test(mapa), "llms.txt y el mapa del sitio con los casos");
  const caso = await fetch(`${B}/casos/coresolutions`);
  const ch = await caso.text();
  exigir(caso.status === 200 && /<h1[^>]*>Core<i>solutions<\/i><\/h1>/.test(ch) && /CreativeWork/.test(ch) && !/_next\/static/.test(ch), "cada caso tiene su página propia, liviana");
  exigir((await fetch(`${B}/casos/no-existe`)).status === 404, "un caso que no existe da 404");
  // web/187: inglés, privacidad y la página que no existe.
  const en = await (await fetch(`${B}/en`)).text();
  exigir(/<html lang="en">/.test(en) && /Strategy,<\/span>/.test(en) && !/Pensamos la/.test(en) && /hreflang="es"/.test(en), "la portada en inglés");
  const { execFileSync } = await import("node:child_process");
  let alDia = true;
  try { execFileSync("python3", ["scripts/web-en.py", "--revisar"], { stdio: "pipe" }); } catch { alDia = false; }
  exigir(alDia, "la portada en inglés está al día con la española (python3 scripts/web-en.py)");
  exigir((await fetch(`${B}/en/casos/jaywrkr`)).status === 200 && /lang="en"/.test(await (await fetch(`${B}/en/casos/jaywrkr`)).text()), "los casos en inglés");
  const priv = await (await fetch(`${B}/privacidad`)).text();
  exigir(/Tus datos/.test(priv) && /15 días/.test(priv) && (await fetch(`${B}/en/privacy`)).status === 200 && /href="\/privacidad"/.test(html), "la política de privacidad, enlazada desde la portada");
  const nf = await fetch(`${B}/esta-pagina-no-existe`);
  exigir(nf.status === 404 && /se desarmó/.test(await nf.text()), "la página que no existe dice que se desarmó");
  await p.screenshot({ path: join(capturas, "portada-1440.png") });

  // El caso de proyecto se abre desde la lista y se cierra con Escape.
  await p.locator("#trabajo").scrollIntoViewIfNeeded();
  await p.locator(".obra").first().click();
  await p.waitForSelector("#case.open");
  exigir(/Nuestra propia marca/.test(await p.locator("#ctext").innerText()), "al tocar un proyecto se abre su caso");
  await p.waitForTimeout(900);
  await p.keyboard.press("Escape");
  await p.waitForSelector("#case.open", { state: "detached", timeout: 4000 }).catch(() => {});
  exigir(await p.locator("#case.open").count() === 0, "y se cierra con Escape");

  // Las páginas de la web anterior llevan a la portada.
  for (const ruta of ["/agentes", "/agentes/atlas", "/casos", "/proceso", "/sistema", "/en/casos", "/unmake"]) {
    const r = await fetch(B + ruta, { redirect: "manual" });
    exigir([307, 308].includes(r.status) && new URL(r.headers.get("location"), B).pathname === "/", `${ruta} lleva a la portada`);
  }

  // El laboratorio.
  await p.goto(`${B}/lab`, { waitUntil: "load" });
  await p.waitForTimeout(1200);
  exigir(await p.locator(".card").count() === 16, "el laboratorio tiene sus 16 piezas");
  exigir(!/anonymo/i.test(await p.content()), "y tampoco dice el nombre anterior");

  // Una página que no existe y el contacto usan el marco nuevo.
  await p.goto(`${B}/no-existe-esta-pagina`);
  exigir(/se desarmó/.test(await p.locator("h1").innerText()) && await p.locator("header svg[aria-label='unmake.']").count() === 1, "la página no encontrada lleva el logo nuevo");
  await p.goto(`${B}/contacto`);
  exigir(await p.locator("header svg[aria-label='unmake.']").count() === 1 && !/anonymo/i.test(await p.locator("body").innerText()), "el contacto lleva el logo nuevo");
  await p.screenshot({ path: join(capturas, "contacto-1440.png") });
  await ctx.close();

  // Celular: nada se sale de la pantalla.
  const cel = await nav.newContext({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true });
  const m = await cel.newPage();
  m.on("pageerror", (e) => fallas.push(`error en celular: ${e.message}`));
  await m.goto(B, { waitUntil: "load" });
  await m.waitForTimeout(2600);
  exigir(await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "en celular la portada no se desborda");
  await m.screenshot({ path: join(capturas, "portada-390.png") });
  await m.goto(`${B}/lab`, { waitUntil: "load" });
  await m.waitForTimeout(800);
  exigir(await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "ni el laboratorio");
  await cel.close();
} finally {
  await nav.close();
}
if (fallas.length) { console.error(`\n${fallas.length} fallas`); process.exit(1); }
console.log("\nTodo bien.");
