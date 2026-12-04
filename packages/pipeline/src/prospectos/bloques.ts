// Bloques editables (sistema/194): toda sección hecha de listas —precios, horario de clases, estilos, los temas de Refugio,
// las ocasiones de Mantel— guarda aquí lo que el cliente escribió. Sin bloque guardado, la web usa el del rubro (de ejemplo).
// Una sola forma para todas: un título, una bajada opcional y filas de textos. Lo que cada sección pide en cada fila
// (nombre, precio, horario…) lo dice su esquema en la web; aquí solo se cuida que sean textos cortos y pocos.

export interface Bloque {
  titulo: string;
  intro?: string;
  /** «Precios de ejemplo»: solo en los de ejemplo; al guardar los suyos se quita. */
  nota?: string;
  /** Cabeceras de una tabla (horario de clases: Lun, Mar…). */
  columnas?: string[];
  /** Cada fila, sus textos en orden. */
  filas: string[][];
  /** La fila que va destacada (el plan del medio). */
  destacado?: number;
}

export const LIMITES = { titulo: 60, intro: 200, nota: 40, filas: 12, campos: 8, campo: 160, columnas: 8, columna: 14, bloques: 30 };

const texto = (x: unknown, max: number, que: string) => {
  if (typeof x !== "string") throw new Error(`${que}: tiene que ser texto.`);
  const t = x.replace(/\s+/g, " ").trim();
  if (t.length > max) throw new Error(`${que}: máximo ${max} letras.`);
  return t;
};

/** Revisa y limpia un bloque que llega del editor. Lanza un error que se le puede mostrar al cliente. */
export function limpiarBloque(x: unknown, id: string): Bloque {
  if (!x || typeof x !== "object") throw new Error(`«${id}» no se entiende.`);
  const b = x as Record<string, unknown>;
  const titulo = texto(b.titulo, LIMITES.titulo, "El título");
  if (!titulo) throw new Error("Cada sección necesita un título.");
  if (!Array.isArray(b.filas) || b.filas.length > LIMITES.filas) throw new Error(`Hasta ${LIMITES.filas} filas por sección.`);
  const filas = b.filas.map((f, i) => {
    if (!Array.isArray(f) || f.length > LIMITES.campos) throw new Error(`La fila ${i + 1} no se entiende.`);
    return f.map((c) => texto(c, LIMITES.campo, `La fila ${i + 1}`));
  }).filter((f) => f.some(Boolean)); // una fila vacía no se guarda
  const out: Bloque = { titulo, filas };
  if (b.intro !== undefined) { const t = texto(b.intro, LIMITES.intro, "La bajada"); if (t) out.intro = t; }
  if (b.nota !== undefined) { const t = texto(b.nota, LIMITES.nota, "La nota"); if (t) out.nota = t; }
  if (b.columnas !== undefined) {
    if (!Array.isArray(b.columnas) || b.columnas.length > LIMITES.columnas) throw new Error(`Hasta ${LIMITES.columnas} columnas.`);
    out.columnas = b.columnas.map((c) => texto(c, LIMITES.columna, "Una columna"));
  }
  if (b.destacado !== undefined && b.destacado !== null) {
    const d = Number(b.destacado);
    if (Number.isInteger(d) && d >= 0 && d < filas.length) out.destacado = d;
  }
  return out;
}

/** Los ids de bloque: los de la sección del rubro (rubro-0, rubro-1…) y los de las secciones propias de cada plantilla. */
export const idBloqueValido = (id: string) => /^[a-z][a-z0-9-]{1,30}$/.test(id);

/** Revisa todos los bloques de una vez. null o un bloque en null = volver al de ejemplo. */
export function limpiarBloques(x: unknown): Record<string, Bloque | null> {
  if (!x || typeof x !== "object" || Array.isArray(x)) throw new Error("Las secciones no se entienden.");
  const e = Object.entries(x as Record<string, unknown>);
  if (e.length > LIMITES.bloques) throw new Error("Demasiadas secciones de una vez.");
  return Object.fromEntries(e.map(([id, b]) => {
    if (!idBloqueValido(id)) throw new Error("Esa sección no existe.");
    return [id, b === null ? null : limpiarBloque(b, id)];
  }));
}
