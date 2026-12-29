"use client";
// Los selectores propios del editor (sistema/255): hora, fecha, opciones y encendido. Reemplazan a los del navegador (el
// reloj con AM/PM, la fecha «mm/dd/yyyy», la lista desplegable y la casilla), que se veían ajenos y en otro idioma.
import { useEffect, useRef, useState, type ReactNode } from "react";

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const DIAS = ["L", "M", "M", "J", "V", "S", "D"];
const base = "inline-flex min-h-11 items-center justify-between gap-2 bg-white px-3 text-[14px] shadow-[inset_0_0_0_1px_var(--color-borde)] hover:shadow-[inset_0_0_0_1px_var(--color-tinta)]";
const caja = "absolute left-0 top-[calc(100%+6px)] z-40 bg-white p-3 shadow-[0_12px_36px_rgba(26,24,22,.2),0_0_0_1px_rgba(26,24,22,.1)]";

/** Cierra al tocar afuera o con Esc. */
function usarFuera(abierto: boolean, cerrar: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!abierto) return;
    const f = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) cerrar(); };
    const t = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); cerrar(); } };
    document.addEventListener("mousedown", f); document.addEventListener("keydown", t);
    return () => { document.removeEventListener("mousedown", f); document.removeEventListener("keydown", t); };
  }, [abierto, cerrar]);
  return ref;
}

/** «07:00» → «7:00». */
export const horaBonita = (h: string) => h.replace(/^0/, "");

