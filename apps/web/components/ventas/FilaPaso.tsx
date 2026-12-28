"use client";
// Un paso de una venta (sistema/234): se marca hecho con un toque; quién lo hace y para cuándo se cambian ahí mismo
// y se guardan solos al cambiar, sin botón de más.
import { useRef } from "react";
import { useFormStatus } from "react-dom";

function Marca({ hecho }: { hecho: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button name="accion" value={hecho ? "deshacer" : "hecho"} disabled={pending} data-marcar-paso aria-label={hecho ? "Volver a dejar pendiente" : "Marcar como hecho"} className="group -m-2 grid h-11 w-11 shrink-0 place-items-center disabled:opacity-40">
      <span aria-hidden className={`grid h-7 w-7 place-items-center transition ${hecho ? "bg-[#17714a] text-white" : "bg-white shadow-[inset_0_0_0_1.5px_#b9b1a4] group-hover:shadow-[inset_0_0_0_1.5px_var(--color-tinta)]"}`}>
        {hecho && <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><path d="m3 8.5 3.2 3L13 4.5" /></svg>}
      </span>
    </button>
  );
}

export function FilaPaso({ accion, id, paso, texto, quien, fecha, hecho, cuando, atrasado, propio }: { accion: (f: FormData) => void; id: string; paso: string; texto: string; quien: "jay" | "luna"; fecha?: string; hecho: boolean; cuando: string; atrasado: boolean; propio: boolean }) {
  const editar = useRef<HTMLFormElement>(null);
  return (
    <li data-paso={paso} data-hecho={hecho ? "si" : "no"} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5">
      <form action={accion} className="contents"><input type="hidden" name="id" value={id} /><input type="hidden" name="paso" value={paso} /><Marca hecho={hecho} /></form>
      <p className={`min-w-0 flex-1 basis-48 text-[15px] leading-snug ${hecho ? "text-suave line-through" : ""}`}>{texto}</p>
      <form ref={editar} action={accion} className="flex items-center gap-2">
        <input type="hidden" name="id" value={id} /><input type="hidden" name="paso" value={paso} /><input type="hidden" name="accion" value="paso-editar" />
        <span className="inline-flex bg-[#f0ebe3] p-0.5 text-[12.5px]" role="radiogroup" aria-label="Quién lo hace">
          {(["jay", "luna"] as const).map((q) => (
            <label key={q} className={`cursor-pointer px-2.5 py-1.5 ${quien === q ? "bg-white font-medium shadow-sm" : "text-medio"}`}><input type="radio" name="quien" value={q} defaultChecked={quien === q} onChange={() => editar.current?.requestSubmit()} className="sr-only" />{q === "jay" ? "Jay" : "Luna"}</label>
          ))}
        </span>
        <label className={`relative inline-flex min-h-9 items-center px-2.5 text-[12.5px] tabular-nums ${hecho ? "text-suave" : atrasado ? "bg-[#fde8e4] text-[#8a1c0c]" : "bg-[#f0ebe3] text-medio"}`}>
          <span data-cuando>{cuando}</span>
          <input type="date" name="fecha" defaultValue={fecha ?? ""} onChange={() => editar.current?.requestSubmit()} aria-label="Para cuándo" className="absolute inset-0 cursor-pointer opacity-0" />
        </label>
      </form>
      {propio && !hecho && <form action={accion}><input type="hidden" name="id" value={id} /><input type="hidden" name="paso" value={paso} /><button name="accion" value="paso-quitar" aria-label="Quitar este paso" className="-mr-2 grid h-11 w-10 place-items-center text-[18px] leading-none text-suave hover:text-[#8a1c0c]">×</button></form>}
    </li>
  );
}
