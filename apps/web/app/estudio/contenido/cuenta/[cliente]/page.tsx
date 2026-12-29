// El proyecto de contenido de un cliente (sistema/258). No tiene final: es un ciclo. Arriba, cuántos días hay listos
// por delante; abajo, cada cuánto publica y cómo van este mes y el que viene. Un solo botón dice qué toca ahora.
import Link from "next/link";
import { notFound } from "next/navigation";
import { DIAS_PUBLICACION, META_BANCO, fechasDelMes, leerFichas, textoBanco, textoFrecuencia, type PlanMes } from "@anonymo/pipeline";
import { boton, botonLleno, exigirEstudio, titulo } from "@/lib/estudio";
import { cicloDe, hrefSigue } from "@/lib/ciclo";
import { Seccion } from "@/components/estudio/Seccion";
import { LeyendaBanco, TiraBanco } from "@/components/estudio/contenido/TiraBanco";
import { Frecuencia } from "@/components/estudio/contenido/Frecuencia";

export const dynamic = "force-dynamic";
export const metadata = { title: "Proyecto de contenido — Estudio", robots: { index: false } };

const caja = "bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-6";
const DIA = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
const diaCorto = (f: string) => { const d = new Date(`${f}T12:00:00Z`); return `${DIA[(d.getUTCDay() + 6) % 7]} ${d.getUTCDate()}`; };

function Mes({ p, cliente, actual }: { p: PlanMes; cliente: string; actual: boolean }) {
  const pct = (n: number) => `${p.armadas ? (n / p.armadas) * 100 : 0}%`;
  return (
    <section data-plan-mes={p.mes} data-armado={p.id ? "si" : "no"} className={caja}>
      <p className="text-[13px] text-suave">{actual ? "Este mes" : "El mes que viene"}</p>
      <h2 className="mt-1 text-[21px] font-medium capitalize">{p.nombre}</h2>
      {p.id ? (
        <>
          <p className="mt-4 text-[15px]"><span className="text-[28px] font-medium tabular-nums leading-none">{p.aprobadas}</span><span className="text-medio"> de {p.armadas} piezas listas</span></p>
          <p aria-hidden className="mt-3 flex h-2 bg-[#efeae2]">
            <span className="bg-tinta" style={{ width: pct(p.aprobadas) }} /><span className="bg-urgente" style={{ width: pct(p.cambios) }} />
          </p>
          <p className="mt-3 min-h-5 text-[13.5px] text-medio">
            {[p.porRevisar ? `${p.porRevisar} por revisar` : "", p.cambios ? `${p.cambios} con cambio pedido` : "", !actual && p.armadas !== p.necesarias ? `con la frecuencia de hoy serían ${p.necesarias}` : ""].filter(Boolean).join(" · ") || "Nada pendiente."}
          </p>
          <Link href={`/estudio/contenido/${p.id}`} data-abrir-mes className={`${boton} mt-5`}>Abrir {p.nombre}</Link>
        </>
      ) : (
        <>
          <p className="mt-4 text-[15px]"><span className="text-[28px] font-medium tabular-nums leading-none">{p.necesarias}</span><span className="text-medio"> piezas pide este mes</span></p>
          <p aria-hidden className="mt-3 h-2 shadow-[inset_0_0_0_1px_var(--color-linea)] [background-image:repeating-linear-gradient(135deg,transparent_0_5px,rgba(26,24,22,.07)_5px_6px)]" />
          <p className="mt-3 min-h-5 text-[13.5px] text-medio">Todavía no está armado.</p>
          <Link href={`/estudio/contenido?cliente=${cliente}&mes=${p.mes}#armar`} data-armar-este className={`${boton} mt-5`}>Armar {p.nombre}</Link>
        </>
      )}
    </section>
  );
}

