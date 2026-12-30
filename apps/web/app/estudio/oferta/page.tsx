// La oferta de Unmake (sistema/229): todo lo que la agencia vende, con alcance, precio y tiempo, en una pantalla.
// Sirve para cotizar sin inventar: cada servicio se copia listo para pegarlo en un mensaje o una propuesta.
import Link from "next/link";
import { leerProspectos, OFERTA, pedidosPara, PLANES, ORDEN_PLANES, SERVICIOS_OFERTA, precio, precioServicio, textoServicio, SECTORES, planesDeRubro, negocioDe, textoPlanes } from "@anonymo/pipeline";
import { PlanesPorRubro } from "@/components/estudio/PlanesPorRubro";
import { exigirEstudio, titulo } from "@/lib/estudio";
import { CopiarTexto } from "@/components/estudio/CopiarTexto";
import { EnlaceEmpezar } from "@/components/estudio/EnlaceEmpezar";
import { Autoservicio } from "@/components/estudio/Autoservicio";
import { baseUrl } from "@/lib/base";
import { Seccion } from "@/components/estudio/Seccion";

export const dynamic = "force-dynamic";
export const metadata = { title: "La oferta — Estudio", robots: { index: false } };

const tarjeta = "rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-6";
const lista = (xs: readonly string[]) => <ul className="mt-1.5 grid gap-1 text-[14px] leading-snug text-medio">{xs.map((x) => <li key={x} className="flex gap-2"><span aria-hidden className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-suave" />{x}</li>)}</ul>;

export default async function OfertaEstudio() {
  await exigirEstudio();
  const base = await baseUrl();
  const prospectos = await leerProspectos().catch(() => undefined);
  const empezar = prospectos?.empezar;
  return (
    <>
      <Seccion de="empresa" actual="oferta" />
    <div data-oferta-estudio className="px-5 pb-24 pt-7 md:px-10 md:pt-9">
      <h1 className={`${titulo} mt-4`}>La oferta</h1>
      <p className="mt-2 max-w-2xl text-[15px] text-medio">Lo que vende Unmake, con precio y alcance. Los precios van sin IVA. Para cambiar un precio o lo que incluye, pídeselo a Claude: se cambia en un solo lugar.</p>

      {/* De un vistazo: nombre y precio de cada cosa. */}
      <ul aria-label="Precios" className="mt-6 flex max-w-5xl flex-wrap gap-2">
        {SERVICIOS_OFERTA.map((s) => <li key={s.id}><a href={`#${s.id}`} className="inline-flex min-h-10 items-center gap-2 bg-white px-4 text-[14px] shadow-[inset_0_0_0_1px_var(--color-borde)]"><span className="font-medium">{s.nombre}</span><span className="tabular-nums text-medio">{s.precio === undefined ? "a cotizar" : `${s.precio}${s.cobro === "al mes" ? "/mes" : s.cobro === "por pieza" ? " c/u" : ""}`}</span></a></li>)}
      </ul>

      <div className="mt-6 grid max-w-5xl gap-4 lg:grid-cols-2">
        {SERVICIOS_OFERTA.map((s) => (
          <section key={s.id} id={s.id} data-servicio={s.id} aria-label={s.nombre} className={`${tarjeta} scroll-mt-6`}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2 className="text-[20px] font-medium">{s.nombre}</h2>
              <p data-precio className="text-[17px] font-medium tabular-nums">{precioServicio(s)}</p>
            </div>
            <p className="mt-1 text-[14.5px] text-medio">{s.para}</p>
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-suave">
              {s.dias && <span>{s.dias} días hábiles</span>}
              {s.rondas && <span>{s.rondas} {s.rondas === 1 ? "ronda" : "rondas"} de cambios</span>}
              <span>Lo lleva {s.responsable === "jay" ? "Jay" : "Luna"}</span>
            </p>
            {/* En el celular el detalle se abre al tocar (sistema/241): ocho servicios enteros eran seis pantallas de alto. */}
            <details className="group mt-3 lg:hidden" data-detalle-servicio>
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between bg-[#f6f3ee] px-3 text-[13.5px]">Qué recibe, qué necesitamos y qué no incluye<span aria-hidden className="text-suave transition group-open:rotate-45">+</span></summary>
              <p className="mt-4 text-[13px] font-medium">Qué recibe</p>{lista(s.entrega)}
              <p className="mt-4 text-[13px] font-medium">Qué necesitamos</p>{lista(s.necesita)}
              {s.noIncluye.length > 0 && (<><p className="mt-4 text-[13px] font-medium">No incluye</p>{lista(s.noIncluye)}</>)}
            </details>
            <div className="hidden lg:block">
              <p className="mt-4 text-[13px] font-medium">Qué recibe</p>{lista(s.entrega)}
              <p className="mt-4 text-[13px] font-medium">Qué necesitamos</p>{lista(s.necesita)}
              {s.noIncluye.length > 0 && (<><p className="mt-4 text-[13px] font-medium">No incluye</p>{lista(s.noIncluye)}</>)}
            </div>
            <div className="mt-5 flex flex-wrap gap-2"><Link href={`/estudio/ventas/nueva?servicio=${s.id}`} data-vender-servicio={s.id} className="inline-flex min-h-11 items-center bg-tinta px-5 text-[14px] font-medium text-white">Vender este servicio</Link><CopiarTexto texto={textoServicio(s)} etiqueta="Copiar para enviar" className="inline-flex min-h-11 items-center bg-white px-5 text-[14px] font-medium shadow-[inset_0_0_0_1px_var(--color-borde)]" /></div>
          </section>
        ))}
      </div>

      <section aria-label="Planes mensuales de la web" className={`${tarjeta} mt-4 max-w-5xl`}>
        <h2 className="text-[17px] font-medium">Planes mensuales de la web</h2>
        <p className="mt-1 text-[14px] text-medio">Cuatro planes, todos de autoservicio: el cliente cambia su web y su plan él mismo. Cada uno trae lo del anterior. Ninguno incluye trabajo nuestro: eso se vende aparte, en Ventas.</p>
        <ul className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4" data-planes-oferta>
          {ORDEN_PLANES.map((id, i) => <li key={id} data-plan-oferta={id} className={`rounded-[14px] bg-[#f6f3ee] p-4 ${PLANES[id].disponible ? "" : "opacity-70"}`}><p className="text-[12.5px] text-medio">La web {PLANES[id].hace}</p><p className="flex items-baseline justify-between gap-2"><span className="text-[17px] font-medium">{PLANES[id].nombre}</span><span className="tabular-nums">{precio(PLANES[id].precio)}</span></p><div aria-hidden className="mt-2 grid grid-cols-4 gap-1">{ORDEN_PLANES.map((_, k) => <i key={k} className={`h-1.5 ${k <= i ? "bg-tinta" : "bg-[#e3ddd3]"}`} />)}</div>{!PLANES[id].disponible && <p className="mt-2 text-[12.5px] text-[#a33a0b]">Todavía no se vende: falta el cobro en línea.</p>}{lista(PLANES[id].incluye)}</li>)}
        </ul>
      </section>

      {/* Los planes, dichos para cada rubro (sistema/253): para vender con las palabras del negocio. */}
      <section aria-label="Planes por rubro" className={`${tarjeta} mt-4 max-w-5xl`}>
        <h2 className="text-[17px] font-medium">Planes por rubro</h2>
        <p className="mt-1 mb-4 text-[14px] text-medio">Los mismos cuatro planes, explicados para cada tipo de negocio. Es lo que el cliente lee en su guía y en su panel.</p>
        <PlanesPorRubro rubros={SECTORES.map((s) => ({ rubro: s.rubro, nombre: s.nombre, negocio: negocioDe(s.rubro), planes: planesDeRubro(s.rubro).map((p) => ({ id: p.id, nombre: p.nombre, hace: p.hace, paraTi: p.paraTi, precio: p.precio, disponible: p.disponible })), texto: textoPlanes(s.rubro, s.nombre) }))} />
      </section>

      {/* Cómo se vende la web (sistema/255): conversar primero, o que el negocio lo haga solo. */}
      <section aria-label="Cómo se vende la web" className={`${tarjeta} mt-4 max-w-5xl`}>
        <h2 className="text-[17px] font-medium">Qué pasa cuando un negocio toca «La quiero»</h2>
        <p className="mb-4 mt-1 text-[14px] text-medio">Vale para todas las muestras, desde ahora.</p>
        <Autoservicio inicial={!!prospectos?.autoservicio} />
      </section>

      {/* «Empieza tu web» (sistema/248): el enlace para que un negocio arme su web sin muestra. */}
      <section aria-label="Empieza tu web" className={`${tarjeta} mt-4 max-w-5xl`} data-empezar-oferta>
        <h2 className="text-[20px] font-medium">Enlace «Empieza tu web»</h2>
        <p className="mt-1 max-w-2xl text-[14.5px] text-medio">Con este enlace un negocio arma su web él solo, sin que le manden una muestra: pone su nombre, su rubro y su WhatsApp, y entra a su guía. Nace apagado. Compártelo donde quieras; no está en la web pública. Para pedir un enlace perdido, el cliente entra a <span className="tabular-nums text-tinta">{base.replace(/^https?:\/\//, "")}/mi-panel</span>.</p>
        <div className="mt-4"><EnlaceEmpezar inicial={empezar ? { activo: empezar.activo, enlace: `${base}/empezar/${empezar.codigo}` } : undefined} /></div>
      </section>

      {/* «Lo hacemos por ti» (sistema/245): lo que un cliente puede pedir desde su panel. Ningún plan lo incluye. */}
      <section aria-label="Lo hacemos por ti" className={`${tarjeta} mt-4 max-w-5xl`} data-lo-hacemos-oferta>
        <h2 className="text-[18px] font-medium">Lo hacemos por ti</h2>
        <p className="mt-1 max-w-2xl text-[14px] text-medio">Lo que el cliente puede pedir desde su panel cuando prefiere no hacerlo él. Entra a Ventas como un pedido y le respondes tú. Los marcados «por confirmar» son precios de arranque: falta que los confirmen.</p>
        <ul className="mt-4 grid gap-x-8 md:grid-cols-2">
          {[...new Map([...pedidosPara(true), ...pedidosPara(false)].map((x) => [x.id, x])).values()].map((x) => (
            <li key={x.id} data-pedible-oferta={x.id} className="flex items-baseline justify-between gap-4 border-t border-borde py-3 text-[14.5px]">
              <span className="min-w-0"><span className="block font-medium">{x.nombre}</span><span className="block text-[13px] text-medio">{x.para}</span></span>
              <span className="shrink-0 text-right tabular-nums">{x.texto}{x.propuesta && <span className="block text-[12px] text-[#a33a0b]">por confirmar</span>}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
    </>
  );
}
