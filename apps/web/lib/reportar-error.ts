// Avisar de un error de pantalla (sistema/169): lo manda en segundo plano a /api/error para que quede en la página de
// estado y la vigilancia lo avise. Nunca falla ni bloquea: si no se puede mandar, no pasa nada.
export function reportarError(donde: string, error: Error & { digest?: string }) {
  try {
    const que = `${error.digest ? `[${error.digest}] ` : ""}${error.message || "Error sin mensaje"}`.slice(0, 300);
    const cuerpo = JSON.stringify({ donde: `${donde} ${location.pathname}`.slice(0, 120), que });
    if (!navigator.sendBeacon?.("/api/error", new Blob([cuerpo], { type: "application/json" })))
      void fetch("/api/error", { method: "POST", headers: { "content-type": "application/json" }, body: cuerpo, keepalive: true }).catch(() => {});
  } catch { /* nada */ }
}
