// La portada viva de las 16 plantillas (sistema/149), con nube.sh levantado. En un celular de 390 px:
// sin errores, «abierto ahora» con el horario del ejemplo, una luz que pasea sola, lo que se arrastra se mueve,
// el disco gira, las brasas se dibujan, el tablero termina en el nombre; y con «menos movimiento», todo quieto y legible.
// Uso: node scripts/pruebas/e2e-portadas.mjs [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-portadas";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const RUBRO = { sonrisa: "odontologia", refugio: "psicologia", rocio: "spa", pausa: "yoga", ocaso: "psicologia", esmalte: "odontologia", piedra: "spa", arcilla: "yoga", bruma: "dermatologia", brotes: "pediatria", brasa: "comida", mantel: "restaurante", atelier: "belleza", navaja: "barberia", pulso: "gimnasio", toga: "legal", taller: "taller", nitido: "medicina", grafico: "belleza", sereno: "dermatologia", mosaico: "guarderia", revista: "restaurante", noche: "restaurante" };
const TONO = { sonrisa: "salud", refugio: "salud", rocio: "belleza", pausa: "belleza", ocaso: "salud", esmalte: "salud", piedra: "belleza", arcilla: "belleza", bruma: "salud", brotes: "salud", nitido: "salud", sereno: "salud", toga: "legal", atelier: "belleza", grafico: "belleza", navaja: "belleza" };
const url = (v, extra = "") => `${B}/m/ejemplo/${TONO[v] ?? "otro"}/${v}?fotos=${RUBRO[v]}&previa=1${extra}`;

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const cel = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  // Las fotos de ejemplo vienen de Unsplash; sin internet, una imagen local.
  await cel.route(/unsplash\.com/, (r) => r.fulfill({ status: 200, contentType: "image/svg+xml", body: "<svg xmlns='http://www.w3.org/2000/svg' width='800' height='1000'><rect width='100%' height='100%' fill='#8a7'/></svg>" }));
  for (const v of Object.keys(RUBRO)) {
    const p = await cel.newPage();
    const errores = [];
    p.on("pageerror", (e) => errores.push(e.message));
    await p.goto(url(v));
    await p.waitForTimeout(3600);
    const vivo = await p.locator("[data-sec=portada] [data-vivo]").first().innerText().catch(() => "");
    const toque = await p.evaluate(() => { const el = document.querySelector("[data-toque]"); return el ? Number(getComputedStyle(el).getPropertyValue("--tx")) : null; });
    exigir(!errores.length && /^(Abierto ahora|Cerrado ·|Abre hoy)/i.test(vivo), `${v}: sin errores y con «${vivo}»${errores.length ? ` (${errores[0]})` : ""}`);
    if (toque !== null) exigir(Math.abs(toque - 0.5) > 0.01, `${v}: la luz pasea sola aunque nadie toque (--tx ${toque})`);
    exigir(await p.evaluate(() => document.documentElement.scrollWidth) <= 392, `${v}: la portada cabe en el celular`);
    // Lo que se arrastra.
    const arr = p.locator("[data-sec=portada] [data-arrastra]").first();
    if (await arr.count()) {
      await arr.evaluate((el) => el.scrollIntoView({ block: "center" })); await p.waitForTimeout(500);
      const caja = await arr.boundingBox();
      if (caja) {
        const x = caja.x + caja.width / 2, y = caja.y + caja.height / 2;
        // Se agarra lo que esté arriba en ese punto (en un collage, puede ser otra foto).
        await p.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest("[data-arrastra]")?.setAttribute("data-agarrado", ""), [x, y]);
        await p.mouse.move(x, y);
        await p.mouse.down(); await p.mouse.move(x + 60, y + 30, { steps: 6 }); await p.mouse.up();
        exigir(/60px 30px/.test(await p.locator("[data-agarrado]").evaluate((el) => el.style.translate).catch(() => "")), `${v}: lo que se arrastra se mueve con el dedo`);
      }
    }
    // El disco que gira.
    const disco = p.locator("[data-gira]").first();
    if (await disco.count()) {
      await disco.evaluate((el) => el.scrollIntoView({ block: "center" })); await p.waitForTimeout(500);
      const c = await disco.boundingBox();
      const cx = c.x + c.width / 2, cy = c.y + c.height / 2, r = c.width / 3;
      await p.mouse.move(cx + r, cy); await p.mouse.down();
      for (let a = 0; a <= 90; a += 15) await p.mouse.move(cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180));
      await p.mouse.up();
      exigir(Math.abs(parseFloat(await disco.evaluate((el) => el.style.rotate || "0"))) >= 80, `${v}: el disco gira con el dedo`);
    }
    // Las brasas.
    if (await p.locator("canvas[data-chispas]").count()) {
      const pinta = await p.locator("canvas[data-chispas]").evaluate((cv) => { const d = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++; return n; });
      exigir(pinta > 50, `${v}: las brasas se dibujan (${pinta} puntos)`);
    }
    // El tablero de letras termina en el nombre, sin letras al azar encima.
    if (await p.locator("[data-voltea]").count()) {
      const t = await p.locator("[data-voltea]").first().evaluate((el) => ({ texto: el.textContent, sigue: el.hasAttribute("data-volteando") }));
      exigir(!t.sigue && t.texto.length > 3, `${v}: el nombre queda escrito («${t.texto}»)`);
    }
    await p.evaluate(() => scrollTo(0, 0));
    await p.screenshot({ path: join(capturas, `${v}-celular.png`) });
    await p.close();
  }
  // Con «menos movimiento»: nada se mueve solo y todo se lee, también con «?horario=0» (sin horario no inventa nada).
  const quieto = await nav.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  for (const v of ["brasa", "refugio", "toga", "nitido", "noche"]) {
    const p = await quieto.newPage();
    await p.goto(url(v, "&horario=0"));
    await p.waitForTimeout(1200);
    const r = await p.evaluate(() => {
      const h = document.querySelector("[data-sec=portada] h1");
      const cs = h && getComputedStyle(h);
      const toque = document.querySelector("[data-toque]");
      return { visible: !!h && cs.opacity === "1" && cs.color !== "rgba(0, 0, 0, 0)", tx: toque ? getComputedStyle(toque).getPropertyValue("--tx").trim() : ".5", vivo: !!document.querySelector("[data-sec=portada] [data-vivo]") };
    });
    exigir(r.visible && (r.tx === ".5" || r.tx === "0.5") && !r.vivo, `${v}: con menos movimiento queda quieta y legible, y sin horario no dice si está abierto`);
    await p.close();
  }
} catch (e) {
  fallas.push(`la prueba se cayó: ${e.message}`);
  console.log(`✗ la prueba se cayó: ${e.message}`);
} finally {
  await nav.close();
}
if (fallas.length) { console.log(`\n${fallas.length} fallas:`); fallas.forEach((f) => console.log(`- ${f}`)); process.exit(1); }
console.log("\nTodo bien.");
