// El proyecto de contenido como ciclo (sistema/258): frecuencia, plan del mes y días de banco.
// Uso: bash scripts/pruebas/una.sh e2e-ciclo [carpeta-capturas]   (la semilla es scripts/pruebas/ciclo.ts)
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-ciclo";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };
const espera = (loc, ms = 20000) => loc.waitFor({ timeout: ms }).then(() => true, () => false);
const sinDesborde = (p) => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1360, height: 900 } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fallas.push(`error en la página: ${e.message}`));
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);

  // 1 · En Proyectos, el contenido sale como un proyecto con su banco.
  await p.goto(`${B}/estudio/proyectos?tipo=contenido`);
  const fila = p.locator("[data-trabajo='c-casa-lirio']");
  exigir(await espera(fila), "Casa Lirio sale en Proyectos → Contenido");
  const textoFila = await fila.innerText();
  exigir(/Banco para \d+ días/.test(textoFila) && /3 veces por semana/.test(textoFila), `la fila dice el banco y la frecuencia («${textoFila.replace(/\s+/g, " ").slice(0, 110)}»)`);
  exigir(/Revisar \d+ piezas? de/.test(textoFila), "la fila dice qué toca");
  await p.screenshot({ path: `${capturas}/1-proyectos-contenido.png` });

  // 2 · El proyecto: banco, tira de días, frecuencia y los dos meses.
  await fila.click();
  await p.waitForURL(/contenido\/cuenta\/casa-lirio/);
  const pag = p.locator("[data-proyecto-contenido='casa-lirio']");
  exigir(await espera(pag) && await pag.getAttribute("data-nivel") === "bien", "el proyecto abre y su banco está bien");
  const dias = Number(await p.locator("[data-dias-banco]").innerText());
  exigir(dias >= 7 && dias <= 14, `el banco dice ${dias} días (listo hasta diez días adelante)`);
  exigir(await p.locator("[data-tira-banco] li").count() === 21, "la tira muestra tres semanas");
  const listas = await p.locator("[data-tira-banco] li[data-estado=aprobada]").count();
  const porRevisar = await p.locator("[data-tira-banco] li[data-estado=propuesta], [data-tira-banco] li[data-estado=cambio]").count();
  exigir(listas >= 3 && porRevisar >= 1, `la tira distingue lo listo (${listas}) de lo que falta (${porRevisar})`);
  exigir(await p.locator("[data-plan-mes]").count() === 2 && await p.locator("[data-plan-mes][data-armado=si]").count() === 2, "se ven este mes y el que viene, armados");
  exigir(/Revisar \d+ piezas? de/.test(await p.locator("[data-sigue=revisar]").innerText()), "un solo botón dice qué toca");
  exigir(await sinDesborde(p), "en computadora nada se sale de la pantalla");
  await p.screenshot({ path: `${capturas}/2-proyecto.png`, fullPage: true });

  // 3 · Cambiar la frecuencia: se ve antes de guardar, se guarda y queda.
  const fr = p.locator("[data-frecuencia]");
  exigir(await fr.locator("[data-veces='3']").getAttribute("aria-checked") === "true" && await fr.locator("[data-guardar-frecuencia]").count() === 0, "empieza en 3 por semana, sin nada que guardar");
  await fr.locator("[data-veces='5']").click();
  exigir(/5 veces por semana/.test(await fr.locator("[data-frecuencia-texto]").innerText()) && /2[0-3] piezas en/.test(await fr.innerText()), "al elegir 5 dice cuántas piezas pide el mes");
  await fr.locator("[data-guardar-frecuencia]").click();
  exigir(await espera(fr.locator("[role=status]:has-text('Guardado')")), "avisa que guardó");
  await p.reload();
  exigir(await p.locator("[data-frecuencia] [data-veces='5']").getAttribute("aria-checked") === "true", "al volver sigue en 5 por semana");
  exigir(/con la frecuencia de hoy serían 2[0-3]/.test(await p.locator("[data-plan-mes]").nth(1).innerText()), "el mes ya armado dice cuántas serían con la frecuencia nueva");
  await p.screenshot({ path: `${capturas}/3-frecuencia.png`, fullPage: true });

  // 4 · Del proyecto al mes y de vuelta.
  await p.locator("[data-sigue=revisar]").click();
  await p.waitForURL(/contenido\/c-casa-lirio-\d{4}-\d{2}$/);
  exigir(await espera(p.locator("[data-volver-cuenta]")), "el mes tiene cómo volver al proyecto");
  await p.locator("[data-volver-cuenta]").click();
  await p.waitForURL(/contenido\/cuenta\/casa-lirio/);
  exigir(true, "y vuelve");

  // 5 · En «Calendarios de contenido» también sale la lista de proyectos.
  await p.goto(`${B}/estudio/contenido`);
  exigir(await espera(p.locator("[data-cuentas-contenido] [data-cuenta='casa-lirio']")), "Calendarios de contenido lista el proyecto con su banco");
  await p.screenshot({ path: `${capturas}/4-calendarios.png` });

  // 5b · El Inicio según quién entra (sistema/259): Jay ve primero las webs y después el contenido.
  await p.goto(`${B}/estudio`);
  exigir(await espera(p.locator("[data-contenido-inicio] [data-cuenta-inicio='casa-lirio']")), "el Inicio de Jay muestra el contenido de Casa Lirio con su banco");
  const ordenJay = await p.locator("[data-bloque-inicio]").evaluateAll((els) => els.map((e) => e.getAttribute("data-bloque-inicio")).join(","));
  exigir(ordenJay === "webs,contenido", `a Jay le salen primero las webs (${ordenJay})`);
  exigir(/\d+ días/.test(await p.locator("[data-cuenta-inicio='casa-lirio']").innerText()) && await p.locator("[data-cuenta-inicio='casa-lirio'] [data-sigue-inicio]").count() === 1, "la fila dice los días de banco y lo que toca");
  const antesDe = await p.evaluate(() => { const a = document.querySelector("[data-tu-semana]"), b = document.querySelector("[data-bloque-inicio]"); return !!a && !!b && !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING); });
  exigir(antesDe, "«Tu día» sigue fijo arriba de los dos productos");
  exigir(await sinDesborde(p), "el Inicio no se sale de la pantalla");
  await p.screenshot({ path: `${capturas}/7-inicio-jay.png` });

  // 6 · Un cliente que no existe no rompe nada.
  await p.goto(`${B}/estudio/contenido/cuenta/no-existe`);
  await p.waitForLoadState("networkidle");
  exigir(await p.locator("[data-proyecto-contenido]").count() === 0 && await p.locator("[data-menu-principal]").count() > 0, "un proyecto que no existe no abre nada y el estudio sigue en pie");

  // 7 · En el celular.
  const cel = await nav.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const m = await cel.newPage();
  m.on("pageerror", (e) => fallas.push(`error en la página (celular): ${e.message}`));
  await m.goto(`${B}/entrar`); await m.check('input[name="quien"][value="luna"]', { force: true }); await m.fill('input[name="clave"]', "prueba-clave-luna"); await m.click("text=Entrar al estudio"); await m.waitForURL(/estudio$/);
  await espera(m.locator("[data-bloque-inicio]").first());
  const ordenLuna = await m.locator("[data-bloque-inicio]").evaluateAll((els) => els.map((e) => e.getAttribute("data-bloque-inicio")).join(","));
  exigir(ordenLuna === "contenido,webs", `a Luna le sale primero el contenido (${ordenLuna})`);
  exigir(await espera(m.locator("[data-cuenta-inicio='casa-lirio']")) && await sinDesborde(m), "en el celular de Luna el contenido se ve en el Inicio y nada se sale");
  await m.screenshot({ path: `${capturas}/8-inicio-luna-celular.png`, fullPage: true });
  await m.goto(`${B}/estudio/contenido/cuenta/casa-lirio`);
  exigir(await espera(m.locator("[data-dias-banco]")) && await sinDesborde(m), "en el celular se ve y nada se sale de la pantalla");
  const chicos = await m.locator("[data-proyecto-contenido] a, [data-proyecto-contenido] button").evaluateAll((els) => els.filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height < 40; }).length);
  exigir(chicos === 0, `en el celular todos los botones se alcanzan con el dedo (${chicos} chicos)`);
  await m.screenshot({ path: `${capturas}/5-celular.png`, fullPage: true });
  await m.goto(`${B}/estudio/proyectos?tipo=contenido`);
  await m.screenshot({ path: `${capturas}/6-celular-proyectos.png` });
} finally {
  await nav.close();
}
if (fallas.length) { console.error(`\n${fallas.length} falla(s):\n- ${fallas.join("\n- ")}`); process.exit(1); }
console.log("\nTodo bien.");
