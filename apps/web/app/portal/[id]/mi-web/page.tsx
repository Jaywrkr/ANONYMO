// «Mi web» en el portal del cliente (sistema/98): cambia textos, fotos y su asistente; se publica al guardar.
import { cobroDe, conIva, datosTransferencia, diaBonito, dolaresMes } from "@anonymo/pipeline";
import { PagarMensualidad } from "@/components/portal/PagarMensualidad";
import "@fontsource/instrument-serif/latin-400.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { leerTurnos, opcionesDe, PLANTILLAS_MUESTRA, PALABRAS_RESERVA, leerVentas, pedidosDe, pedidosPara, recorridoDe, reservasPanel } from "@anonymo/pipeline";
import { existe, contenidoCompleto, leerContenido, leerEstrategia, estrategiaCompleta, leerMiWeb, leerProyecto, leerVisitas, mesAnterior, mesDe, nombreDelMes, ORDEN_PLANES, planCon, PLANES, resumenVisitas, revisarMiWeb, tokenValido, TOPE_IA_MES } from "@anonymo/pipeline";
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
import { InicioPanel } from "@/components/portal/InicioPanel";
import { PlanesCliente } from "@/components/portal/PlanesCliente";
import { Recorrido } from "@/components/portal/Recorrido";
import { LoHacemos } from "@/components/portal/LoHacemos";
import { EstrategiaCliente } from "@/components/portal/EstrategiaCliente";
import { BancoContenido } from "@/components/contenido/BancoContenido";
import { marcaBanco } from "@/lib/marca-contenido";
import { datosInicio } from "@/lib/inicio-panel";
import { urlWeb } from "@/lib/web-unmake";
import { baseUrl } from "@/lib/base";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mi web — Unmake", robots: { index: false, follow: false } };

