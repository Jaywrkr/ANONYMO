"use client";

// «¿Qué te trae por aquí?» (sistema/191), la idea propia de Refugio: en psicología lo que más cuesta es escribir el primer
// mensaje. Se toca lo que se siente y la web lo arma, con una línea que acompaña. Nada se guarda: solo arma el texto.
import { useState, type CSSProperties } from "react";

const TEMAS: { tema: string; dice: string; acompana: string }[] = [
  { tema: "Ansiedad", dice: "Últimamente siento mucha ansiedad", acompana: "La ansiedad se puede trabajar. No necesitas explicarlo todo en el primer mensaje." },
  { tema: "Tristeza que no se va", dice: "Hace un tiempo me siento triste y sin ganas", acompana: "Sentirte así no es debilidad. Es una buena razón para hablar con alguien." },
  { tema: "Estrés", dice: "El estrés me está superando", acompana: "Hacer una pausa también se aprende. Empezamos por entender qué te pesa más." },
  { tema: "Mi relación de pareja", dice: "Quisiera trabajar temas de pareja", acompana: "Pueden venir juntos, o puedes empezar tú." },
  { tema: "Un duelo", dice: "Estoy pasando por una pérdida", acompana: "No hay una forma correcta de vivir un duelo. Te acompañamos a tu ritmo." },
  { tema: "No sé bien qué me pasa", dice: "No sé bien qué me pasa, pero quisiera hablar con alguien", acompana: "No hace falta saberlo. Para eso es la primera conversación." },
];

export function PrimerMensaje({ negocio, titulo, cursiva, boton }: { negocio: string; titulo: CSSProperties; cursiva: CSSProperties; boton: { className: string; style: CSSProperties } }) {
  const [i, setI] = useState<number | null>(null);
  const t = i === null ? undefined : TEMAS[i];
  const mensaje = `Hola ${negocio}, quisiera agendar una primera conversación. ${t ? `${t.dice}.` : ""}`.trim();
  return (
    <section id="empezar" data-primer-mensaje className="mx-auto grid max-w-[1280px] items-start gap-12 px-5 py-16 md:px-10 md:py-28 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
      <div>
        <p className="text-[15px]" style={{ color: "var(--m-texto)" }}>Escribir el primer mensaje cuesta. Te ayudamos.</p>
        <h2 data-rev style={titulo} className="mt-5 text-[clamp(44px,6vw,92px)] leading-[.95] tracking-[-0.035em]">¿Qué te trae por aquí?</h2>
        <div role="group" aria-label="Qué te trae" className="mt-10 flex flex-wrap gap-x-2.5 gap-y-3">
          {TEMAS.map((x, j) => (
            <button key={x.tema} type="button" data-tema={x.tema} aria-pressed={i === j} onClick={() => setI(i === j ? null : j)}
              style={{ ...cursiva, ...(i === j ? { background: "var(--m-bloque)", color: "var(--m-sobreBloque)" } : { boxShadow: "inset 0 0 0 1px var(--m-linea)" }) }}
              className="min-h-12 rounded-full px-5 text-[clamp(20px,2.2vw,28px)] leading-tight transition-[background,color,transform] duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">{x.tema}</button>
          ))}
        </div>
      </div>
      <div className="rounded-[28px] p-6 md:rounded-[40px] md:p-10" style={{ background: "var(--m-suave)" }}>
        <p className="text-[14px]" style={{ color: "var(--m-texto)" }}>Tu mensaje</p>
        {/* El mensaje como una burbuja de chat: es lo que va a llegar, tal cual. */}
        <p key={mensaje} data-mensaje-armado className="pm-aparece mt-4 rounded-[22px] rounded-bl-[6px] px-5 py-4 text-[18px] leading-relaxed md:text-[20px]" style={{ background: "var(--m-fondo)", boxShadow: "0 14px 34px rgba(40,30,20,.08)" }}>{mensaje}</p>
        <p key={t?.tema ?? "nada"} style={cursiva} className="pm-aparece mt-6 min-h-[3.2em] text-[clamp(22px,2.2vw,28px)] leading-snug">{t ? t.acompana : "Toca lo que más se parezca. Si no encuentras las palabras, también está bien."}</p>
        <button type="button" data-demo data-mensaje={mensaje} className={`${boton.className} mt-6 w-full sm:w-auto`} style={boton.style}>Enviar este mensaje por WhatsApp</button>
        <p className="mt-5 text-[13px] leading-relaxed" style={{ color: "var(--m-texto)" }}>Lo que eliges no se guarda en ningún lado: solo arma el mensaje. Si estás en peligro o piensas en hacerte daño, llama ahora al 911.</p>
      </div>
      <style>{`@keyframes pm-aparece { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } } .pm-aparece { animation: pm-aparece .6s cubic-bezier(.16,1,.3,1) both; } @media (prefers-reduced-motion: reduce) { .pm-aparece { animation: none; } }`}</style>
    </section>
  );
}
