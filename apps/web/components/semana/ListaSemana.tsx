// La semana pintada (sistema/235): atrasadas, hoy, esta semana y lo demás. La usan Inicio (corta) y Semana (entera).
import { partirSemana, type Cosa } from "@anonymo/pipeline";
import { atrasada, diaCorto } from "@/lib/ventas";
import { FilaCosa, type CosaVista } from "./FilaCosa";

const IR: Record<string, string> = { seguir: "Escribirle", cobro: "Cobrar", entrega: "Entregar", web: "Ver" };
export const aVista = (c: Cosa, hoy: string): CosaVista => ({ clave: c.clave, origen: c.origen, texto: c.texto, cliente: c.cliente, quien: c.quien, fecha: c.fecha, cuando: c.fecha ? diaCorto(c.fecha, hoy) : "sin fecha", atrasada: !c.hecho && atrasada(c.fecha, hoy), href: c.href, marcable: c.marcable, hecha: !!c.hecho, venta: c.venta, paso: c.paso, tarea: c.tarea, ir: IR[c.origen] });

export function ListaSemana({ cosas, hechas = [], hoy, accion, volver, verQuien, corta }: { cosas: Cosa[]; hechas?: Cosa[]; hoy: string; accion: (f: FormData) => void; volver: string; verQuien: boolean; corta?: boolean }) {
  const p = partirSemana(cosas, hoy);
  const grupos: [string, string, Cosa[]][] = corta
    ? [["atrasadas", "Atrasadas", p.atrasadas], ["hoy", "Hoy", p.hoy]]
    : [["atrasadas", "Atrasadas", p.atrasadas], ["hoy", "Hoy", p.hoy], ["semana", "Próximos 7 días", p.semana], ["despues", "Después", p.despues], ["sin-fecha", "Sin fecha", p.sinFecha]];
  const hay = grupos.some(([, , l]) => l.length);
  return (
    <div data-lista-semana>
      {!hay && <p className="py-3 text-[14.5px] text-medio">{corta ? (p.semana.length ? `Hoy no hay nada. En los próximos 7 días hay ${p.semana.length}.` : "Hoy no hay nada pendiente.") : "Nada pendiente. Lo que anotes o lo que salga de una venta aparece aquí."}</p>}
      {grupos.filter(([, , l]) => l.length).map(([id, nombre, lista]) => (
        <section key={id} data-grupo={id} className="mt-3 first:mt-0">
          <h3 className={`flex items-baseline gap-2 text-[12.5px] ${id === "atrasadas" ? "text-[#a33a0b]" : "text-suave"}`}>{nombre}<span className="tabular-nums opacity-70">{lista.length}</span></h3>
          <ul className="divide-y divide-borde">{lista.map((c) => <FilaCosa key={c.clave} c={aVista(c, hoy)} accion={accion} volver={volver} verQuien={verQuien} />)}</ul>
        </section>
      ))}
      {hechas.length > 0 && (
        <details className="group mt-4 border-t border-borde pt-3" data-hechas-hoy>
          <summary className="flex cursor-pointer list-none items-center gap-2 text-[12.5px] text-[#17714a]">Hecho hoy<span className="tabular-nums">{hechas.length}</span><span aria-hidden className="ml-auto text-suave transition group-open:rotate-45">+</span></summary>
          <ul className="divide-y divide-borde">{hechas.map((c) => <FilaCosa key={c.clave} c={aVista(c, hoy)} accion={accion} volver={volver} verQuien={verQuien} />)}</ul>
        </details>
      )}
    </div>
  );
}