/** Una hora del día, en pasos de cuarto de hora. */
export function SelectorHora({ valor, alCambiar, etiqueta, dato }: { valor: string; alCambiar: (h: string) => void; etiqueta: string; dato?: string }) {
  const [abierto, setAbierto] = useState(false);
  const ref = usarFuera(abierto, () => setAbierto(false));
  const [hh, mm] = valor.split(":");
  const poner = (h: string, m: string) => alCambiar(`${h}:${m}`);
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-label={etiqueta} aria-expanded={abierto} data-selector-hora={dato} onClick={() => setAbierto((x) => !x)} className={`${base} w-[84px] tabular-nums`}>{horaBonita(valor)}<span aria-hidden className="text-[10px] text-suave">▾</span></button>
      {abierto && (
        <div className={`${caja} w-[236px]`} role="dialog" aria-label={etiqueta}>
          <p className="mb-1.5 text-[11.5px] text-suave">Hora</p>
          <div className="grid grid-cols-6 gap-1">
            {Array.from({ length: 18 }, (_, i) => String(i + 5).padStart(2, "0")).map((h) => (
              <button key={h} type="button" aria-pressed={h === hh} data-hora-opcion={h} onClick={() => poner(h, mm ?? "00")} className={`h-9 text-[13px] tabular-nums ${h === hh ? "bg-tinta text-white" : "bg-[#f6f3ee] hover:bg-[#ebe6de]"}`}>{Number(h)}</button>
            ))}
          </div>
          <p className="mb-1.5 mt-3 text-[11.5px] text-suave">Minutos</p>
          <div className="grid grid-cols-4 gap-1">
            {["00", "15", "30", "45"].map((m) => (
              <button key={m} type="button" aria-pressed={m === mm} data-minuto-opcion={m} onClick={() => { poner(hh ?? "09", m); setAbierto(false); }} className={`h-9 text-[13px] tabular-nums ${m === mm ? "bg-tinta text-white" : "bg-[#f6f3ee] hover:bg-[#ebe6de]"}`}>:{m}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const claveDe = (f: Date) => `${f.getFullYear()}-${f.getMonth() + 1}-${f.getDate()}`;
const deClave = (c: string) => { const [a, m, d] = c.split("-").map(Number); return new Date(a!, m! - 1, d!); };
/** «2026-12-30» → «mié 30 dic». */
export const fechaBonita = (clave: string) => deClave(clave).toLocaleDateString("es-EC", { weekday: "short", day: "numeric", month: "short" }).replace(/\./g, "");

/**
 * Un día del calendario, en español. Sin `valor` es un botón para agregar una fecha. Conserva por debajo un campo de fecha
 * (para lectores de pantalla y para las pruebas), que hace lo mismo.
 */
export function SelectorFecha({ valor, alElegir, etiqueta, texto = "Agregar un día", dato }: { valor?: string; alElegir: (clave: string) => void; etiqueta: string; texto?: string; dato?: Record<string, string> }) {
  const [abierto, setAbierto] = useState(false);
  const ref = usarFuera(abierto, () => setAbierto(false));
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const [mes, setMes] = useState(() => { const f = valor ? deClave(valor) : new Date(); return new Date(f.getFullYear(), f.getMonth(), 1); });
  const primero = (mes.getDay() + 6) % 7;
  const dias = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  const elegir = (clave: string) => { alElegir(clave); setAbierto(false); };
  return (
    <div ref={ref} className="relative">
      <input type="date" tabIndex={-1} aria-label={etiqueta} {...dato} value={valor ? valor.split("-").map((x, n) => (n ? x.padStart(2, "0") : x)).join("-") : ""} onChange={(e) => { const v = e.target.value; if (/^\d{4}-\d\d-\d\d$/.test(v)) elegir(v.split("-").map(Number).join("-")); }} className="sr-only" />
      <button type="button" aria-expanded={abierto} data-selector-fecha onClick={() => setAbierto((x) => !x)} className={`${base} ${valor ? "w-[128px]" : ""}`}>{valor ? fechaBonita(valor) : <><span aria-hidden>+</span>{texto}</>}</button>
      {abierto && (
        <div className={`${caja} w-[268px]`} role="dialog" aria-label={etiqueta}>
          <div className="mb-2 flex items-center justify-between">
            <button type="button" aria-label="Mes anterior" onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() - 1, 1))} className="grid h-9 w-9 place-items-center hover:bg-[#f6f3ee]">←</button>
            <p className="text-[14px] font-medium">{MESES[mes.getMonth()]} {mes.getFullYear()}</p>
            <button type="button" aria-label="Mes siguiente" onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() + 1, 1))} className="grid h-9 w-9 place-items-center hover:bg-[#f6f3ee]">→</button>
          </div>
          <div className="grid grid-cols-7 gap-0.5 text-center">
            {DIAS.map((d, i) => <span key={i} className="pb-1 text-[11px] text-suave">{d}</span>)}
            {Array.from({ length: primero }, (_, i) => <span key={`v${i}`} />)}
            {Array.from({ length: dias }, (_, i) => {
              const f = new Date(mes.getFullYear(), mes.getMonth(), i + 1), clave = claveDe(f), paso = f.getTime() < hoy.getTime();
              return <button key={clave} type="button" disabled={paso} aria-pressed={clave === valor} data-dia-calendario={clave} onClick={() => elegir(clave)} className={`h-9 text-[13px] tabular-nums ${clave === valor ? "bg-tinta text-white" : paso ? "text-suave/50" : "hover:bg-[#f6f3ee]"} ${f.getTime() === hoy.getTime() && clave !== valor ? "shadow-[inset_0_0_0_1px_var(--color-tinta)]" : ""}`}>{i + 1}</button>;
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/** Pocas opciones, todas a la vista: en lugar de una lista desplegable. */
export function Opciones<T extends string | number>({ valor, opciones, alCambiar, etiqueta, dato }: { valor: T; opciones: [T, string][]; alCambiar: (v: T) => void; etiqueta: string; dato?: string }) {
  return (
    <div role="radiogroup" aria-label={etiqueta} data-opciones={dato} className="flex flex-wrap gap-1">
      {opciones.map(([v, n]) => (
        <button key={String(v)} type="button" role="radio" aria-checked={v === valor} data-opcion={String(v)} onClick={() => alCambiar(v)} className={`min-h-10 px-3 text-[13.5px] ${v === valor ? "bg-tinta text-white" : "bg-white shadow-[inset_0_0_0_1px_var(--color-borde)] hover:shadow-[inset_0_0_0_1px_var(--color-tinta)]"}`}>{n}</button>
      ))}
    </div>
  );
}

/** Encendido o apagado, con su explicación. Por debajo sigue siendo una casilla. */
export function Encendido({ on, alCambiar, titulo, children, dato }: { on: boolean; alCambiar: (v: boolean) => void; titulo: string; children?: ReactNode; dato?: Record<string, string> }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 bg-white p-3 shadow-[inset_0_0_0_1px_var(--color-borde)]">
      <span className="relative mt-0.5 shrink-0">
        <input type="checkbox" role="switch" checked={on} onChange={(e) => alCambiar(e.target.checked)} {...dato} className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0" />
        <span aria-hidden className="block h-6 w-11 rounded-full bg-[#d6d0c6] transition peer-checked:bg-[#2fb47c] peer-focus-visible:shadow-[0_0_0_2px_var(--color-tinta)]" />
        <span aria-hidden className="absolute left-0.5 top-0.5 block h-5 w-5 rounded-full bg-white transition-transform peer-checked:translate-x-5" />
      </span>
      <span><span className="block text-[14px] font-medium">{titulo}</span>{children && <span className="mt-0.5 block text-[12px] leading-snug text-medio">{children}</span>}</span>
    </label>
  );
}
