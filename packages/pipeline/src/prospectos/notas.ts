// Las partes propias de una web (sistema/250): bloques que el negocio crea él mismo, con su título, su texto y, si quiere,
// una foto, un botón y una fecha hasta la que se muestra (una promoción, una novedad, un aviso largo). Se ordenan y se
// esconden como cualquier otra parte. Archivo puro: lo usan el servidor y el editor en el navegador.

export interface Nota {
  /** Solo letras: así nunca se confunde con las partes numeradas de un diseño (rubro-0, rubro-1…). */
  id: string;
  titulo: string;
  texto: string;
  /** Una foto suya, ya subida (/w/<web>/img/…). */
  foto?: string;
  /** Un botón: a su WhatsApp con un mensaje ya escrito, o a una dirección de internet. */
  boton?: { texto: string; tipo: "whatsapp" | "enlace"; valor?: string };
  /** Se muestra hasta este día inclusive («2027-1-31»). Después deja de salir sola. */
  hasta?: string;
}
export const TOPE_NOTAS = 6;
const LETRAS = "abcdefghijkmnpqrstuvwxyz";
export const idNota = () => Array.from({ length: 6 }, () => LETRAS[Math.floor(Math.random() * LETRAS.length)]).join("");
export const seccionDeNota = (n: Pick<Nota, "id">) => `nota-${n.id}`;
export const esSeccionNota = (sid: string) => /^nota-[a-z]{4,10}$/.test(sid);
export const notaNueva = (): Nota => ({ id: idNota(), titulo: "Novedad", texto: "" });

const fechaNum = (clave: string) => { const [a, m, d] = clave.split("-").map(Number); return a! * 10000 + m! * 100 + d!; };
/** ¿Sigue vigente? Una parte con fecha deja de salir al día siguiente (hora de Ecuador). */
export function notaVigente(n: Pick<Nota, "hasta">, ahora = new Date()): boolean {
  if (!n.hasta) return true;
  const h = new Date(ahora.toLocaleString("en-US", { timeZone: "America/Guayaquil" }));
  return fechaNum(n.hasta) >= h.getFullYear() * 10000 + (h.getMonth() + 1) * 100 + h.getDate();
}

/** Revisa y limpia las partes propias que llegan del editor. `suya`: dice si una foto es de esta web. */
export function limpiarNotas(x: unknown, suya: (foto: string) => boolean): Nota[] {
  if (!Array.isArray(x)) throw new Error("Las partes propias no llegaron bien.");
  if (x.length > TOPE_NOTAS) throw new Error(`Hasta ${TOPE_NOTAS} partes propias.`);
  const vistos = new Set<string>();
  return x.map((r, i) => {
    const n = (r ?? {}) as Record<string, unknown>;
    const id = String(n.id ?? "");
    if (!/^[a-z]{4,10}$/.test(id) || vistos.has(id)) throw new Error("Una parte propia no llegó bien. Vuelve a cargar la página.");
    vistos.add(id);
    const titulo = String(n.titulo ?? "").replace(/\s+/g, " ").trim().slice(0, 70);
    const texto = String(n.texto ?? "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, 900);
    if (!titulo) throw new Error(`La parte ${i + 1} necesita un título.`);
    const out: Nota = { id, titulo, texto };
    if (n.foto) { if (typeof n.foto !== "string" || !suya(n.foto)) throw new Error(`La foto de «${titulo}» no se subió bien. Súbela otra vez.`); out.foto = n.foto; }
    if (!texto && !out.foto) throw new Error(`«${titulo}» está vacía: ponle un texto o una foto.`);
    const b = n.boton as Record<string, unknown> | undefined;
    if (b && String(b.texto ?? "").trim()) {
      const tipo = b.tipo === "enlace" ? "enlace" : "whatsapp";
      const valor = String(b.valor ?? "").trim().slice(0, 300);
      if (tipo === "enlace" && !/^https:\/\/[^\s<>"']+\.[^\s<>"']+$/.test(valor)) throw new Error(`El botón de «${titulo}» necesita una dirección que empiece con https://`);
      out.boton = { texto: String(b.texto).replace(/\s+/g, " ").trim().slice(0, 32), tipo, ...(valor ? { valor } : {}) };
    }
    if (n.hasta) {
      if (typeof n.hasta !== "string" || !/^20\d\d-(0?[1-9]|1[0-2])-(0?[1-9]|[12]\d|3[01])$/.test(n.hasta)) throw new Error(`«${titulo}»: la fecha hasta la que se muestra no es válida.`);
      out.hasta = n.hasta.split("-").map(Number).join("-");
    }
    return out;
  });
}
