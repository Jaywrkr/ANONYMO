// Las palabras de cada rubro (sistema/252). Rocío nació para spa, Arcilla para yoga y Sonrisa para dentistas, pero les
// tocan a otros rubros: la muestra de un restaurante no dice «Reservar cita» ni pregunta por la piel, la de un
// fisioterapeuta no ofrece clases de yoga y la de un médico no lleva un diente.
// Uso: bash scripts/pruebas/una.sh e2e-palabras [carpeta-capturas]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices } from "playwright";

const B = "http://127.0.0.1:3100";
const capturas = process.argv[2] ?? "/tmp/anonymo-pruebas/capturas-palabras";
mkdirSync(capturas, { recursive: true });
const fallas = [];
const exigir = (ok, texto) => { console.log(`${ok ? "✓" : "✗"} ${texto}`); if (!ok) fallas.push(texto); };

const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 950 } });
  const p = await ctx.newPage();
  await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio/);
  const crear = (nombre, rubro, telefono) => p.evaluate(async ([nombre, rubro, telefono]) => {
    const j = (u, m, b) => fetch(u, { method: m, headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json());
    const c = await j("/estudio/clientes/prueba", "POST", { nombre, rubro, telefono });
    if (!c.id) return { error: JSON.stringify(c) };
    await j(`/estudio/clientes/${c.id}`, "PATCH", { aprobar: true });
    return { muestra: /\/m\/([a-z0-9-]+)/.exec(c.prospectos.find((x) => x.id === c.id)?.mensaje ?? "")?.[1] };
  }, [nombre, rubro, telefono]);

  const cel = await nav.newContext({ ...devices["iPhone 13"] });
  const w = await cel.newPage();
  w.on("pageerror", (e) => fallas.push(`error en la web: ${e.message}`));

  // [nombre, rubro, lo que debe decir, lo que no puede decir]
  const casos = [
    ["Mesa Larga Prueba", "restaurante", /Reservar mesa/i, /Reservar cita|piel hoy|Tu piel|Tratamientos/],
    ["Brasa Viva Prueba", "hamburguesas", /Hacer un pedido/i, /Reservar cita|piel hoy|Tu piel|Tratamientos/],
    ["Taller Norte Prueba", "taller mecánico", /Pedir presupuesto/i, /Reservar cita|piel hoy|Tu piel|Tratamientos/],
    ["Barbería Filo Prueba", "barbería", /Reservar turno/i, /Reservar cita|piel hoy|Tu piel|Tratamientos/],
    ["Nido Feliz Prueba", "guardería", /Agendar una visita/i, /Reservar cita|piel hoy|Tu piel|Tratamientos/],
    ["Fuerza Uno Prueba", "gimnasio", /Probar una clase/i, /Reservar cita|piel hoy|Tu piel|Tratamientos/],
    ["Salón Aura Prueba", "salón de belleza", /Reservar turno/i, /piel hoy|Reservar cita/i],
    ["Spa Calma Prueba", "spa facial", /Reservar cita[\s\S]*piel hoy/i, /Reservar mesa/i],
    ["Fisio Centro Prueba", "fisioterapia", /Agendar cita/i, /clase de prueba|Encuentra tu clase|Yoga flow/i],
    ["Estudio Aire Prueba", "estudio de pilates y yoga", /Reservar clase de prueba[\s\S]*Encuentra tu clase/i, /Agendar cita/i],
  ];
  let n = 0;
  for (const [nombre, rubro, si, no] of casos) {
    const m = await crear(nombre, rubro, `099 555 07${String(10 + n).padStart(2, "0")}`);
    if (!m.muestra) { exigir(false, `${rubro}: tiene muestra (${m.error})`); n++; continue; }
    await w.goto(`${B}/m/${m.muestra}`);
    await w.waitForSelector("h1", { timeout: 30000 });
    const texto = await w.locator("body").innerText();
    exigir(si.test(texto) && !no.test(texto), `${rubro}: habla con sus palabras${si.test(texto) ? "" : " (falta lo suyo)"}${no.test(texto) ? ` (sobra: ${no.exec(texto)?.[0]})` : ""}`);
    exigir(await w.evaluate(() => document.documentElement.scrollWidth) <= 392, `${rubro}: cabe en el celular`);
    if (["restaurante", "taller mecánico", "fisioterapia"].includes(rubro)) { await w.waitForTimeout(5000); await w.screenshot({ path: join(capturas, `${++n}-${rubro.split(" ")[0]}.png`) }); } else n++;
  }

  // El diente de Sonrisa: en el dentista sí, en el médico no.
  for (const [nombre, rubro, debe] of [["Dental Sol Prueba", "odontólogo", true], ["Dr. Vega Prueba", "médico especialista", false], ["Peques Prueba", "pediatra", false]]) {
    const m = await crear(nombre, rubro, `099 555 07${String(30 + n++).padStart(2, "0")}`);
    await w.goto(`${B}/m/${m.muestra}`);
    await w.waitForSelector("h1", { timeout: 30000 });
    exigir((await w.locator(".so-diente").count() > 0) === debe, `${rubro}: ${debe ? "lleva" : "no lleva"} el diente`);
    if (!debe && rubro.startsWith("médico")) { await w.locator("text=Te explicamos").first().scrollIntoViewIfNeeded(); await w.waitForTimeout(1500); await w.screenshot({ path: join(capturas, "9-medico-sin-diente.png") }); }
  }
} finally { await nav.close(); }
console.log(fallas.length ? `\nFallas:\n- ${fallas.join("\n- ")}` : "\nTodo bien.");
process.exit(fallas.length ? 1 : 0);
