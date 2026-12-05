import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
import { cuadrosDe, urlEjemplo } from "../../packages/pipeline/src/jurado-plantillas.ts";
const nav = await chromium.launch({ executablePath: process.env.CHROMIUM });
for (const pl of process.argv.slice(2)) {
  const c = [...await cuadrosDe(nav, urlEjemplo("http://127.0.0.1:3100", pl as never), 1440, 6), ...await cuadrosDe(nav, urlEjemplo("http://127.0.0.1:3100", pl as never), 390, 4)];
  c.forEach((x, i) => writeFileSync(`/tmp/j-${pl}-${i}.jpg`, x.bytes));
}
await nav.close();
