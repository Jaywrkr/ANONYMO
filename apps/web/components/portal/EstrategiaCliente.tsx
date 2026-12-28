// La estrategia del negocio tal como la ve el cliente en su panel (sistema/227): un documento para leer y usar,
// no un formulario. Va de lo que vende de verdad a lo que tiene que hacer este mes.
import type { Estrategia } from "@anonymo/pipeline";

const tarjeta = "rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-7";
const sobre = "text-[12.5px] text-suave";

export function EstrategiaCliente({ e }: { e: Estrategia }) {
  return (
    <div data-estrategia-cliente className="grid gap-4">
      {/* 1 · Lo que vende de verdad: la frase de la que sale todo lo demás. */}
      <section aria-label="Qué vendes de verdad" className="rounded-[20px] bg-tinta p-6 text-white md:p-9">
        <p className="text-[12.5px] text-white/60">Qué vendes de verdad</p>
        <p data-esencia className="mt-3 text-[clamp(22px,3vw,32px)] font-medium leading-[1.2] tracking-[-0.01em]">{e.esencia}</p>
        <p className="mt-6 text-[12.5px] text-white/60">Por qué elegirte</p>
        <p className="mt-1.5 max-w-2xl text-[16px] leading-relaxed text-white/90">{e.promesa}</p>
      </section>

      {/* 2 · A quién le hablas. */}
      <section aria-label="A quién le hablas" className={tarjeta}>
        <h2 className="text-[18px] font-medium">A quién le hablas</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {e.publico.map((p, i) => (
            <div key={i} className="rounded-[14px] bg-[#f6f3ee] p-4">
              <p className="text-[15.5px] font-medium leading-snug">{p.quien}</p>
              <p className={`${sobre} mt-3`}>Qué busca</p>
              <p className="text-[14px] leading-relaxed">{p.busca}</p>
              <p className={`${sobre} mt-3`}>Cómo decide</p>
              <p className="text-[14px] leading-relaxed">{p.decide}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3 · Qué dices y cómo. */}
      <section aria-label="Qué dices" className={tarjeta}>
        <h2 className="text-[18px] font-medium">Tus tres mensajes</h2>
        <p className="mt-1 text-[14px] text-medio">Lo que tiene que repetirse en tu web, tus redes y cuando respondes un mensaje.</p>
        <div className="mt-4 grid gap-2">
          {e.mensajes.map((m, i) => (
            <p key={i} className="flex items-start gap-3 rounded-[14px] bg-[#f6f3ee] px-4 py-3.5 text-[16.5px] font-medium leading-snug"><span aria-hidden className="mt-2 h-2 w-2 shrink-0 bg-[#f0602a]" />{m}</p>
          ))}
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <p className={sobre}>Así hablas</p>
            <ul className="mt-1.5 grid gap-1 text-[14.5px]">{e.voz.si.map((v, i) => <li key={i} className="flex gap-2"><span aria-hidden className="text-[#17714a]">✓</span>{v}</li>)}</ul>
          </div>
          <div>
            <p className={sobre}>Así no</p>
            <ul className="mt-1.5 grid gap-1 text-[14.5px]">{e.voz.no.map((v, i) => <li key={i} className="flex gap-2"><span aria-hidden className="text-[#a33a0b]">✕</span>{v}</li>)}</ul>
          </div>
        </div>
      </section>

      {/* 4 · Dónde estar. */}
      <section aria-label="Dónde estar" className={tarjeta}>
        <h2 className="text-[18px] font-medium">Dónde estar y para qué</h2>
        <div className="mt-3 divide-y divide-borde">
          {e.canales.map((c, i) => (
            <div key={i} className="grid gap-1 py-3.5 md:grid-cols-[200px_minmax(0,1fr)_190px] md:gap-5">
              <p className="text-[15px] font-medium">{c.canal}</p>
              <p className="text-[14.5px] leading-relaxed">{c.para}</p>
              <p className="text-[13px] text-medio md:text-right">{c.ritmo}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5 · De qué publicar. */}
      <section aria-label="De qué publicar" className={tarjeta}>
        <h2 className="text-[18px] font-medium">De qué publicar</h2>
        <p className="mt-1 text-[14px] text-medio">Son temas, no un calendario: alterna entre ellos y no te quedas sin ideas.</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {e.temas.map((t, i) => (
            <div key={i} className="rounded-[14px] p-4 shadow-[inset_0_0_0_1px_var(--color-borde)]">
              <p className="text-[15.5px] font-medium">{t.nombre}</p>
              <p className="mt-1 text-[14px] leading-relaxed text-medio">{t.idea}</p>
              {t.ejemplo && <p className="mt-3 text-[14px] leading-relaxed"><span className={sobre}>Por ejemplo: </span>{t.ejemplo}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* 6 · Qué hacer primero y cómo saber si funciona. */}
      <section aria-label="Tus primeros 30 días" className={tarjeta}>
        <h2 className="text-[18px] font-medium">Tus primeros 30 días</h2>
        <ol className="mt-3 grid gap-2">
          {e.primeros.map((p, i) => (
            <li key={i} className="flex items-start gap-3 text-[15px] leading-relaxed"><span aria-hidden className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-tinta text-[12px] font-medium text-white">{i + 1}</span>{p}</li>
          ))}
        </ol>
        {e.medir.length > 0 && (<>
          <p className={`${sobre} mt-6`}>Cómo sabrás si funciona</p>
          <ul className="mt-1.5 grid gap-1 text-[14.5px]">{e.medir.map((m, i) => <li key={i}>· {m}</li>)}</ul>
        </>)}
      </section>
    </div>
  );
}
