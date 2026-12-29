// Casos (sistema/231): los que ya están en la web de Unmake, los borradores y los trabajos terminados que todavía no
// tienen caso. Cada trabajo terminado deja su borrador; Jay o Luna lo corrigen, confirman el permiso del cliente y
// sale el código para sumarlo a la web. Publicar es una rama web/NN: aquí no se publica nada.
import Link from "next/link";
import { casoCompleto, casosDelEstudio, codigoCaso } from "@anonymo/pipeline";
import { exigirEstudio, titulo } from "@/lib/estudio";
import { traerTodo } from "@/lib/nube";
import { CASOS } from "@/lib/casos";
import { CopiarTexto } from "@/components/estudio/CopiarTexto";
import { accionCaso } from "./acciones";
import { Seccion } from "@/components/estudio/Seccion";

export const dynamic = "force-dynamic";
export const maxDuration = 120;
export const metadata = { title: "Casos — Estudio", robots: { index: false } };

const tarjeta = "rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-6";
const btn = "inline-flex min-h-11 items-center justify-center px-5 text-[14px]";
const borde = "bg-white shadow-[inset_0_0_0_1px_var(--color-borde)]";
const caja = "mt-1.5 w-full rounded-[12px] bg-[#f6f3ee] px-3.5 py-3 text-[14.5px] leading-relaxed outline-none focus:shadow-[inset_0_0_0_1.5px_var(--color-tinta)]";
const luz = (l: readonly [string, string]) => ({ background: `linear-gradient(135deg, ${l[0]}, ${l[1]})` });

