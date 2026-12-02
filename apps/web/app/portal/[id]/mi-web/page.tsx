// «Mi web» en el portal del cliente (sistema/98): cambia textos, fotos y su asistente; se publica al guardar.
import "@fontsource/instrument-serif/latin-400.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { leerTurnos, vigentes } from "@anonymo/pipeline";
import { existe, leerMiWeb, leerProyecto, leerVisitas, mesAnterior, mesDe, nombreDelMes, PLANES, resumenVisitas, revisarMiWeb, tokenValido, TOPE_IA_MES } from "@anonymo/pipeline";
import { InformeWeb } from "@/components/estudio/InformeWeb";
import { portalActivo, serif } from "@/lib/estudio";
import { traer } from "@/lib/nube";
import { EditorMiWeb } from "@/components/portal/EditorMiWeb";
import { ExtrasPlantilla } from "@/components/portal/EditorPlantilla";
import { TurnosPedidos } from "@/components/portal/TurnosPedidos";
import { EditorWeb } from "@/components/estudio/EditorWeb";
import { AlPublicar } from "@/components/estudio/AlPublicar";
import QR from "qrcode";
import { MarcoPanel, TituloVista, type VistaPanel } from "@/components/portal/MarcoPanel";
import { urlWeb } from "@/lib/web-unmake";
import { baseUrl } from "@/lib/base";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mi web — Unmake", robots: { index: false, follow: false } };

