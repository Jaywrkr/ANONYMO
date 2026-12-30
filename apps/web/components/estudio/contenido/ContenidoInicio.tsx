// El contenido en el Inicio (sistema/259): cada cliente con su banco y lo que toca. Hasta aquí el Inicio solo hablaba
// de vender webs. Si es lo primero para quien entra y todavía no hay ninguno, invita a armar el primero.
import Link from "next/link";
import type { CicloContenido } from "@anonymo/pipeline";
import { hrefSigue } from "@/lib/ciclo";
import { TiraBanco } from "./TiraBanco";

const dias = (c: CicloContenido) => (c.nivel === "vacio" ? "Sin banco" : `${c.banco.dias} ${c.banco.dias === 1 ? "día" : "días"}`);

export function ContenidoInicio({ cuentas, invitar }: { cuentas: CicloContenido[]; invitar: boolean }) {
  if (!cuentas.length && !invitar) return null;
  const tocan = cuentas.filter((c) => c.nivel !== "bien").length;
  return (
    <section aria-label="Contenido" data-contenido-inicio className="bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <h2 className="text-[17px] font-medium">Contenido</h2>
          {cuentas.length > 0 && <p className="text-[13px] text-suave">{tocan ? `${tocan === 1 ? "A un cliente" : `A ${tocan} clientes`} se le acaba el banco` : "Todos con banco para la semana"}</p>}
        </div>
        {cuentas.length > 0 && <Link href="/estudio/proyectos?tipo=contenido" className="inline-flex min-h-9 items-center bg-[#f0ebe3] px-3 text-[13px] hover:bg-[#e8e1d6]">Todos los de contenido</Link>}
      </div>
      {cuentas.length === 0 ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[15px] text-medio">Todavía no hay ningún cliente con su mes armado.</p>
          <Link href="/estudio/contenido#armar" className="inline-flex min-h-11 items-center rounded-full bg-tinta px-5 text-[13px] font-medium text-white">Armar el primer mes</Link>
        </div>
      ) : (
        <ul className="mt-3 grid gap-1.5">
          {cuentas.map((c) => (
            <li key={c.cliente} data-cuenta-inicio={c.cliente} data-nivel={c.nivel} className="grid items-center gap-x-5 gap-y-2 bg-[#faf7f2] p-3 sm:grid-cols-[minmax(0,1fr)_auto] min-[1500px]:grid-cols-[minmax(0,1fr)_auto_auto]">
              <Link href={`/estudio/contenido/cuenta/${c.cliente}`} className="flex min-h-11 min-w-0 items-center gap-4">
                <span className={`w-[92px] shrink-0 text-[21px] font-medium tabular-nums leading-none ${c.nivel === "bien" ? "text-tinta" : "text-[#b8420f]"}`}>{dias(c)}</span>
                <span className="min-w-0"><span className="block truncate text-[15.5px] font-medium">{c.nombre}</span><span className="block truncate text-[12.5px] text-suave">{c.nivel === "vacio" ? "nada listo por delante" : "de banco"} · {c.veces >= 7 ? "todos los días" : `${c.veces} por semana`}</span></span>
              </Link>
              <span className="hidden min-[1500px]:block"><TiraBanco tira={c.tira} chica /></span>
              {c.sigue.que === "nada"
                ? <span className="inline-flex min-h-10 items-center px-1 text-[13px] text-[#17714a]">Al día</span>
                : <Link href={hrefSigue(c)} data-sigue-inicio className={`inline-flex min-h-10 items-center justify-center px-4 text-[13px] font-medium ${c.nivel === "bien" ? "bg-white shadow-[inset_0_0_0_1px_var(--color-borde)]" : "bg-tinta text-white"}`}>{c.sigue.texto}</Link>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
