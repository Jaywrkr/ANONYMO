// Lo que dicen de ellos en Google, arriba de todo (sistema/171): la nota, cuántas reseñas y sus frases reales, una a la vez.
// Va en todas las plantillas, con los colores de cada una. Si la nota es baja, no se muestra (no ayuda a vender).
import type { ContenidoMuestra } from "@anonymo/pipeline";
import { Estrella, nota } from "./Cielo";

// Cada frase se ve 6 s y da paso a la siguiente; la animación se arma para 2 o 3 frases.
const css = (n: number) => {
  const v = 100 / n;
  return `
[data-opiniones] [data-frase]{grid-area:1/1;opacity:0;animation:op-rota-${n} ${n * 6}s infinite;animation-delay:var(--op-retraso)}
[data-opiniones] [data-frase]:only-child{opacity:1;animation:none}
[data-opiniones] q{quotes:"«" "»"}
@keyframes op-rota-${n}{0%{opacity:0;transform:translateY(4px)}${(v * 0.08).toFixed(1)}%,${(v * 0.92).toFixed(1)}%{opacity:1;transform:none}${v.toFixed(1)}%,100%{opacity:0}}
@media (prefers-reduced-motion:reduce){[data-opiniones] [data-frase]{animation:none}[data-opiniones] [data-frase]:not(:first-child){display:none}[data-opiniones] [data-frase]:first-child{opacity:1}}
`;
};

export function Opiniones({ c }: { c: ContenidoMuestra }) {
  const buena = !!c.estrellas && c.estrellas >= 4 && c.resenas >= 3;
  const frases = (c.opiniones ?? []).slice(0, 3);
  // Solo con frases reales: la nota sola ya la muestra cada plantilla en su portada (no se repite).
  if (!frases.length) return null;
  return (
    <aside data-opiniones aria-label="Lo que dicen en Google" className="relative z-[31] px-5 py-3 md:px-10" style={{ background: "var(--m-suave)", color: "var(--m-tinta)" }}>
      <style>{css(Math.max(1, frases.length))}</style>
      <div className="mx-auto flex max-w-[1200px] flex-col gap-1.5 md:flex-row md:items-center md:gap-6">
        {buena && (
          <p className="flex shrink-0 items-center gap-1.5 text-[13px] font-medium tabular-nums">
            <Estrella className="h-3.5 w-3.5" color="var(--m-acento)" />
            <span>{nota(c.estrellas!)}</span>
            <span style={{ color: "var(--m-texto)" }}>· {c.resenas} {c.resenas === 1 ? "reseña" : "reseñas"} en Google</span>
          </p>
        )}
        {frases.length > 0 && (
          <div className="grid min-w-0 text-[13px] leading-snug">
            {frases.map((f, i) => (
              <p key={f.autor} data-frase className="min-w-0" style={{ ["--op-retraso" as string]: `${i * 6}s` }}>
                <q className="italic">{f.texto}</q> <span className="whitespace-nowrap" style={{ color: "var(--m-texto)" }}>— {f.autor}</span>
              </p>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
