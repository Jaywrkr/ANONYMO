"use client";
// El botón con que el cliente acepta su propuesta (sistema/234). Un toque, sin formularios: avisa al estudio y le dice
// cómo se sigue. En la vista previa del estudio no hace nada.
import { useState } from "react";

export function AceptarPropuesta({ token, previa, yaAceptada, anticipo }: { token: string; previa: boolean; yaAceptada: boolean; anticipo: string }) {
  const [estado, setEstado] = useState<"" | "enviando" | "lista" | "error">(yaAceptada ? "lista" : "");
  async function aceptar() {
    if (previa || estado === "enviando") return;
    setEstado("enviando");
    try {
      const r = await fetch(`/v/${token}/aceptar`, { method: "POST" });
      setEstado(r.status === 200 ? "lista" : "error");
    } catch { setEstado("error"); }
  }
  if (estado === "lista") return <p data-propuesta-aceptada className="mt-6 bg-white/10 p-5 text-[17px] leading-snug">Aceptada. Te escribimos hoy para coordinar el primer paso. Para empezar se transfiere <b>{anticipo}</b>; el resto, al entregar.</p>;
  return (<>
    <button type="button" onClick={aceptar} disabled={estado === "enviando"} data-aceptar-propuesta className="boton" style={{ border: 0, cursor: "pointer" }}>{estado === "enviando" ? "Enviando…" : "Acepto la propuesta"}</button>
    {previa && <p className="precio">Vista previa del estudio: aquí el botón no hace nada.</p>}
    {estado === "error" && <p role="alert" className="precio">No se pudo enviar. Vuelve a intentarlo o escríbenos.</p>}
  </>);
}
