"use client";

// El enlace «Empieza tu web» en el estudio (sistema/248): encenderlo, copiarlo y cambiarlo.
import { useState } from "react";

const boton = "inline-flex min-h-11 items-center justify-center px-4 text-[14px] shadow-[inset_0_0_0_1px_var(--color-borde)] bg-white disabled:opacity-50";

export function EnlaceEmpezar({ inicial }: { inicial?: { activo: boolean; enlace: string } }) {
  const [e, setE] = useState(inicial);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState("");
  async function pedir(cuerpo: Record<string, boolean>, listo: string) {
    if (ocupado) return;
    setOcupado(true); setAviso("");
    try {
      const r = await fetch("/estudio/clientes/empezar", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(cuerpo) });
      const j = (await r.json().catch(() => ({}))) as { activo?: boolean; enlace?: string; error?: string };
      if (!r.ok || !j.enlace) throw new Error(j.error ?? "No se pudo. Vuelve a intentarlo.");
      setE({ activo: !!j.activo, enlace: j.enlace }); setAviso(listo);
    } catch (x) { setAviso((x as Error).message); }
    finally { setOcupado(false); }
  }
  return (
    <div data-enlace-empezar>
      <div className="flex flex-wrap items-center gap-3">
        <span data-estado-enlace className={`inline-flex min-h-8 items-center gap-2 rounded-full px-3 text-[13px] font-medium ${e?.activo ? "bg-[#e3f3ea] text-[#17714a]" : "bg-[#f1ede6] text-medio"}`}><span aria-hidden className={`h-2 w-2 rounded-full ${e?.activo ? "bg-[#2fb47c]" : "bg-[#b8b1a6]"}`} />{e?.activo ? "Encendido" : "Apagado"}</span>
        <button type="button" data-encender-enlace disabled={ocupado} onClick={() => void pedir({ activo: !e?.activo }, e?.activo ? "Apagado: quien abra el enlace ya no puede empezar." : "Encendido: quien tenga el enlace puede empezar su web.")} className={e?.activo ? boton : `${boton} !bg-tinta font-medium text-white shadow-none`}>{e?.activo ? "Apagarlo" : "Encenderlo"}</button>
        {e?.activo && <button type="button" data-copiar-enlace className={boton} onClick={() => void navigator.clipboard.writeText(e.enlace).then(() => setAviso("Enlace copiado."))}>Copiar el enlace</button>}
        {e && <button type="button" data-cambiar-enlace disabled={ocupado} onClick={() => void pedir({ nuevo: true }, "Enlace cambiado: el anterior ya no sirve.")} className={`${boton} text-medio`}>Cambiarlo por uno nuevo</button>}
      </div>
      {e?.activo && <p data-el-enlace className="mt-3 break-all bg-[#f6f3ee] p-3 text-[13px] tabular-nums">{e.enlace}</p>}
      {aviso && <p role="status" className="mt-2 text-[13.5px] text-medio">{aviso}</p>}
    </div>
  );
}
