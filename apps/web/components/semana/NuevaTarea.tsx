"use client";
// Anotar una tarea en una línea (sistema/235): qué, de quién y para cuándo. Se envía con Enter y el campo queda listo
// para la siguiente.
import { useFormStatus } from "react-dom";

function Boton() { const { pending } = useFormStatus(); return <button name="accion" value="nueva" disabled={pending} data-anotar-tarea className="order-2 inline-flex min-h-11 shrink-0 sm:order-4 items-center bg-tinta px-4 text-[13.5px] font-medium text-white disabled:opacity-50">{pending ? "Anotando…" : "Anotar"}</button>; }

export function NuevaTarea({ accion, volver, yo, hoy }: { accion: (f: FormData) => void; volver: string; yo: "jay" | "luna"; hoy: string }) {
  return (
    <form action={accion} data-nueva-tarea className="flex flex-wrap items-center gap-2 bg-white p-2 shadow-[0_0_0_1px_rgba(26,24,22,.08)]">
      <input type="hidden" name="volver" value={volver} />
      <input name="texto" required minLength={2} maxLength={160} autoComplete="off" placeholder="Anotar algo por hacer" aria-label="Qué hay que hacer" className="order-1 min-h-11 min-w-0 flex-1 basis-40 bg-transparent px-3 text-[15px] outline-none placeholder:text-suave" />
      <span className="order-3 inline-flex bg-[#f0ebe3] p-0.5 text-[13px] sm:order-2" role="radiogroup" aria-label="De quién es">
        {(["jay", "luna"] as const).map((q) => <label key={q} className="cursor-pointer px-3 py-2 text-medio has-[:checked]:bg-white has-[:checked]:font-medium has-[:checked]:text-tinta has-[:checked]:shadow-sm"><input type="radio" name="quien" value={q} defaultChecked={q === yo} className="sr-only" />{q === "jay" ? "Jay" : "Luna"}</label>)}
      </span>
      <input type="date" name="fecha" defaultValue={hoy} aria-label="Para cuándo" className="order-4 min-h-11 min-w-0 flex-1 bg-[#f0ebe3] px-2 text-[13.5px] sm:order-3 sm:flex-none" />
      <Boton />
    </form>
  );
}
