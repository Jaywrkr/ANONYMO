// Las secciones de las plantillas que siempre se ven (sistema/191). Archivo aparte: lo usan el servidor y el editor en el navegador.
/** La portada y el cierre (con el pie) siempre se ven: todo lo demás se puede esconder, desde el estudio o el cliente (sistema/191). */
export const SECCIONES_FIJAS = ["portada", "cierre"] as const;
export const seccionFija = (id: string) => (SECCIONES_FIJAS as readonly string[]).includes(id.replace(/-\d+$/, ""));