export default async function CasosEstudio({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string; caso?: string }> }) {
  await exigirEstudio();
  await traerTodo();
  const { ok, error, caso } = await searchParams;
  const todos = casosDelEstudio();
  const abierto = caso ? todos.find((x) => x.id === caso && x.caso) : undefined;
  const borradores = todos.filter((x) => x.caso);
  const sinCaso = todos.filter((x) => !x.caso);
  const c = abierto?.caso;
  const yaPublicado = c ? CASOS.some((p) => p.slug === c.slug) : false;
  return (
    <>
      <Seccion de="empresa" actual="casos" />
    <div data-casos-estudio className="px-5 pb-24 pt-7 md:px-10 md:pt-9">
      {abierto && <Link href="/estudio/casos" className={`${btn} min-h-10 ${borde} px-4 text-[13px]`}>← Casos</Link>}
      <h1 className={`${titulo} mt-4`}>{abierto ? `Caso de ${abierto.cliente}` : "Casos"}</h1>
      {!abierto && <p className="mt-2 max-w-2xl text-[15px] text-medio">Lo que Unmake muestra. Cada trabajo terminado deja un borrador; ustedes lo corrigen y deciden si sale.</p>}
      {(ok || error) && <p role={error ? "alert" : "status"} className={`mt-4 text-[14px] ${error ? "text-[#a33a0b]" : "text-[#17714a]"}`}>{error ?? ok}</p>}

      {abierto && c ? (
        <div className="mt-5 grid max-w-[1080px] gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
          <form action={accionCaso} className={`${tarjeta} grid gap-5`} data-form-caso>
            <input type="hidden" name="id" value={abierto.id} />
            <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_120px]">
              <label className="block"><span className="text-[14px] font-medium">Nombre</span><span className="ml-2 text-[12.5px] text-suave">Una barra | marca dónde empieza la cursiva.</span><input name="nombre" defaultValue={`${c.a}|${c.b}`} className={caja} /></label>
              <label className="block"><span className="text-[14px] font-medium">Año</span><input name="anio" defaultValue={c.anio} inputMode="numeric" className={caja} /></label>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <label className="block"><span className="text-[14px] font-medium">Qué se hizo</span><span className="ml-2 text-[12.5px] text-suave">Separado por comas.</span><input name="servicios" defaultValue={c.servicios.join(", ")} className={caja} /></label>
              <label className="block"><span className="text-[14px] font-medium">Rubro y país</span><input name="sector" defaultValue={c.sector} className={caja} /></label>
            </div>
            <label className="block"><span className="text-[14px] font-medium">El texto del caso</span><span className="ml-2 text-[12.5px] text-suave">Dos o tres frases. Sin cifras que no sean ciertas.</span><textarea name="texto" defaultValue={c.texto} rows={5} className={caja} /></label>
            <div className="grid gap-5 md:grid-cols-2">
              <label className="block"><span className="text-[14px] font-medium">Su web</span><span className="ml-2 text-[12.5px] text-suave">Si está en línea.</span><input name="web" defaultValue={c.web ?? ""} placeholder="https://" className={caja} /></label>
              <label className="block"><span className="text-[14px] font-medium">Dirección del caso</span><span className="ml-2 text-[12.5px] text-suave">unmake.studio/casos/…</span><input name="slug" defaultValue={c.slug} className={caja} /></label>
            </div>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-[12px] bg-[#f6f3ee] px-4 py-3 text-[14.5px]"><input type="checkbox" name="permiso" value="si" defaultChecked={c.permiso} data-permiso className="h-5 w-5 accent-[#1a1816]" />El cliente autorizó mostrar su trabajo</label>
            <div className="flex flex-wrap items-center gap-2">
              <button name="accion" value="guardar" data-guardar-caso data-trabajando="Guardando…" className={`${btn} ${borde}`}>Guardar</button>
              {c.estado === "listo"
                ? <button name="accion" value="borrador" data-volver-borrador data-trabajando="Cambiando…" className={`${btn} ${borde}`}>Volver a borrador</button>
                : <button name="accion" value="listo" data-caso-listo data-trabajando="Guardando…" className={`${btn} bg-tinta font-medium text-white`}>Dejarlo listo para publicar</button>}
              <button name="accion" value="armar" data-rearmar-caso data-trabajando="Armando…" className={`${btn} ${borde}`}>Volver a armarlo</button>
            </div>
          </form>
          <aside className="grid content-start gap-4">
            {/* Cómo se va a ver en la portada: su nombre partido y su luz. */}
            <div data-vista-caso className="overflow-hidden rounded-[20px] p-6 text-white" style={luz(c.luz)}>
              <p className="text-[12.5px] opacity-80">{c.anio} · {c.sector}</p>
              <p className="mt-10 text-[40px] leading-none tracking-[-0.02em]">{c.a}<em className="font-serif">{c.b}</em></p>
              <p className="mt-4 text-[13px] opacity-90">{c.servicios.join(" · ")}</p>
            </div>
            <div className={tarjeta}>
              <p className="flex items-center gap-2 text-[14px] font-medium"><i className={`h-2 w-2 rounded-full ${yaPublicado ? "bg-[#17714a]" : c.estado === "listo" ? "bg-[#17714a]" : "bg-[#c7811b]"}`} /><span data-estado-caso>{yaPublicado ? "Ya está en la web" : c.estado === "listo" ? "Listo para publicar" : "Borrador"}</span></p>
              {c.estado === "listo" && !yaPublicado ? (<>
                <p className="mt-2 text-[13.5px] leading-relaxed text-medio">Para que salga en unmake.studio: copia el código, pide una rama <code className="text-[12.5px]">web/NN</code> y pon su imagen de portada en <code className="text-[12.5px]">public/trabajo/{c.slug}.webp</code>. Nada se publica desde aquí.</p>
                <div className="mt-4"><CopiarTexto texto={codigoCaso(c)} etiqueta="Copiar el código del caso" className={`${btn} bg-tinta font-medium text-white`} /></div>
              </>) : !yaPublicado && <p className="mt-2 text-[13.5px] leading-relaxed text-medio">{casoCompleto(c) ? (c.permiso ? "Está completo. Déjalo listo cuando el texto te convenza." : "Está completo. Falta confirmar el permiso del cliente.") : "Le faltan partes: nombre, qué se hizo, rubro y un texto de al menos dos frases."}</p>}
            </div>
          </aside>
        </div>
      ) : (<>
        {sinCaso.length > 0 && (
          <section aria-label="Trabajos terminados sin caso" className="mt-7 max-w-5xl">
            <h2 className="text-[13px] text-suave">Terminados, todavía sin caso</h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {sinCaso.map((x) => (
                <li key={x.id} data-sin-caso={x.id} className={`${tarjeta} flex items-center justify-between gap-3 !p-4`}>
                  <p className="min-w-0 truncate text-[15px] font-medium">{x.cliente}</p>
                  <form action={accionCaso}><input type="hidden" name="id" value={x.id} /><button name="accion" value="armar" data-armar-caso data-trabajando="Armando…" className={`${btn} bg-tinta font-medium text-white`}>Armar su caso</button></form>
                </li>
              ))}
            </ul>
          </section>
        )}
        {borradores.length > 0 && (
          <section aria-label="Borradores" className="mt-7 max-w-5xl">
            <h2 className="text-[13px] text-suave">Borradores y listos</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {borradores.map((x) => (
                <li key={x.id}>
                  <Link href={`/estudio/casos?caso=${x.id}`} data-borrador={x.id} className="block overflow-hidden rounded-[20px] bg-white shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
                    <span className="block h-24" style={luz(x.caso!.luz)} />
                    <span className="block p-4"><span className="block text-[16px] font-medium">{x.caso!.a}{x.caso!.b}</span><span className="mt-1 flex items-center gap-2 text-[13px] text-medio"><i className={`h-2 w-2 rounded-full ${x.caso!.estado === "listo" ? "bg-[#17714a]" : "bg-[#c7811b]"}`} />{CASOS.some((p) => p.slug === x.caso!.slug) ? "En la web" : x.caso!.estado === "listo" ? "Listo para publicar" : "Borrador"}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section aria-label="En la web" className="mt-7 max-w-5xl">
          <h2 className="text-[13px] text-suave">En unmake.studio · {CASOS.length}</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CASOS.map((p) => (
              <li key={p.slug}>
                <a href={`/casos/${p.slug}`} target="_blank" rel="noreferrer" data-publicado={p.slug} className="block overflow-hidden rounded-[20px] bg-white shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
                  <span className="block h-24" style={luz(p.luz)} />
                  <span className="block p-4"><span className="block text-[16px] font-medium">{p.a}{p.b}</span><span className="mt-1 block text-[13px] text-medio">{p.servicios.join(" · ")}</span></span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </>)}
    </div>
    </>
  );
}