export default async function MiWeb({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ t?: string; ver?: string; abrir?: string }> }) {
  const { id } = await params;
  const { t, ver, abrir } = await searchParams;
  // «Llévame ahí» de la ayuda (sistema/244): la parte del editor que se abre al entrar.
  const abrirAlEntrar = typeof abrir === "string" ? abrir.split(",").filter((x) => /^[a-z-]{2,30}$/.test(x)).slice(0, 4) : undefined;
  // «Lo hacemos por ti» (sistema/245): lo que puede pedir y lo que ya pidió y sigue abierto.
  const loHacemos = async (guia: boolean) => {
    const abiertos = pedidosDe(await leerVentas().catch(() => ({ actualizado: "", ventas: {} })), id).filter((v) => v.estado === "propuesta" || v.estado === "aceptada");
    return <LoHacemos id={id} t={t!} abrir={abrirAlEntrar?.[0]} items={pedidosPara(guia).map((x) => ({ id: x.id, nombre: x.nombre, para: x.para, texto: x.texto, cotiza: x.precio === undefined }))} pedidos={Object.fromEntries(abiertos.map((v) => [v.pedido!.item, v.pedido!.cuando]))} />;
  };
  const ayudaDe = (plan: (typeof PLANES)[keyof typeof PLANES]) => ({ trae: { asistente: !!plan.asistente, atencion: plan.atencion, modulo: plan.modulo }, viene: { asistente: PLANES[planCon("asistente")].nombre, atencion: PLANES[planCon("atencion")].nombre, modulo: PLANES[planCon("modulo")].nombre } });
  if (!/^[a-z0-9-]+$/.test(id) || !portalActivo()) notFound();
  await traer(id);
  if (!existe(id) || !tokenValido(id, t)) notFound();
  const e = leerMiWeb(id);
  // Los diseños de su rubro (sistema/248): si hay más de uno, elige él.
  const disenos = e?.plantilla ? opcionesDe(e.plantilla.contenido.rubro).map((x) => ({ id: x, nombre: PLANTILLAS_MUESTRA[x].nombre, deSuRubro: true })) : [];
  // Quien arma su web él mismo (sistema/243) entra a su guía antes de publicarla: siete pasos y, al final, su plan.
  if (e && !e.activa && e.autoservicio && e.plantilla) {
    const guia = `/portal/${id}/mi-web?t=${encodeURIComponent(t!)}`;
    if (ver === "editar") return (
      <main className="min-h-dvh bg-[#fbfaf7] text-tinta md:h-dvh" data-editor-cliente>
        <EditorWeb plantillas={disenos} id={id} t={t!} nivel="cliente" inicial={e.plantilla} puedeDeshacerInicial={e.historia.some((h) => h.antes)} borrador abrirAlEntrar={abrirAlEntrar} volver={{ href: guia, texto: "Volver a mi guía" }}
          modulos={PLANES[e.plan].modulo ? "si" : PLANES[planCon("modulo")].nombre} />
      </main>
    );
    if (ver === "pedir") return (
      <main className="min-h-dvh bg-[#f6f3ee] px-4 py-6 text-tinta md:px-10 md:py-10" data-pedir-guia>
        <div className="mx-auto grid max-w-[1080px] gap-6">
          <Link href={guia} className="inline-flex min-h-11 w-fit items-center rounded-full bg-white px-4 text-[14px] shadow-[inset_0_0_0_1px_rgba(26,24,22,.15)]">← Volver a mi guía</Link>
          <TituloVista titulo="Lo hacemos por ti" ayuda="Si prefieres no hacerlo tú. Cada cosa tiene su precio; pides, te mandamos la propuesta y tú decides." />
          {await loHacemos(true)}
        </div>
      </main>
    );
    const r = recorridoDe(e);
    return (
      <Recorrido id={id} t={t!} inicial={e.plantilla} pasos={r.pasos} ayuda={ayudaDe(PLANES[e.plan])} plan={e.plan} esperaPago={r.esperaPago} editar={`${guia}&ver=editar`}
        direccion={urlWeb(e, id, await baseUrl()).replace(/^https?:\/\//, "")} transferencia={datosTransferencia()}
        planes={ORDEN_PLANES.map((k) => ({ id: k, nombre: PLANES[k].nombre, hace: PLANES[k].hace, precio: dolaresMes(conIva(PLANES[k].precio)), incluye: PLANES[k].incluye, disponible: PLANES[k].disponible, modulo: PLANES[k].modulo }))} />
    );
  }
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
  const kReserva = e.plantilla?.contenido;
  const reservas = plan.modulo && kReserva?.modulos?.turnos?.bloquear ? reservasPanel(await leerTurnos(id), kReserva.modulos.turnos, kReserva.horario, kReserva.nombre) : undefined;
  const turnos = reservas?.turnos;
  const qr = resena ? await QR.toString(resena, { type: "svg", margin: 1, color: { dark: "#1a1816", light: "#ffffff" } }) : undefined;
  const sinRespuesta = [...(antes.sinRespuesta ?? []), ...(datos.sinRespuesta ?? [])];
  // Su estrategia (sistema/227): la ve cuando Jay o Luna deciden mostrársela, y solo si está completa.
  const est = leerEstrategia(id);
  const estrategia = est?.visible && estrategiaCompleta(est) ? est : undefined;
  // Su contenido (sistema/228): el banco de piezas para publicar, cuando Jay o Luna deciden mostrárselo.
  const banco = leerContenido(id);
  const contenido = e.plantilla && banco?.visible && contenidoCompleto(banco) ? banco : undefined;

  // Su web Unmake con plan que la cambia él mismo (sistema/155): el panel es una app con cuatro partes.
  if (plan.editaCliente && e.plantilla) {
    const w = e.plantilla;
    const direccion = urlWeb(e, id, await baseUrl());
    const partes: { id: VistaPanel; nombre: string; n?: number }[] = [
      { id: "inicio", nombre: "Inicio", n: turnos?.length || undefined },
      { id: "editar", nombre: "Editar" },
      ...(plan.asistente ? [{ id: "asistente" as const, nombre: "Asistente", n: sinRespuesta.length || undefined }] : []),
      ...(resena && qr && plan.atencion ? [{ id: "resenas" as const, nombre: "Reseñas" }] : []),
      ...(estrategia ? [{ id: "estrategia" as const, nombre: "Estrategia" }] : []),
      ...(contenido ? [{ id: "contenido" as const, nombre: "Contenido" }] : []),
    ];
    const vista: VistaPanel = ver === "plan" ? "plan" : ver === "pedir" ? "pedir" : partes.some((x) => x.id === ver) ? (ver as VistaPanel) : "inicio";
    const ir = (v: VistaPanel) => `/portal/${id}/mi-web?t=${encodeURIComponent(t!)}${v === "inicio" ? "" : `&ver=${v}`}`;
    const marco = { id, t: t!, vista, negocio: w.contenido.nombre || p.pedido.cliente, direccion, enLinea: !!e.activa, plan: { nombre: plan.nombre, precio: dolaresMes(conIva(plan.precio)) }, partes, ayuda: ayudaDe(plan) };
    if (vista === "editar") return (
      <MarcoPanel {...marco}>
        <AlPublicar id={id} t={t!} v={e.actualizado} />
        {/* El editor ocupa todo el alto: su web al lado, publica de una vez (sistema/148). */}
        <section aria-label="Editar tu web" data-editor-cliente className="bg-[#fbfaf7] md:h-dvh">
          <EditorWeb plantillas={disenos} id={id} t={t!} nivel="cliente" inicial={w} puedeDeshacerInicial={puedeDeshacer} abrirAlEntrar={abrirAlEntrar} modulos={plan.modulo ? "si" : PLANES[planCon("modulo")].nombre} />
        </section>
      </MarcoPanel>
    );
    return (
      <MarcoPanel {...marco}>
        <AlPublicar id={id} t={t!} v={e.actualizado} />
        <div className={`mx-auto grid gap-6 px-4 py-6 md:px-10 md:py-10 ${vista === "inicio" || vista === "contenido" || vista === "pedir" ? "max-w-[1080px]" : "max-w-[860px]"}`}>
          {vista === "inicio" && (<>
            <TituloVista titulo={`Hola, ${w.contenido.nombre || p.pedido.cliente}.`} ayuda={`Tu web está ${e.activa ? "en línea" : "sin publicar"} en ${direccion.replace(/^https?:\/\//, "")}. Así le va y lo que hacemos por ella.`} />
            {/* La mensualidad (sistema/159): 5 días antes de su fecha o si está pendiente, con la cuenta y el botón del comprobante. */}
            {(() => {
              const hoy = process.env.CUIDADO_AHORA ? new Date(process.env.CUIDADO_AHORA) : new Date();
              const c = cobroDe(e, hoy, 5) ?? (e.comprobante ? cobroDe(e, hoy, 40) : undefined);
              if (!c) return null;
              const debe = c.atraso > 0;
              return <PagarMensualidad id={id} t={t!} monto={dolaresMes(c.total)} datos={datosTransferencia()} enviado={!!e.comprobante}
                titulo={debe ? "Tu mensualidad está pendiente" : "Tu próxima mensualidad"}
                detalle={`Plan ${plan.nombre} · ${debe ? `desde el ${diaBonito(c.vence)}` : c.atraso === 0 ? "vence hoy" : `vence el ${diaBonito(c.vence)}`}${c.meses.length > 1 ? ` · ${c.meses.length} meses de USD ${dolaresMes(conIva(plan.precio))}` : ""}`} />;
            })()}
            <InicioPanel {...await datosInicio({ id, t: t!, e, w, plan, datos, informe, mes, sinRespuesta: sinRespuesta.length, turnos: turnos?.length ?? 0, direccion, ir: { editar: ir("editar"), asistente: plan.asistente ? ir("asistente") : undefined, resenas: resena && qr && plan.atencion ? ir("resenas") : undefined, plan: ir("plan") , pedir: ir("pedir") } })} sube={plan.atencion ? undefined : PLANES[planCon("atencion")].nombre} />
            {turnos && <div id="turnos" className="scroll-mt-20"><TurnosPedidos id={id} t={t!} inicial={turnos} mas={reservas} titulo={PALABRAS_RESERVA[e.plantilla?.contenido.modulos?.turnos?.tipo ?? "cita"].pedidos} /></div>}
          </>)}
          {vista === "asistente" && (<>
            <ExtrasPlantilla id={id} t={t!} inicial={w} asistente={plan.asistente ? e.asistente : undefined} sinRespuesta={sinRespuesta} solo="asistente" pro={plan.asistente === "ia"} />
          </>)}
          {vista === "plan" && (<>
            <TituloVista titulo="Tu plan" ayuda="Cuatro planes; cada uno trae lo del anterior. Lo cambias tú cuando quieras y el precio nuevo corre desde tu próxima mensualidad." />
            <PlanesCliente id={id} t={t!} actual={e.plan} planes={ORDEN_PLANES.map((k) => ({ id: k, nombre: PLANES[k].nombre, hace: PLANES[k].hace, precio: dolaresMes(conIva(PLANES[k].precio)), incluye: PLANES[k].incluye, disponible: PLANES[k].disponible }))} />
          </>)}
          {vista === "pedir" && (<>
            <TituloVista titulo="Lo hacemos por ti" ayuda="Si prefieres no hacerlo tú. Cada cosa tiene su precio; pides, te mandamos la propuesta y tú decides. Los precios no incluyen IVA." />
            {await loHacemos(false)}
          </>)}
          {vista === "estrategia" && estrategia && (<>
            <TituloVista titulo="Tu estrategia" ayuda={`Lo que ${estrategia.negocio} tiene que decir, a quién y dónde. La armamos con lo que sabemos de tu negocio: si algo no te suena, escríbenos y lo corregimos.`} />
            <EstrategiaCliente e={estrategia} />
          </>)}
          {vista === "contenido" && contenido && (<>
            <TituloVista titulo="Tu contenido" ayuda="Piezas listas para tus redes, hechas con tu estrategia, tus colores y tu letra. Abre una, guarda la imagen y copia su texto." />
            <BancoContenido id={id} t={t!} inicial={contenido.piezas} fotos={contenido.fotos} marca={marcaBanco(w.contenido, direccion)} />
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
        <p className="mt-3 text-[15px] text-medio">Plan {plan.nombre}. {plan.editaCliente && e.plantilla ? "Cambia lo que quieras y míralo al instante en tu web. Nada sale hasta que toques «Publicar cambios»." : "Cambia lo que quieras: al guardar, se publica al instante. Si te equivocas, deshaces."}</p>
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
              <EditorWeb plantillas={disenos} id={id} t={t!} nivel="cliente" inicial={e.plantilla} puedeDeshacerInicial={puedeDeshacer} />
            </section>
            {turnos && <div className="mt-6"><TurnosPedidos id={id} t={t!} inicial={turnos} mas={reservas} titulo={PALABRAS_RESERVA[e.plantilla?.contenido.modulos?.turnos?.tipo ?? "cita"].pedidos} /></div>}
            <div className="mt-6">
              <ExtrasPlantilla id={id} t={t!} inicial={e.plantilla} resena={resena && qr ? { url: resena, qr } : undefined} asistente={plan.asistente ? e.asistente : undefined} sinRespuesta={[...(antes.sinRespuesta ?? []), ...(datos.sinRespuesta ?? [])]} pro={plan.asistente === "ia"} />
            </div>
          </>
        ) : (
          <EditorMiWeb id={id} t={t!} paginas={paginas} puedeDeshacer={puedeDeshacer} asistente={plan.asistente ? e.asistente : undefined} conIA={plan.asistente === "ia"} sinRespuesta={[...(antes.sinRespuesta ?? []), ...(datos.sinRespuesta ?? [])]} usoIA={datos.ia ?? 0} topeIA={TOPE_IA_MES} />
        )}
        {estrategia && (
          <section aria-label="Tu estrategia" className="mt-6">
            <h2 className="mb-3 text-[20px] font-medium">Tu estrategia</h2>
            <EstrategiaCliente e={estrategia} />
          </section>
        )}
        {contenido && e.plantilla && (
          <section aria-label="Tu contenido" className="mt-6">
            <h2 className="mb-3 text-[20px] font-medium">Tu contenido</h2>
            <BancoContenido id={id} t={t!} inicial={contenido.piezas} fotos={contenido.fotos} marca={marcaBanco(e.plantilla.contenido, urlWeb(e, id, await baseUrl()))} />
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
