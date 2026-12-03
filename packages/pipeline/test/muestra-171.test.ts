// Sistema/171: color del logo, color típico del oficio y reseñas reales de Google en la muestra.
import "./preparar.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { deflateSync } from "node:zlib";
import { COLOR_OFICIO, NEUTRAS, autorCorto, candidatosLogo, colorDe, colorDeArchivoLogo, colorDeSvg, contenidoMuestra, contraste, direccionPublica, elegirOpiniones, esColorDeMarca, faltanOpiniones, fraseCorta, paletaMuestra, pixelesPng, type Prospecto } from "../src/index.ts";

/** Un PNG de verdad (RGBA, filtro «sub» en una fila) para probar el lector sin librerías. */
function png(ancho: number, alto: number, color: [number, number, number]) {
  const filas: number[] = [];
  for (let y = 0; y < alto; y++) {
    const f = y % 2; // filas alternadas sin filtro y con filtro «sub»
    filas.push(f);
    for (let x = 0; x < ancho; x++) {
      const borde = x < 2; // un borde blanco
      const px = borde ? [255, 255, 255, 255] : [...color, 255];
      if (f === 1 && x > 0) {
        const prev = x - 1 < 2 ? [255, 255, 255, 255] : [...color, 255];
        filas.push(...px.map((v, i) => (v - prev[i]! + 256) & 255));
      } else filas.push(...px);
    }
  }
  const chunk = (t: string, d: Buffer) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4, "latin1"); d.copy(b, 8); return b; };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(ancho, 0); ihdr.writeUInt32BE(alto, 4); ihdr[8] = 8; ihdr[9] = 6;
  return new Uint8Array(Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(Buffer.from(filas))), chunk("IEND", Buffer.alloc(0))]));
}

test("el color del logo: PNG leído sin librerías y SVG leído como texto", () => {
  const px = pixelesPng(png(40, 40, [27, 47, 107]))!;
  assert.ok(px.length > 0);
  assert.match(colorDeArchivoLogo(png(40, 40, [27, 47, 107]), "image/png")!, /^#[0-9A-F]{6}$/);
  const c = colorDeArchivoLogo(png(40, 40, [27, 47, 107]))!;
  assert.ok(Math.abs(parseInt(c.slice(5, 7), 16) - 107) <= 24, c);
  assert.equal(colorDeSvg('<svg><path fill="#C62F2F"/><path fill="#c62f2f"/><path fill="#ffffff"/></svg>'), "#C62F2F");
  assert.equal(colorDeSvg('<svg><path fill="#000"/><path fill="#fff"/></svg>'), undefined, "un logo en blanco y negro no da color");
  assert.equal(pixelesPng(new Uint8Array([1, 2, 3])), undefined);
});

test("dónde buscar el logo: la imagen que dice logo, el ícono de iPhone, el favicon; nunca la red interna", () => {
  const html = `<link rel="icon" href="/favicon.png"><link rel="apple-touch-icon" href="/apple.png"><img class="site-logo" src="/img/logo.svg"><img src="/foto.jpg">`;
  assert.deepEqual(candidatosLogo(html, "https://barberia.ec/"), ["https://barberia.ec/img/logo.svg", "https://barberia.ec/apple.png", "https://barberia.ec/favicon.png"]);
  const antes = process.env.ANONYMO_PERMITIR_LOCAL;
  delete process.env.ANONYMO_PERMITIR_LOCAL;
  assert.ok(!direccionPublica("http://169.254.169.254/logo.png") && !direccionPublica("http://localhost/x.png") && !direccionPublica("http://192.168.1.1/x.png"));
  assert.ok(direccionPublica("https://barberia.ec/logo.png"));
  if (antes !== undefined) process.env.ANONYMO_PERMITIR_LOCAL = antes;
});

const base = (x: Partial<Prospecto> = {}): Prospecto => ({ id: "ChIJbarberia0001", nombre: "Barbería Don Bigote", direccion: "Cuenca", ciudad: "Cuenca", rubro: "barbería", estado: "contactado", agregado: "", actualizado: "", ...x }) as Prospecto;

test("sin color propio: nunca una barbería rosa; la plantilla de su oficio va con sus colores y las otras con el del oficio", () => {
  const alterna = contenidoMuestra(base({ plantilla: "noche" }));
  assert.equal(alterna.color, COLOR_OFICIO.barberia);
  assert.notEqual(alterna.paleta.acento, NEUTRAS.noche.acento, "la de noche ya no va con su fucsia");
  const propia = contenidoMuestra(base({ plantilla: "navaja" }));
  assert.equal(propia.color, undefined);
  assert.deepEqual(propia.paleta, NEUTRAS.navaja);
  for (const [oficio, color] of Object.entries(COLOR_OFICIO)) {
    assert.ok(esColorDeMarca(color), oficio);
    for (const pl of Object.keys(NEUTRAS) as (keyof typeof NEUTRAS)[]) {
      const k = paletaMuestra(pl, "otro", color);
      assert.ok(contraste(k.fondo, k.tinta) >= 4.5 && contraste(k.acento, k.sobreAcento) >= 4.5, `${oficio} en ${pl}`);
    }
  }
});

test("el color del logo gana al del CSS de su web", () => {
  const p = base({ revision: { estado: "ok", https: true, celular: true, titulo: "", ms: 1, color: "#FF4FA3", colorLogo: "#1B2F6B" } });
  assert.deepEqual(colorDe(p, "belleza"), { color: "#1B2F6B", origen: "logo" });
});

test("las frases de Google: solo buenas, cortas, con su autor y sin repetir", () => {
  assert.equal(autorCorto("María Fernanda López"), "María Fernanda L.");
  assert.equal(autorCorto("Pedro"), "Pedro");
  assert.equal(fraseCorta("Bien"), undefined);
  assert.ok(fraseCorta("x ".repeat(120))!.length <= 141);
  const o = elegirOpiniones([
    { rating: 5, text: { text: "Excelente corte y muy buena atención, volveré seguro.", languageCode: "es" }, authorAttribution: { displayName: "Juan Pérez" } },
    { rating: 2, text: { text: "Me hicieron esperar una hora y nadie avisó nada.", languageCode: "es" }, authorAttribution: { displayName: "Ana Ruiz" } },
    { rating: 5, text: { text: "El mejor fade de Cuenca, los recomiendo mucho.", languageCode: "es" }, authorAttribution: { displayName: "Juan Pérez" } },
    { rating: 4, text: { text: "Buen ambiente, puntuales y precios justos.", languageCode: "es" }, authorAttribution: { displayName: "Luis Mora" } },
  ]);
  assert.deepEqual(o.map((x) => x.autor), ["Juan P.", "Luis M."]);
  assert.ok(faltanOpiniones(undefined));
  assert.ok(!faltanOpiniones({ cuando: new Date().toISOString(), frases: [] }), "si vinieron vacías, no se vuelve a pagar enseguida");
  const c = contenidoMuestra(base({ estrellas: 4.8, resenas: 120, opiniones: { cuando: "", frases: o } }));
  assert.equal(c.opiniones?.length, 2);
});
