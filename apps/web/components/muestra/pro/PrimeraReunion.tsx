"use client";

// «Su primera reunión» (sistema/192), la idea propia de Toga: se elige el área y qué tan urgente es, y aparece «Su carpeta»
// con lo que conviene llevar, para ir marcando. El mensaje para agendar sale armado. No reemplaza la asesoría y lo dice.
import { useState, type CSSProperties } from "react";

/** Qué llevar según el área, por palabras de su nombre. Sin coincidencia, lo de siempre. */
function carpetaDe(area: string): string[] {
  const a = area.toLowerCase();
  if (/famil|divorc|aliment|custodia|herencia|sucesi/.test(a)) return ["Su cédula", "Partidas de matrimonio o de nacimiento de los hijos", "Lo que ya le hayan notificado, con su fecha", "Una lista de bienes o gastos, si aplica"];
  if (/labor|trabaj|despid|empleo/.test(a)) return ["Su cédula", "Contrato o roles de pago", "Aviso de salida o liquidación, si hay", "Fechas de ingreso y salida"];
  if (/penal|delit|denunc/.test(a)) return ["Su cédula", "La denuncia o la notificación", "Nombres de testigos, si hay", "Cualquier prueba: fotos, mensajes, documentos"];
  if (/tribut|sri|impuest|contab/.test(a)) return ["RUC y cédula", "Las notificaciones del SRI", "Declaraciones de los últimos años", "Facturas o comprobantes relacionados"];
  if (/societ|empres|mercantil|corporat/.test(a)) return ["RUC", "Escritura de constitución", "Nombramientos vigentes", "El contrato o documento en discusión"];
  if (/civil|contrat|inmobil|propiedad|arriend/.test(a)) return ["Su cédula", "El contrato o la escritura", "Mensajes o cartas con la otra parte", "Pagos o recibos relacionados"];
  return ["Su cédula", "Los documentos relacionados", "Lo que le hayan notificado, con su fecha", "Sus preguntas, anotadas"];
}
const URGENCIAS = ["Me notificaron y corre un plazo", "Quiero prevenir un problema", "Solo una consulta"];

export function PrimeraReunion({ negocio, areas, titulo, cursiva, etiqueta, boton }: { negocio: string; areas: string[]; titulo: CSSProperties; cursiva: CSSProperties; etiqueta: string; boton: { className: string; style: CSSProperties } }) {
  const [area, setArea] = useState(areas[0] ?? "");
  const [urgencia, setUrgencia] = useState("");
  const [listo, setListo] = useState<Record<string, boolean>>({});
  const carpeta = carpetaDe(area);
  const urgente = urgencia === URGENCIAS[0];
  const mensaje = `Hola ${negocio}, quisiera agendar una primera reunión${area ? ` sobre ${area.toLowerCase()}` : ""}.${urgencia ? ` ${urgente ? "Me notificaron y tengo un plazo corriendo." : urgencia === URGENCIAS[1] ? "Quiero prevenir un problema." : "Es solo una consulta."}` : ""}`;
  const op = (activo: boolean): CSSProperties => (activo ? { background: "var(--m-bloque)", color: "var(--m-sobreBloque)" } : { boxShadow: "inset 0 0 0 1px var(--m-linea)" });
  const chip = "min-h-11 px-5 text-left text-[15px] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
  return (
    <section id="reunion" data-primera-reunion className="mx-auto max-w-[1320px] px-5 py-20 md:px-10 md:py-28">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20">
        <div>
          <p className={etiqueta} style={{ color: "var(--m-acento)" }}>Su primera reunión</p>
          <h2 data-rev style={titulo} className="mt-5 text-[clamp(40px,4.8vw,72px)] leading-[1.02]">Llegue con todo lo que hace falta.</h2>
          <p className={`mt-10 ${etiqueta}`} style={{ color: "var(--m-texto)" }}>¿De qué se trata?</p>
          <div className="mt-4 flex flex-wrap gap-2">{areas.map((a) => <button key={a} type="button" data-area={a} aria-pressed={a === area} onClick={() => { setArea(a); setListo({}); }} className={chip} style={op(a === area)}>{a}</button>)}</div>
          <p className={`mt-8 ${etiqueta}`} style={{ color: "var(--m-texto)" }}>¿Qué tan urgente es?</p>
          <div className="mt-4 flex flex-wrap gap-2">{URGENCIAS.map((u) => <button key={u} type="button" data-urgencia={u} aria-pressed={u === urgencia} onClick={() => setUrgencia(u === urgencia ? "" : u)} className={chip} style={op(u === urgencia)}>{u}</button>)}</div>
          {urgente && <p data-aviso-plazo className="mt-5 border-l-2 pl-4 text-[16px] leading-relaxed" style={{ borderColor: "var(--m-acento)" }}>Los plazos legales corren aunque no se atiendan. Escríbanos hoy y le damos prioridad.</p>}
        </div>
        {/* Su carpeta: una ficha de papel con lo que conviene llevar, para ir marcando. */}
        <div className="relative">
          <div aria-hidden className="absolute -right-2 -top-3 h-full w-full rotate-[1.2deg]" style={{ background: "var(--m-suave)", boxShadow: "inset 0 0 0 1px var(--m-linea)" }} />
          <div data-carpeta className="relative p-7 md:p-10" style={{ background: "var(--m-fondo)", boxShadow: "0 24px 50px -24px rgba(20,24,40,.35), inset 0 0 0 1px var(--m-linea)" }}>
            <div className="flex items-baseline justify-between gap-4 border-b pb-4" style={{ borderColor: "var(--m-tinta)" }}>
              <p style={titulo} className="text-[30px] leading-none">Su carpeta</p>
              <p style={{ ...cursiva, color: "var(--m-acento)" }} className="truncate text-[17px]">{area}</p>
            </div>
            <ul className="mt-2">
              {carpeta.map((x) => (
                <li key={area + x}>
                  <label className="flex min-h-14 cursor-pointer items-center gap-4 border-b py-3 text-[17px]" style={{ borderColor: "var(--m-linea)" }}>
                    <input type="checkbox" data-llevar={x} checked={!!listo[x]} onChange={(e) => setListo((l) => ({ ...l, [x]: e.target.checked }))} className="peer sr-only" />
                    <span aria-hidden className="grid h-6 w-6 shrink-0 place-items-center text-[15px] transition-colors peer-focus-visible:outline peer-focus-visible:outline-2" style={{ boxShadow: "inset 0 0 0 1.5px var(--m-tinta)", ...(listo[x] ? { background: "var(--m-acento)", color: "var(--m-sobreAcento)", boxShadow: "none" } : {}) }}>{listo[x] ? "✓" : ""}</span>
                    <span className={listo[x] ? "line-through opacity-50" : ""}>{x}</span>
                  </label>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[13px]" style={{ color: "var(--m-texto)" }}>{Object.values(listo).filter(Boolean).length} de {carpeta.length} listos. Esto ordena su consulta; no reemplaza la asesoría.</p>
            <button type="button" data-demo data-mensaje={mensaje} className={`${boton.className} mt-6 w-full`} style={boton.style}>Agendar la reunión por WhatsApp</button>
          </div>
        </div>
      </div>
    </section>
  );
}
