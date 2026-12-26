"use client";
// Una cosa por hacer (sistema/235). Las que se tachan aquí llevan su casilla; las que se resuelven en otra pantalla
// (un cobro, un seguimiento) llevan un botón que te lleva. El día se cambia tocándolo, sin abrir nada.
import Link from "next/link";
import { useRef } from "react";
import { useFormStatus } from "react-dom";

export interface CosaVista { clave: string; origen: string; texto: string; cliente?: string; quien: "jay" | "luna"; fecha?: string; cuando: string; atrasada: boolean; href: string; marcable: boolean; hecha: boolean; venta?: string; paso?: string; tarea?: string; ir?: string }
const ORIGEN: Record<string, string> = { paso: "Venta", seguir: "Seguimiento", cobro: "Cobro", entrega: "Entrega", web: "Web" };

function Casilla({ hecha }: { hecha: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button name="accion" value={hecha ? "deshacer" : "hecho"} disabled={pending} data-tachar aria-label={hecha ? "Volver a dejar pendiente" : "Marcar como hecho"} className="group -m-2 grid h-11 w-11 shrink-0 place-items-center disabled:opacity-40">
      <span aria-hidden className={`grid h-7 w-7 place-items-center transition ${hecha ? "bg-[#17714a] text-white" : "bg-white shadow-[inset_0_0_0_1.5px_#b9b1a4] group-hover:shadow-[inset_0_0_0_1.5px_var(--color-tinta)]"}`}>
        {hecha && <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><path d="m3 8.5 3.2 3L13 4.5" /></svg>}
      </span>
    </button>
  );
}

export function FilaCosa({ c, accion, volver, verQuien }: { c: CosaVista; accion: (f: FormData) => void; volver: string; verQuien: boolean }) {
  const editar = useRef<HTMLFormElement>(null);
  const ocultos = (<><input type="hidden" name="volver" value={volver} />{c.venta && <input type="hidden" name="venta" value={c.venta} />}{c.paso && <input type="hidden" name="paso" value={c.paso} />}{c.tarea && <input type="hidden" name="tarea" value={c.tarea} />}</>);
  const dia = `inline-flex min-h-8 shrink-0 items-center px-2 text-[12.5px] tabular-nums ${c.hecha ? "text-suave" : c.atrasada ? "bg-[#fde8e4] text-[#8a1c0c]" : "bg-[#f0ebe3] text-medio"}`;
  return (
    <li data-cosa={c.clave} data-origen={c.origen} data-hecha={c.hecha ? "si" : "no"} className="flex items-center gap-3 py-2.5">
      {c.marcable ? <form action={accion} className="contents">{ocultos}<Casilla hecha={c.hecha} /></form> : <i aria-hidden className="grid h-7 w-7 shrink-0 place-items-center bg-[#f0ebe3] text-[13px] not-italic text-medio">→</i>}
      <span className="min-w-0 flex-1">
        <span className={`block text-[15px] leading-snug ${c.hecha ? "text-suave line-through" : ""}`}>{c.texto}</span>
        {(c.cliente || ORIGEN[c.origen]) && <span className="block truncate text-[12.5px] text-medio">{c.origen !== "propia" && c.origen !== "paso" ? `${ORIGEN[c.origen]}${c.cliente ? " · " : ""}` : ""}{c.cliente && (c.origen === "propia" ? c.cliente : <Link href={c.href} className="underline decoration-borde underline-offset-2 hover:decoration-tinta">{c.cliente}</Link>)}</span>}
      </span>
      {verQuien && <span title={c.quien === "jay" ? "Jay" : "Luna"} className={`grid h-6 w-6 shrink-0 place-items-center text-[11px] font-medium ${c.quien === "jay" ? "bg-tinta text-white" : "bg-white shadow-[inset_0_0_0_1px_var(--color-tinta)]"}`}>{c.quien === "jay" ? "J" : "L"}</span>}
      {!c.marcable ? <Link href={c.href} data-ir-cosa className="inline-flex min-h-9 shrink-0 items-center bg-tinta px-3 text-[12.5px] font-medium text-white">{c.ir ?? "Abrir"}</Link>
        : c.tarea && !c.hecha ? (
          <form ref={editar} action={accion} className="contents">{ocultos}<input type="hidden" name="accion" value="editar" />
            <label className={`${dia} relative`}><span data-cuando>{c.cuando}</span><input type="date" name="fecha" defaultValue={c.fecha ?? ""} onChange={() => editar.current?.requestSubmit()} aria-label="Cambiar el día" className="absolute inset-0 cursor-pointer opacity-0" /></label>
          </form>
        ) : <span className={dia} data-cuando>{c.cuando}</span>}
      {c.tarea && !c.hecha && <form action={accion}>{ocultos}<button name="accion" value="quitar" aria-label="Quitar esta tarea" className="-mr-2 grid h-11 w-10 shrink-0 place-items-center text-[17px] leading-none text-suave hover:text-[#8a1c0c]">×</button></form>}
    </li>
  );
}