export default async function Pagina({ params }: { params: Promise<{ cliente: string }> }) {
  await exigirEstudio();
  const { cliente } = await params;
  if (!/^[a-z0-9][a-z0-9-]{0,60}$/.test(cliente)) notFound();
  const c = await cicloDe(cliente);
  if (!c) notFound();
  const conFicha = !!(await leerFichas().catch(() => ({ fichas: {} as Record<string, unknown> }))).fichas[cliente];
  const [este, viene] = c.plan;
  const piezasPor = Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [n, fechasDelMes(viene.mes, textoFrecuencia(n)).length]));
  const tono = c.nivel === "bien" ? "text-tinta" : "text-[#b8420f]";
  return (
    <div data-proyecto-contenido={c.cliente} data-nivel={c.nivel}>
      <Seccion de="proyectos" actual="contenido" />
      <div className="px-5 pb-24 pt-6 md:px-10 md:pt-8">
        <div className="max-w-[1080px]">
          <p><Link href="/estudio/proyectos?tipo=contenido" className="inline-flex min-h-10 items-center bg-white px-4 text-[13px] font-medium shadow-[inset_0_0_0_1px_var(--color-borde)]">← Proyectos de contenido</Link></p>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
            <div className="min-w-0">
              <h1 className={titulo}>{c.nombre}.</h1>
              <p className="mt-1 text-[15px] text-medio">Contenido en {c.canales} · {textoFrecuencia(c.veces).toLowerCase()}</p>
            </div>
            {c.sigue.que === "nada"
              ? <p data-sigue="nada" className="inline-flex min-h-11 items-center gap-2 bg-[#e6f6ee] px-4 text-[14px] text-[#17714a]">{c.sigue.texto}</p>
              : <Link href={hrefSigue(c)} data-sigue={c.sigue.que} className={botonLleno}>{c.sigue.texto}</Link>}
          </div>

          <section data-banco className={`${caja} mt-7`}>
            <div className="grid gap-x-10 gap-y-5 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)] md:items-end">
              <div>
                <p className="text-[13px] text-suave">Banco</p>
                <p className={`mt-1 flex items-baseline gap-2 ${tono}`}><span data-dias-banco className="text-[64px] font-medium tabular-nums leading-[.95] tracking-[-0.02em] md:text-[76px]">{c.banco.dias}</span><span className="text-[17px]">{c.banco.dias === 1 ? "día cubierto" : "días cubiertos"}</span></p>
                <p className="mt-2 text-[14px] text-medio" data-texto-banco>
                  {c.nivel === "vacio" ? "No hay ninguna publicación lista por delante." : `${c.banco.piezas} ${c.banco.piezas === 1 ? "publicación lista" : "publicaciones listas"}, hasta el ${diaCorto(c.banco.hasta!)}.`}
                  {c.banco.corte ? ` La del ${diaCorto(c.banco.corte)} todavía no.` : ""}
                </p>
              </div>
              <div className="min-w-0">
                <TiraBanco tira={c.tira} />
                <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                  <LeyendaBanco />
                  <p className="text-[12.5px] text-suave">Se busca tener siempre {META_BANCO} días o más.</p>
                </div>
              </div>
            </div>
            <span className="sr-only">{textoBanco(c)}</span>
          </section>

          <div className="mt-2 grid gap-2 md:grid-cols-3">
            <section data-cada-cuanto className={caja}>
              <p className="text-[13px] text-suave">Cada cuánto publica</p>
              <h2 className="sr-only">Frecuencia</h2>
              <div className="mt-3">
                {conFicha
                  ? <Frecuencia cliente={c.cliente} veces={c.veces} diasPor={DIAS_PUBLICACION} piezasPor={piezasPor} mes={viene.nombre} />
                  : <><p className="text-[21px] font-medium">{textoFrecuencia(c.veces)}</p><p className="mt-2 text-[13.5px] text-medio">Para cambiarla, este cliente necesita su ficha.</p><Link href="/estudio/clientes" className={`${boton} mt-4`}>Ir a Clientes</Link></>}
              </div>
            </section>
            <Mes p={este} cliente={c.cliente} actual />
            <Mes p={viene} cliente={c.cliente} actual={false} />
          </div>

          <p className="mt-6 flex flex-wrap gap-2">
            <Link href={`/estudio/cliente/${c.cliente}`} className={boton}>Ficha y dirección de {c.nombre}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
