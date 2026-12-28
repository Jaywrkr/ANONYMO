"use client";
// Los planes dichos para cada rubro, en el estudio (sistema/253). Para vender: se busca el rubro del negocio, se ve qué
// hace su web en cada plan y se copia el texto para mandárselo a mano. Nada se envía solo.
import { useState } from "react";
import { CopiarTexto } from "@/components/estudio/CopiarTexto";

interface Plan { id: string; nombre: string; hace: string; paraTi: string; precio: string; disponible: boolean }
export interface RubroPlanes { rubro: string; nombre: string; negocio: string; planes: Plan[]; texto: string }

const limpio = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function PlanesPorRubro({ rubros }: { rubros: RubroPlanes[] }) {
  const [busca, setBusca] = useState("");
  const [elegido, setElegido] = useState(rubros[0]?.rubro ?? "");
  const vistos = rubros.filter((r) => !busca.trim() || limpio(`${r.nombre} ${r.rubro}`).includes(limpio(busca.trim())));
  const r = rubros.find((x) => x.rubro === elegido) ?? rubros[0];
  if (!r) return null;
  return (
    <div data-planes-rubro>
      <input value={busca} onChange={(e) => { setBusca(e.target.value); const v = rubros.filter((x) => limpio(`${x.nombre} ${x.rubro}`).includes(limpio(e.target.value.trim()))); if (v.length === 1) setElegido(v[0]!.rubro); }} placeholder="Busca el rubro: restaurante, hotel, dentista…" aria-label="Buscar rubro" data-buscar-rubro
        className="min-h-11 w-full max-w-md bg-white px-4 text-[15px] outline-none shadow-[inset_0_0_0_1px_var(--color-borde)] focus:shadow-[inset_0_0_0_1.5px_var(--color-tinta)]" />
      <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Rubro">
        {vistos.map((x) => <button key={x.rubro} type="button" role="radio" aria-checked={x.rubro === r.rubro} data-rubro-plan={x.rubro} onClick={() => setElegido(x.rubro)}
          className={`inline-flex min-h-10 items-center px-3.5 text-[13.5px] transition ${x.rubro === r.rubro ? "bg-tinta text-white" : "bg-white shadow-[inset_0_0_0_1px_var(--color-borde)]"}`}>{x.nombre}</button>)}
        {!vistos.length && <p className="text-[14px] text-medio">Ningún rubro con ese nombre. Elige el más parecido.</p>}
      </div>
      <p className="mt-5 text-[14px] text-medio">Lo que hace la web de <span className="font-medium text-tinta">{r.nombre.toLowerCase()}</span> en cada plan:</p>
      <ol className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-4" data-planes-del-rubro={r.rubro}>
        {r.planes.map((p, i) => (
          <li key={p.id} data-plan-rubro={p.id} className={`rounded-[14px] bg-[#f6f3ee] p-4 ${p.disponible ? "" : "opacity-70"}`}>
            <p className="text-[12.5px] text-medio">La web {p.hace}</p>
            <p className="flex items-baseline justify-between gap-2"><span className="text-[17px] font-medium">{p.nombre}</span><span className="text-right text-[13.5px] tabular-nums">USD {p.precio}<span className="block text-[11.5px] text-medio">al mes, con IVA</span></span></p>
            <div aria-hidden className="mt-2 grid grid-cols-4 gap-1">{r.planes.map((_, k) => <i key={k} className={`h-1.5 ${k <= i ? "bg-tinta" : "bg-[#e3ddd3]"}`} />)}</div>
            <p className="mt-3 text-[14.5px] leading-snug">{p.paraTi}</p>
            {!p.disponible && <p className="mt-2 text-[12.5px] text-[#a33a0b]">Todavía no se vende: falta el cobro en línea.</p>}
          </li>
        ))}
      </ol>
      <div className="mt-4"><CopiarTexto texto={r.texto} etiqueta="Copiar estos planes para enviar" className="inline-flex min-h-11 items-center bg-tinta px-5 text-[14px] font-medium text-white" /></div>
    </div>
  );
}
