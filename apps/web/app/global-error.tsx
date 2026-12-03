"use client";

// Último recurso (sistema/169): si falla hasta el marco de la página, se muestra esto sin depender de nada más.
import { useEffect } from "react";
import { reportarError } from "@/lib/reportar-error";

export default function ErrorGeneral({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { reportarError("general", error); }, [error]);
  return (
    <html lang="es">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", color: "#111", background: "#fff" }}>
        <main style={{ maxWidth: 560, margin: "0 auto", padding: "18vh 24px", display: "grid", gap: 20 }}>
          <h1 style={{ fontSize: 32, fontWeight: 400, lineHeight: 1.2, margin: 0 }}>esto no cargó bien.</h1>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: "#555", margin: 0 }}>Fue un problema nuestro, no tuyo. Ya quedó anotado. Prueba otra vez en un momento.</p>
          <button type="button" onClick={reset} style={{ justifySelf: "start", minHeight: 48, padding: "0 20px", border: 0, background: "#111", color: "#fff", fontSize: 15, cursor: "pointer" }}>Intentar otra vez</button>
        </main>
      </body>
    </html>
  );
}
