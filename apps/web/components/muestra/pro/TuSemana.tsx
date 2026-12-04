"use client";

// «Tu semana» (sistema/193), la idea propia de Pulso: se eligen los días, la hora y el objetivo, y se arma la semana con las
// clases de su horario (el mismo de «Horario de clases»). Se manda por WhatsApp para la clase gratis.
import { useState, type CSSProperties } from "react";

const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
// El horario de clases de ejemplo (extras.ts, gimnasio): mañana 06:00 y 07:00; noche 18:00, 19:00 y 20:00.
const MANANA: string[][] = [["Funcional", "Fuerza"], ["Spinning", "Movilidad"], ["Funcional", "Fuerza"], ["Spinning", "Movilidad"], ["Funcional", "Fuerza"], ["Funcional"]];
const NOCHE: string[][] = [["Spinning", "Fuerza", "Movilidad"], ["Funcional", "Box", "HIIT"], ["Spinning", "Fuerza", "Movilidad"], ["Funcional", "Box", "HIIT"], ["Spinning", "HIIT"], []];
const OBJETIVOS: [string, string[]][] = [["Bajar de peso", ["HIIT", "Spinning", "Funcional"]], ["Ganar fuerza", ["Fuerza", "Box", "Funcional"]], ["Moverme mejor", ["Movilidad", "Funcional"]], ["Empezar de cero", ["Funcional", "Movilidad", "Spinning"]]];

export function TuSemana({ negocio, titulo, boton }: { negocio: string; titulo: CSSProperties; boton: { className: string; style: CSSProperties } }) {
  const [dias, setDias] = useState<number[]>([0, 2, 4]);
  const [noche, setNoche] = useState(true);
  const [objetivo, setObjetivo] = useState(0);
  const quiere = OBJETIVOS[objetivo]![1];
  const clase = (d: number) => { const hay = (noche ? NOCHE : MANANA)[d] ?? []; return quiere.find((q) => hay.includes(q)) ?? hay[0]; };
  const poner = (d: number) => setDias((x) => (x.includes(d) ? x.filter((y) => y !== d) : [...x, d].sort()));
  const elegidos = dias.filter((d) => clase(d));
  const mensaje = elegidos.length ? `Hola ${negocio}, quiero empezar: ${elegidos.map((d) => DIAS[d]!.toLowerCase()).join(", ")} en la ${noche ? "noche" : "mañana"}, para ${OBJETIVOS[objetivo]![0].toLowerCase()}. ¿Me dan la clase gratis?` : "";
  const op = (activo: boolean): CSSProperties => (activo ? { background: "var(--m-acento)", color: "var(--m-sobreAcento)" } : { boxShadow: "inset 0 0 0 1.5px color-mix(in srgb, var(--m-tinta) 40%, transparent)" });
  const chip = "min-h-12 px-4 text-[13px] font-extrabold uppercase italic tracking-[.04em] transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
  return (
    <section id="semana" data-tu-semana className="mx-auto max-w-[1400px] px-5 py-20 md:px-8 md:py-28">
      <h2 data-rev style={titulo} className="text-[clamp(44px,8vw,128px)] leading-[.86]">Arma tu semana</h2>
      <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-10 md:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] md:gap-14">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[.16em] opacity-60">Qué días puedes</p>
          <div className="mt-3 flex flex-wrap gap-2">{DIAS.map((d, i) => <button key={d} type="button" data-dia-semana={d} aria-pressed={dias.includes(i)} onClick={() => poner(i)} style={op(dias.includes(i))} className={`${chip} w-[64px]`}>{d}</button>)}</div>
          <p className="mt-7 text-[12px] font-bold uppercase tracking-[.16em] opacity-60">A qué hora</p>
          <div className="mt-3 flex gap-2">{[false, true].map((n) => <button key={String(n)} type="button" data-turno-gym={n ? "noche" : "manana"} aria-pressed={noche === n} onClick={() => setNoche(n)} style={op(noche === n)} className={chip}>{n ? "Noche" : "Mañana"}</button>)}</div>
          <p className="mt-7 text-[12px] font-bold uppercase tracking-[.16em] opacity-60">Para qué</p>
          <div className="mt-3 flex flex-wrap gap-2">{OBJETIVOS.map(([o], i) => <button key={o} type="button" data-objetivo={o} aria-pressed={objetivo === i} onClick={() => setObjetivo(i)} style={op(objetivo === i)} className={chip}>{o}</button>)}</div>
        </div>
        {/* La semana armada: una columna por día, encendida si va. */}
        <div>
          <div className="grid grid-cols-6 gap-1.5">
            {DIAS.map((d, i) => {
              const va = dias.includes(i) && clase(i);
              return (
                <div key={d} data-dia-plan={d} data-va={va ? "" : undefined} className="flex min-h-[180px] flex-col justify-between p-2 transition-colors duration-300 md:min-h-[240px] md:p-3" style={va ? { background: "var(--m-acento)", color: "var(--m-sobreAcento)" } : { boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--m-tinta) 18%, transparent)", opacity: .55 }}>
                  <span className="text-[12px] font-extrabold uppercase">{d}</span>
                  {va ? <span key={String(va) + noche} className="ts-entra text-[11px] font-extrabold uppercase italic leading-tight [writing-mode:vertical-rl] rotate-180 md:text-[14px]">{va} · {noche ? "noche" : "mañana"}</span> : <span className="text-[10px] leading-tight opacity-70 md:text-[11px]">{dias.includes(i) ? `Sin clase en la ${noche ? "noche" : "mañana"}` : "—"}</span>}
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-[13px] opacity-70">{elegidos.length ? `${elegidos.length} ${elegidos.length === 1 ? "día" : "días"} por semana. Según el horario de clases de ejemplo.` : "Elige al menos un día con clase."}</p>
          <button type="button" data-demo data-mensaje={mensaje} disabled={!mensaje} className={`${boton.className} mt-6 w-full disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto`} style={boton.style}>{mensaje ? "Quiero empezar así" : "Elige tus días"}</button>
        </div>
      </div>
      <style>{`@keyframes ts-entra { from { opacity: 0; } to { opacity: 1; } } .ts-entra { animation: ts-entra .4s ease-out both; } @media (prefers-reduced-motion: reduce) { .ts-entra { animation: none; } }`}</style>
    </section>
  );
}
