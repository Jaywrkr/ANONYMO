// Pago por transferencia (sistema/159): el cliente sube la foto o el PDF de su comprobante y el equipo lo aprueba.
// El comprobante se guarda aparte («_comprobantes/<dueño>/<cuándo>.<ext>»): nunca dentro de la lista de prospectos.
import { createHash } from "node:crypto";
import { leerMiWeb, guardarEstadoMiWeb, type EstadoMiWeb } from "./miweb.ts";

/** Huella del archivo (sistema/169): si suben el mismo comprobante dos veces, no se avisa dos veces. */
export const huellaComprobante = (datos: Uint8Array) => createHash("sha256").update(datos).digest("hex").slice(0, 16);

export const COMPROBANTE_BYTES_MAX = 8_000_000;
const TIPOS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic", "image/heif": "heic", "application/pdf": "pdf" };
export const MIME_COMPROBANTE: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", heic: "image/heic", pdf: "application/pdf" };

export interface Comprobante { cuando: string; archivo: string }

/** La extensión del comprobante según su tipo, o undefined si no se acepta. */
export const extensionComprobante = (mime: string) => TIPOS[mime.split(";")[0]!.trim().toLowerCase()];

/** «_comprobantes/barberia-sol/2026-12-02t15-33-00-000z.jpg». */
export function rutaComprobante(dueno: string, ext: string, ahora = new Date()) {
  const d = dueno.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/^-+/, "").slice(0, 80).padEnd(3, "x");
  return `_comprobantes/${d}/${ahora.toISOString().toLowerCase().replace(/[:.]/g, "-")}.${ext}`;
}
export const rutaComprobanteValida = (r: string) => /^_comprobantes\/[a-z0-9][a-z0-9-]{2,80}\/[0-9t-]+z\.(jpg|png|webp|heic|pdf)$/.test(r);

/** Valida tamaño y tipo. Devuelve la extensión o lanza un error que entiende el cliente. */
export function validarComprobante(datos: Uint8Array, mime: string) {
  const ext = extensionComprobante(mime);
  if (!ext) throw new Error("Sube una foto (JPG, PNG) o un PDF del comprobante.");
  if (!datos.length) throw new Error("El archivo está vacío.");
  if (datos.length > COMPROBANTE_BYTES_MAX) throw new Error("El archivo pesa más de 8 MB. Sube una captura de pantalla.");
  return ext;
}

/** Los datos para transferir, tal como los pone Jay en Vercel (PAGO_TRANSFERENCIA; «\n» separa líneas). */
export function datosTransferencia(): string | undefined {
  return process.env.PAGO_TRANSFERENCIA?.replace(/\\n/g, "\n").trim() || undefined;
}

/** El cliente subió el comprobante de su mensualidad: queda esperando que el equipo lo apruebe. */
export function anotarComprobanteMiWeb(id: string, archivo: string, meses: string[], huella?: string, que = "Subió el comprobante de su mensualidad"): EstadoMiWeb {
  const e = leerMiWeb(id);
  if (!e) throw new Error("Esta web no existe.");
  e.comprobante = { cuando: new Date().toISOString(), archivo, meses, ...(huella ? { huella } : {}) };
  e.historia.push({ cuando: e.comprobante.cuando, quien: "cliente", que });
  guardarEstadoMiWeb(id, e);
  return e;
}

/** «No llegó»: el comprobante se quita y la mensualidad sigue pendiente. */
export function quitarComprobanteMiWeb(id: string, quien: "jay" | "luna"): EstadoMiWeb {
  const e = leerMiWeb(id);
  if (!e) throw new Error("Esta web no existe.");
  if (e.comprobante) {
    delete e.comprobante;
    e.historia.push({ cuando: new Date().toISOString(), quien, que: "El comprobante de su mensualidad no coincidió con lo recibido" });
    guardarEstadoMiWeb(id, e);
  }
  return e;
}