export default async function MiWeb({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ t?: string; ver?: string }> }) {
  const { id } = await params;
  const { t, ver } = await searchParams;
  if (!/^[a-z0-9-]+$/.test(id) || !portalActivo()) notFound();
  await traer(id);
  if (!existe(id) || !tokenValido(id, t)) notFound();
  const e = leerMiWeb(id);
  if (!e?.activa) notFound();
  const p = leerProyecto(id);
  const plan = PLANES[e.plan];
  const paginas = revisarMiWeb(id).map(({ pagina, editables, fotos, cambios }) => ({ pagina, editables, fotos, cambios }));
  const puedeDeshacer = e.historia.some((h) => h.antes);
  const mes = mesDe();
  const [datos, antes] = await Promise.all([leerVisitas(id, mes), leerVisitas(id, mesAnterior(mes))]);
  const informe = resumenVisitas(datos, Object.keys(antes.dias).length ? antes : undefined);
  // Pedir reseñas en Google (sistema/141): su enlace directo para dejar una reseña y un código QR para el mostrador.
  const resena = e.plantilla ? `https://search.google.com/local/writereview?placeid=${encodeURIComponent(e.plantilla.prospecto)}` : undefined;
  // Turnos bloqueados (sistema/151): los que pidieron desde su web, para liberarlos.
  const turnos = e.plantilla?.contenido.modulos?.turnos?.bloquear ? vigentes(await leerTurnos(id)) : undefined;
  const qr = resena ? await QR.toString(resena, { type: "svg", margin: 1, color: { dark: "#1a1816", light: "#ffffff" } }) : undefined;
  const sinRespuesta = [...(antes.sinRespuesta ?? []), ...(datos.sinRespuesta ?? [])];

  // Su web Unmake con plan que la cambia él mismo (sistema/155): el panel es una app con cuatro partes.
  if (plan.editaCliente && e.plantilla) {
    const w = e.plantilla;
    const direccion = urlWeb(e, id, await baseUrl());
    const partes: { id: VistaPanel; nombre: string; n?: number }[] = [
      { id: "inicio", nombre: "Inicio", n: turnos?.length || undefined },
      { id: "editar", nombre: "Editar" },
      ...(plan.asistente ? [{ id: "asistente" as const, nombre: "Asistente", n: sinRespuesta.length || undefined }] : []),
      ...(resena && qr ? [{ id: "resenas" as const, nombre: "Reseñas" }] : []),
    ];
    const vista: VistaPanel = partes.some((x) => x.id === ver) ? (ver as VistaPanel) : "inicio";
    const ir = (v: VistaPanel) => `/portal/${id}/mi-web?t=${encodeURIComponent(t!)}${v === "inicio" ? "" : `&ver=${v}`}`;
    const marco = { id, t: t!, vista, negocio: w.contenido.nombre || p.pedido.cliente, direccion, enLinea: !!e.activa, plan: { nombre: plan.nombre, precio: plan.precio }, partes };
    if (vista === "editar") return (
      <MarcoPanel {...marco}>
        <AlPublicar id={id} t={t!} v={e.actualizado} />
        {/* El editor ocupa todo el alto: su web al lado, publica de una vez (sistema/148). */}
        <section aria-label="Editar tu web" data-editor-cliente className="bg-[#fbfaf7] md:h-dvh">
          <EditorWeb id={id} t={t!} nivel="cliente" inicial={w} puedeDeshacerInicial={puedeDeshacer} />
        </section>
      </MarcoPanel>
    );
    const caja = "rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-6";
    return (
      <MarcoPanel {...marco}>
        <AlPublicar id={id} t={t!} v={e.actualizado} />
        <div className={`mx-auto grid gap-6 px-4 py-6 md:px-10 md:py-10 ${vista === "inicio" ? "max-w-[1080px]" : "max-w-[860px]"}`}>
          {vista === "inicio" && (<>
            <TituloVista titulo="Así va tu web." ayuda={`Tu web está ${e.activa ? "en línea" : "sin publicar"}. Aquí ves cómo le va y la cambias cuando quieras.`} />
            {/* Lo que te espera: primero lo que alguien está esperando de ti. */}
            {(turnos?.length || sinRespuesta.length || w.aviso) ? (
              <section aria-label="Lo que te espera" className="grid gap-3 md:grid-cols-3">
                {!!turnos?.length && <a href="#turnos" className={`${caja} flex flex-col gap-1 hover:shadow-[0_0_0_1px_rgba(26,24,22,.2)]`}><span className="text-[13px] text-suave">Turnos pedidos</span><span className="text-[28px] font-medium leading-none tabular-nums">{turnos.length}</span><span className="text-[13px] text-medio">Míralos abajo →</span></a>}
                {!!sinRespuesta.length && plan.asistente && <Link href={ir("asistente")} className={`${caja} flex flex-col gap-1 hover:shadow-[0_0_0_1px_rgba(26,24,22,.2)]`}><span className="text-[13px] text-suave">Preguntas sin responder</span><span className="text-[28px] font-medium leading-none tabular-nums">{sinRespuesta.length}</span><span className="text-[13px] text-medio">Enséñale a tu asistente →</span></Link>}
                {w.aviso && <Link href={ir("editar")} className={`${caja} flex flex-col gap-1 hover:shadow-[0_0_0_1px_rgba(26,24,22,.2)]`}><span className="text-[13px] text-suave">Aviso en tu web</span><span className="line-clamp-2 text-[16px] font-medium">«{w.aviso}»</span><span className="text-[13px] text-medio">Cambiarlo o quitarlo →</span></Link>}
              </section>
            ) : null}
            <section aria-label="Tu web este mes" data-informe-cliente className={caja}>
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-[17px] font-medium">Tu web en {nombreDelMes(mes)}</h2>
                <p className="text-[13px] text-suave">Quién la vio, quién te escribió y quién te llamó</p>
              </div>
              <InformeWeb mes={mes} datos={datos} r={informe} />
            </section>
            {turnos && <div id="turnos" className="scroll-mt-20"><TurnosPedidos id={id} t={t!} inicial={turnos} /></div>}
            {/* Lo que más se hace, a un toque. */}
            <section aria-label="Atajos" className="grid gap-3 sm:grid-cols-3">
              {[
                { v: "editar" as const, t: "Cambiar textos y fotos", d: "Lo ves en tu web antes de publicarlo." },
                ...(plan.asistente ? [{ v: "asistente" as const, t: "Enseñarle a tu asistente", d: "Responde a tus clientes a cualquier hora." }] : []),
                ...(resena && qr ? [{ v: "resenas" as const, t: "Pedir reseñas en Google", d: "Un enlace y un código para el mostrador." }] : []),
              ].map((a) => (
                <Link key={a.v} href={ir(a.v)} data-atajo={a.v} className={`${caja} group flex flex-col gap-1 transition hover:shadow-[0_0_0_1px_rgba(26,24,22,.2)]`}>
                  <span className="text-[15px] font-medium">{a.t} <span aria-hidden className="inline-block transition group-hover:translate-x-0.5">→</span></span>
                  <span className="text-[13px] text-medio">{a.d}</span>
                </Link>
              ))}
            </section>
          </>)}
          {vista === "asistente" && (<>
            <ExtrasPlantilla id={id} t={t!} inicial={w} asistente={plan.asistente ? e.asistente : undefined} sinRespuesta={sinRespuesta} solo="asistente" />
          </>)}
          {vista === "resenas" && resena && qr && (<>
            <TituloVista titulo="Reseñas en Google" ayuda="Son lo que más pesa para que Google y la IA te recomienden. Pídelas a tus clientes contentos." />
            <ExtrasPlantilla id={id} t={t!} inicial={w} resena={{ url: resena, qr }} solo="resenas" />
          </>)}
        </div>
      </MarcoPanel>
    );
  }

  return (
    <main className="min-h-dvh bg-[#f6f3ee] px-5 pb-24 pt-8 text-tinta md:px-10">
      <div className={`mx-auto ${e.plantilla && plan.editaCliente ? "max-w-[1400px]" : "max-w-3xl"}`}>
        <Link href={`/portal/${id}?t=${encodeURIComponent(t!)}`} className="inline-flex min-h-11 items-center text-[13px] text-medio hover:text-tinta">← {p.pedido.cliente}</Link>
        <h1 className={`${serif} mt-2 text-[clamp(38px,6vw,56px)] leading-none`}>Mi web</h1>
        <p className="mt-3 text-[15px] text-medio">Plan {plan.nombre}. {plan.editaCliente && e.plantilla ? "Cambia lo que quieras y míralo al instante en tu web. Nada sale hasta que toques «Publicar cambios»." : plan.editaCliente ? "Cambia lo que quieras: al guardar, se publica al instante. Si te equivocas, deshaces." : "Tu plan incluye cambios hechos por nosotros: escríbenos qué quieres cambiar y lo hacemos."}</p>
        <p className="mt-3"><a href={e.plantilla ? (e.dominio ? `https://${e.dominio}` : `/web/${id}`) : `/w/${id}/index.html`} target="_blank" rel="noopener" data-ver-web className="inline-flex min-h-11 items-center rounded-full bg-white px-5 text-[14px] shadow-[inset_0_0_0_1px_var(--color-borde)]">Ver mi web ↗</a></p>
        {/* En la web Unmake lo primero es cambiarla; el informe va después (sistema/139). */}
        {!e.plantilla && (
          <section aria-label="Tu web este mes" data-informe-cliente className="mt-8 rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-6">
          <h2 className="text-[17px] font-medium">Tu web en {nombreDelMes(mes)}</h2>
          <p className="mb-4 mt-1 text-[13.5px] text-medio">Cuántas personas la vieron y cuántas te escribieron o llamaron desde ella.</p>
          <InformeWeb mes={mes} datos={datos} r={informe} />
        </section>
        )}
        {/* Su web Unmake (sistema/139): cambia por partes lo que más se mueve; se publica al guardar. */}
        {plan.editaCliente && e.plantilla ? (
          <>
            {/* El editor con su web en vivo (sistema/148): cambia textos, fotos, precios y horario; publica de una vez. */}
            <section aria-label="Editar tu web" data-editor-cliente className="-mx-5 mt-8 overflow-clip bg-[#fbfaf7] shadow-[0_0_0_1px_rgba(26,24,22,.08)] md:mx-0">
              <EditorWeb id={id} t={t!} nivel="cliente" inicial={e.plantilla} puedeDeshacerInicial={puedeDeshacer} />
            </section>
            {turnos && <div className="mt-6"><TurnosPedidos id={id} t={t!} inicial={turnos} /></div>}
            <div className="mt-6">
              <ExtrasPlantilla id={id} t={t!} inicial={e.plantilla} resena={resena && qr ? { url: resena, qr } : undefined} asistente={plan.asistente ? e.asistente : undefined} sinRespuesta={[...(antes.sinRespuesta ?? []), ...(datos.sinRespuesta ?? [])]} />
            </div>
          </>
        ) : plan.editaCliente ? (
          <EditorMiWeb id={id} t={t!} paginas={paginas} puedeDeshacer={puedeDeshacer} asistente={plan.asistente ? e.asistente : undefined} conIA={plan.asistente === "ia"} sinRespuesta={[...(antes.sinRespuesta ?? []), ...(datos.sinRespuesta ?? [])]} usoIA={datos.ia ?? 0} topeIA={TOPE_IA_MES} />
        ) : (
          <section className="mt-8 rounded-[20px] bg-white p-6 shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
            <p className="text-[15px] font-medium">¿Quieres cambiarla tú mismo?</p>
            <p className="mt-1 text-[14px] text-medio">Con el plan {PLANES.autonomo.nombre} (USD {PLANES.autonomo.precio} al mes) cambias textos, fotos, horario y precios cuando quieras, y tu web tiene un asistente que responde las preguntas de tus clientes. Pídeselo a Jay o a Luna.</p>
          </section>
        )}
        {e.plantilla && (
        <section aria-label="Tu web este mes" data-informe-cliente className="mt-4 rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-6">
          <h2 className="text-[17px] font-medium">Tu web en {nombreDelMes(mes)}</h2>
          <p className="mb-4 mt-1 text-[13.5px] text-medio">Cuántas personas la vieron y cuántas te escribieron o llamaron desde ella.</p>
          <InformeWeb mes={mes} datos={datos} r={informe} />
        </section>
        )}
      </div>
    </main>
  );
}
