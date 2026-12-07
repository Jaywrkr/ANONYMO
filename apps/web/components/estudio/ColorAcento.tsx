"use client";
// El color de acento de una web (sistema/216): un segundo color, opcional. «Sale solo» es una variación del principal;
// se puede elegir otra variación (más claro, más oscuro, apagado), uno llamativo o cualquiera a mano.
import { LLAMATIVOS } from "@anonymo/pipeline/src/prospectos/paleta.ts";

type Opcion = { nombre: string; color: string };

export function ColorAcento({ elegido, actual, variaciones, disabled, onElegir }: {
  /** El que eligió Jay, si eligió uno. */
  elegido?: string;
  /** El que se ve ahora (el elegido o el que sale solo). */
  actual: string;
  variaciones: Opcion[];
  disabled?: boolean;
  onElegir: (color: string | null) => void;
}) {
  const muestra = (o: Opcion, activo: boolean) => (
    <button key={o.nombre} type="button" disabled={disabled} onClick={() => onElegir(o.color)} aria-pressed={activo} aria-label={`Acento ${o.nombre.toLowerCase()}`} title={o.nombre}
      className={`h-9 w-9 shrink-0 transition disabled:opacity-50 ${activo ? "outline outline-2 outline-offset-2 outline-[#1a1816]" : "hover:scale-105"}`}
      style={{ background: o.color, boxShadow: "inset 0 0 0 1px rgba(26,24,22,.14)" }} />
  );
  const igual = (a?: string) => !!elegido && a?.toUpperCase() === elegido.toUpperCase();
  const propio = !!elegido && !variaciones.some((v) => igual(v.color)) && !LLAMATIVOS.some((v) => igual(v.color));
  return (
    <div data-color-acento className="grid gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={disabled} onClick={() => onElegir(null)} aria-pressed={!elegido}
          className={`flex min-h-9 items-center gap-2 px-2.5 text-[13px] transition disabled:opacity-50 ${!elegido ? "bg-[#1a1816] text-white" : "bg-white text-[#1a1816] shadow-[inset_0_0_0_1px_rgba(26,24,22,.18)]"}`}>
          <span aria-hidden className="h-4 w-4" style={{ background: !elegido ? actual : (variaciones[0]?.color ?? actual) }} />Sale solo
        </button>
        {variaciones.map((v) => muestra(v, igual(v.color)))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-full text-[12px] text-[#77726b] md:w-auto md:pr-1">Llamativos</span>
        {LLAMATIVOS.map((v) => muestra(v, igual(v.color)))}
        <label title="Otro color" className={`relative block h-9 w-9 shrink-0 cursor-pointer ${propio ? "outline outline-2 outline-offset-2 outline-[#1a1816]" : ""}`}
          style={{ background: propio ? elegido : "conic-gradient(#ff5fa8, #ffd23f, #5cf26b, #4fc9ff, #8a6bff, #ff5fa8)", boxShadow: "inset 0 0 0 1px rgba(26,24,22,.14)" }}>
          <input type="color" aria-label="Otro color de acento" disabled={disabled} value={elegido ?? actual} onChange={(e) => onElegir(e.target.value.toUpperCase())} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
        </label>
      </div>
      <p className="text-[12px] text-[#77726b]">{elegido ? `Acento ${elegido}.` : "Sin elegir, es una variación de su color principal."}</p>
    </div>
  );
}
