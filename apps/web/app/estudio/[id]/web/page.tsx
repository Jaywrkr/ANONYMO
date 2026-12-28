import Link from "next/link";
import {ControlCalidad} from "@/components/estudio/ControlCalidad";
import { notFound } from "next/navigation";
import { agentePorId } from "@anonymo/agentes";
import { archivosSitio, leerContenido, leerEstrategia, cobroDe, cuentaWeb, diaBonito, faltaParaIA, listarArchivos, leerProspectos, PLANTILLAS_MUESTRA, leerArchivoSitio, existe, leerEntrega, leerMiWeb, leerVisitas, mesDe, resumenVisitas, leerProyecto, ORDEN_PLANES, PLANES, versionesSitio, type TareaId } from "@anonymo/pipeline";
import { mesAnterior, preguntasDeAyuda, recorridoDe } from "@anonymo/pipeline";
import { accionDominio, accionGoogle, accionMensajeResuelto, accionNuevoEnlace, accionWebDeMuestra, accionWebEnVivo } from "./acciones";
import { CobroProyecto, type DatosCobro } from "@/components/estudio/CobroProyecto";
import { traer } from "@/lib/nube";
import { TurnosPedidos } from "@/components/portal/TurnosPedidos";
import { leerTurnos, PALABRAS_RESERVA, reservasPanel } from "@anonymo/pipeline";
import { baseUrl } from "@/lib/base";
import { urlWeb } from "@/lib/web-unmake";
import { AlPublicar } from "@/components/estudio/AlPublicar";
import { vercelConectado } from "@/lib/vercel-dominios";
import { idFicha } from "@anonymo/pipeline";
import { espacio } from "@/lib/espacio";
import { exigirEstudio, serif, titulo } from "@/lib/estudio";
import { urlSitio } from "@/lib/sitio";
import { VistaWeb } from "@/components/estudio/VistaWeb";
import { extrasDe } from "@/components/muestra/pro/bloques";
import { Cara, hace } from "@/components/estudio/piezas";

export const dynamic = "force-dynamic";
export const metadata = { title: "La web — Estudio", robots: { index: false } };

// La web del cliente funcionando (sistema/42): cada versión que entregó el constructor, en escritorio, tablet o celular.
export default async function Web({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ v?: string; ok?: string; error?: string }> }) {
  await exigirEstudio();
  const { id } = await params;
  if (!/^[a-z0-9_-]+$/.test(id)) notFound();
  await traer(id);
  if (!existe(id)) notFound();
  const p = leerProyecto(id);
  const versiones = versionesSitio(id);
  const { v: vCruda, ok, error } = await searchParams;
  const vivo = leerMiWeb(id);
  // La web Unmake (sistema/138): si el proyecto viene de una muestra, su web es esa plantilla con sus datos.
  const plantilla = vivo?.plantilla;
  // Secciones del rubro con datos de ejemplo (precios, horarios) que siguen a la vista.
  const deEjemplo = plantilla ? extrasDe(plantilla.contenido).filter((e) => e.ejemplo && "nota" in e.x && e.x.nota && !plantilla.contenido.secciones?.ocultas?.some((o) => o === e.id || o === "rubro")).map((e) => e.x.titulo) : [];
  // El negocio del que salió (sistema/176): para sus cobros y, si todavía no hay web, para crearla desde su muestra.
  const prospecto = await leerProspectos().then((l) => Object.values(l.prospectos).find((x) => x.proyecto === id), () => undefined);
  // ¿Su dominio ya muestra su web? (sistema/141). Se pregunta a su dominio, con poco tiempo de espera.
  const conectado = plantilla && vivo?.dominio ? await fetch(`https://${vivo.dominio}/llms.txt`, { signal: AbortSignal.timeout(4000), cache: "no-store" }).then(async (r) => r.ok && (await r.text()).startsWith(`# ${plantilla.contenido.nombre}`), () => false) : false;
  const porConfirmar = plantilla ? [
    !plantilla.contenido.horarioReal && "el horario (es de ejemplo)",
    !plantilla.contenido.propia && "los servicios (son de ejemplo para su rubro)",
    !plantilla.fotos.some((f) => f.includes("/fotos/")) && "las fotos (son de ejemplo)",
    !plantilla.contenido.telefono && "su WhatsApp (no lo tenemos: los botones no llevan a ningún lado)",
    (plantilla.contenido.modulos?.catalogo?.ejemplo || plantilla.contenido.modulos?.cotizador?.ejemplo) && "los precios del catálogo o del cotizador (son de ejemplo: cámbialos en el editor o quita el módulo si no tomó el plan Pro)",
    plantilla.contenido.modulos?.turnos?.ejemplo && (plantilla.contenido.modulos.turnos.tipo === "estadia" ? "sus habitaciones (son de ejemplo: cámbialas en el editor)" : "los días y las horas de sus clases (son de ejemplo: cámbialos en el editor)"),
  ].filter(Boolean) as string[] : [];
  // Turnos bloqueados (sistema/151): los pedidos desde su web, con «Liberar».
  const reservas = plantilla?.contenido.modulos?.turnos?.bloquear ? reservasPanel(await leerTurnos(id), plantilla.contenido.modulos.turnos, plantilla.contenido.horario, plantilla.contenido.nombre) : undefined;
  const turnos = reservas?.turnos;
  const [mesAhora, mesAntes] = vivo ? await Promise.all([leerVisitas(id, mesDe()), leerVisitas(id, mesAnterior(mesDe()))]) : [undefined, undefined];
  const esteMes = mesAhora ? resumenVisitas(mesAhora) : undefined;
  // Lo que preguntó en la ayuda de su panel (sistema/244): dice qué no se entiende solo.
  const ayuda = mesAhora && mesAntes ? preguntasDeAyuda(mesAhora, mesAntes).slice(0, 8) : [];
  const v = versiones.includes(Number(vCruda)) ? Number(vCruda) : versiones[0];
  const tarea = (p.plan.tareas.find((t) => t.endsWith(".vector")) ?? "4.vector") as TareaId;
  const e = leerEntrega(id, tarea, v);
  const a = agentePorId("vector")!;
  const archivos = v ? archivosSitio(id, v) : [];
  const paginas = archivos.filter((x) => x.ruta.endsWith(".html")).map((x) => x.ruta);
  const base = v ? urlSitio(id, v, "").replace(/\/$/, "") : "";
  const base0 = await baseUrl();
  // Su dirección pública (sistema/143): su dominio, o <id>.unmake.studio en línea.
  const direccion = urlWeb({ dominio: vivo?.dominio }, id, base0);
  // Lista para Google y para la IA (sistema/137): lo que le falta a esta versión, revisado en sus archivos.
  const textos = Object.fromEntries(archivos.filter((x) => /\.(html|txt|xml|json)$/i.test(x.ruta)).map((x) => [x.ruta, leerArchivoSitio(id, v!, x.ruta)?.toString() ?? ""]));
  const faltaIA = v ? faltaParaIA(textos) : [];

  // Su dominio propio (sistema/141): un paso por acción, con su enlace. Se usa en las dos vistas.
  const DOMINIO = vivo?.activa ? (
    <section id="dominio" aria-label="Su dominio" data-dominio className="scroll-mt-6 rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
              <p className="text-[15px] font-medium">Su dominio</p>
              {vivo.dominio ? (
                <p className="mt-1 text-[13.5px] text-medio"><span className="font-medium text-tinta">{vivo.dominio}</span> · {conectado ? <span className="text-[#17714a]">conectado: ya muestra su web</span> : <span className="text-[#8a5a00]">todavía no muestra su web</span>}</p>
              ) : <p className="mt-1 text-[13.5px] text-medio">Mientras no tenga dominio propio, su web vive en <a href={direccion} target="_blank" rel="noopener" data-direccion-web className="underline underline-offset-2">{direccion.replace(/^https?:\/\//, "")}</a>.</p>}
              <form action={accionDominio} className="mt-3 flex max-w-xl flex-wrap items-center gap-2">
                <input type="hidden" name="id" value={id} />
                <label className="sr-only" htmlFor="campo-dominio">Dominio</label>
                <input id="campo-dominio" name="dominio" defaultValue={vivo.dominio ?? ""} placeholder={`${(plantilla?.contenido.nombre ?? p.pedido.cliente).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "")}.com`} className="min-h-11 min-w-0 flex-1 basis-[200px] rounded-full bg-[#f1ede6] px-4 text-[14px] outline-none" />
                <button name="accion" value="poner" data-trabajando="Guardando el dominio…" className="inline-flex min-h-11 items-center rounded-full bg-tinta px-5 text-[13px] font-medium text-white">Usar este dominio</button>
                {vivo.dominio && <button name="accion" value="quitar" data-trabajando="Quitando el dominio…" className="inline-flex min-h-11 items-center rounded-full px-4 text-[13px] text-[#a33a0b]">Quitar</button>}
              </form>
              {vivo.dominio && !conectado && (
                <ol data-pasos-dominio className="mt-4 grid gap-2 text-[13.5px]">
                  <li>1. Compra o renueva <b className="font-medium">{vivo.dominio}</b> a nombre del cliente (en Vercel o donde lo tenga): <a href="https://vercel.com/domains" target="_blank" rel="noopener" className="ml-1 inline-flex min-h-9 items-center bg-white px-3 text-[13px] shadow-[inset_0_0_0_1px_var(--color-borde)]">Abrir Vercel Dominios ↗</a></li>
                  {/* Con la clave de Vercel el sistema lo agrega solo al proyecto (sistema/157): ese paso desaparece. */}
                  {!vercelConectado() && <li>2. Agrégalo al proyecto anonymo, junto con <b className="font-medium">www.{vivo.dominio}</b>: <a href="https://vercel.com/jaywrkr-1498s-projects/anonymo/settings/domains" target="_blank" rel="noopener" className="ml-1 inline-flex min-h-9 items-center bg-white px-3 text-[13px] shadow-[inset_0_0_0_1px_var(--color-borde)]">Abrir dominios del proyecto ↗</a></li>}
                  <li>{vercelConectado() ? 2 : 3}. Si lo compraste en Vercel, ya está: salta al último paso. Si está en otro proveedor, pon un registro A de {vivo.dominio} a 76.76.21.21.</li>
                  <li>{vercelConectado() ? 3 : 4}. En el mismo proveedor, pon un CNAME de www a cname.vercel-dns.com.</li>
                  <li>{vercelConectado() ? 4 : 5}. Vuelve a esta página: cuando diga «conectado», su web ya está en su dominio (puede tardar unos minutos).</li>
                </ol>
              )}
              {/* Google (sistema/161): con dominio propio, Search Console puede pedir una etiqueta para verificarlo. */}
              {vivo.dominio && (
                <form id="google" action={accionGoogle} data-google-verificacion className="mt-4 grid max-w-xl scroll-mt-6 gap-2 border-t border-borde pt-4">
                  <input type="hidden" name="id" value={id} />
                  <label htmlFor="campo-google" className="text-[13.5px]">Etiqueta de Google <span className="text-medio">(si Search Console la pide para verificar {vivo.dominio})</span></label>
                  <div className="flex flex-wrap gap-2">
                    <input id="campo-google" name="codigo" defaultValue={vivo.googleVerificacion ?? ""} placeholder='<meta name="google-site-verification" content="…" />' className="min-h-11 min-w-0 flex-1 basis-[240px] rounded-full bg-[#f1ede6] px-4 font-mono text-[12.5px] outline-none" />
                    <button data-trabajando="Guardando…" className="inline-flex min-h-11 items-center rounded-full bg-tinta px-5 text-[13px] font-medium text-white">Guardar</button>
                  </div>
                </form>
              )}
            </section>
  ) : null;

  // Una web Unmake (sistema/153): una sola pantalla ordenada como se trabaja — en qué estado está, los tres accesos de
  // todos los días (editar, su panel, sus números), lo que falta confirmar, turnos y dominio, y su web al final.
  if (plantilla) {
    const plan = vivo ? PLANES[vivo.plan] : undefined;
    const panel = vivo?.activa && p.portal ? `${base0}/portal/${id}/mi-web?t=${p.portal.token}` : undefined;
    const wa = (plantilla.contenido.telefono ?? "").replace(/\D/g, "").replace(/^0/, "593");
    const msgPanel = `Hola, ya está lista tu web: ${direccion}\n\nDesde aquí la cambias tú mismo desde el celular (fotos, servicios, horario y avisos): ${panel}\n\nGuárdalo en tu pantalla de inicio para tenerlo a mano.`;
    const tarjeta = "rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-6";
    const etiqueta = "text-[12px] text-suave";
    // Botones que se entienden (sistema/176): nada de enlaces sueltos; cada acción es un botón con su nombre.
    const btnBorde = "inline-flex min-h-11 items-center justify-center gap-2 bg-white px-5 text-[14px] shadow-[inset_0_0_0_1px_var(--color-borde)] transition hover:shadow-[inset_0_0_0_1px_var(--color-tinta)]";
    // Cobros: lo de la web (anticipo y saldo) y la mensualidad, en una línea.
    const cuenta = prospecto ? cuentaWeb(prospecto) : undefined;
    const mes = vivo ? cobroDe(vivo) : undefined;
    const cobro: DatosCobro | undefined = cuenta ? {
      prospecto: prospecto!.id,
      pagado: cuenta.pagado,
      total: cuenta.total,
      ...(cuenta.faltaAnticipo > 0.009 ? { falta: { concepto: "anticipo" as const, monto: cuenta.faltaAnticipo } } : cuenta.faltaSaldo > 0.009 ? { falta: { concepto: "saldo" as const, monto: cuenta.faltaSaldo } } : {}),
      ...(mes && mes.atraso >= 0 ? { mensualidad: { meses: mes.meses, total: mes.total, atrasada: mes.atraso > 0, texto: mes.atraso > 0 ? `${mes.meses.length} ${mes.meses.length === 1 ? "mes" : "meses"} atrasada${mes.meses.length === 1 ? "" : "s"} (USD ${mes.total.toFixed(2).replace(".", ",")})` : `vence hoy (USD ${mes.total.toFixed(2).replace(".", ",")})` } } : {}),
      ...(mes && mes.atraso < 0 ? { proxima: diaBonito(mes.vence) } : {}),
    } : undefined;
    // Lo que el cliente escribió desde su panel y lo que ya se resolvió.
    const mensajes = p.pendientesCliente ?? [];
    const resueltos = [...(p.notasCliente ?? [])].reverse().slice(0, 3);
    const archivosProyecto = listarArchivos(id);
    const fechaCorta = (iso: string) => new Date(iso).toLocaleString("es-EC", { timeZone: "America/Guayaquil", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false });
    return (
      <div data-su-web className="px-5 pb-20 pt-7 md:px-10 md:pt-9">
        {vivo && <AlPublicar id={id} v={vivo.actualizado} />}
        <Link href={`/estudio/cliente/${p.pedido.ficha ?? idFicha(p.pedido.cliente)}`} data-ir-ficha className={`${btnBorde} min-h-10 px-4 text-[13px]`}>
          <i className="h-2.5 w-2.5 rounded-[3px]" style={{ background: espacio(id, p.marca).punto }} /> ← Ficha de {p.pedido.cliente}
        </Link>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <p className={etiqueta}>Su web · plantilla «{PLANTILLAS_MUESTRA[plantilla.contenido.plantilla].nombre}»</p>
            <h1 className={`${titulo} mt-1`}>{plantilla.contenido.nombre}</h1>
          </div>
          <p data-estado-web className={`inline-flex min-h-9 items-center gap-2 px-3 text-[13px] ${vivo?.activa ? "bg-[#e6f6ee] text-[#17714a]" : "bg-[#fff1d6] text-[#8a5a00]"}`}>
            <i className={`h-2 w-2 rounded-full ${vivo?.activa ? "bg-[#17714a]" : "bg-[#c7811b]"}`} />{vivo?.activa ? "En línea" : vivo?.autoservicio ? `La arma el negocio: ${recorridoDe(vivo).hechos} de ${recorridoDe(vivo).total} pasos` : "Borrador: solo la ven ustedes"}
          </p>
        </div>

        {/* 1 · Estado: dónde vive, qué plan tiene y los botones de encender, cambiar plan o apagar. */}
        <section id="en-vivo" aria-label="Su web en vivo" data-en-vivo className={`mt-5 scroll-mt-6 ${tarjeta}`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-[1_1_320px]">
              {vivo?.activa ? (
                <>
                  <p className={etiqueta}>Su dirección</p>
                  <p className="mt-0.5 truncate text-[18px] font-medium">{direccion.replace(/^https?:\/\//, "")}</p>
                  <p className="mt-1 text-[13.5px] text-medio">Plan {plan!.nombre} · USD {plan!.precio} al mes · la web {plan!.hace}; él la cambia desde su panel</p>
                </>
              ) : (
                <>
                  <p className="text-[15px] font-medium">Todavía no está en línea</p>
                  <p className="mt-1 max-w-xl text-[13.5px] text-medio">Al ponerla en vivo queda en su dirección pública y le llega su panel. Nada sale hasta que toques el botón.</p>
                </>
              )}
            </div>
            <form action={accionWebEnVivo} className="flex flex-wrap items-center gap-2">
              <input type="hidden" name="id" value={id} />
              {vivo?.activa && <a href={direccion} target="_blank" rel="noopener" data-ver-en-vivo className="inline-flex min-h-11 items-center justify-center bg-white px-5 text-[14px] font-medium shadow-[inset_0_0_0_1px_var(--color-tinta)]">Ver su web ↗</a>}
              <label className="sr-only" htmlFor="plan-web">Plan mensual</label>
              <select id="plan-web" name="plan" defaultValue={vivo?.plan ?? "atencion"} key={vivo?.plan} className="min-h-11 rounded-full bg-[#f1ede6] px-4 text-[13px]">
                {ORDEN_PLANES.map((k) => <option key={k} value={k} disabled={!PLANES[k].disponible}>{PLANES[k].nombre} · USD {PLANES[k].precio}/mes{PLANES[k].disponible ? "" : " · pronto"}</option>)}
              </select>
              {vivo?.activa ? (
                <>
                  <button name="accion" value="plan" data-trabajando="Cambiando el plan…" className="inline-flex min-h-11 items-center rounded-full bg-[#f1ede6] px-4 text-[13px]">Cambiar plan</button>
                  <button name="accion" value="apagar" data-trabajando="Sacando de línea…" className="inline-flex min-h-11 items-center bg-white px-4 text-[13px] text-[#a33a0b] shadow-[inset_0_0_0_1px_#e8c4b4]">Sacar de línea</button>
                </>
              ) : (
                <button name="accion" value="activar" data-trabajando="Poniendo en vivo…" className="inline-flex min-h-11 items-center rounded-full bg-tinta px-5 text-[13px] font-medium text-white">Poner en vivo</button>
              )}
            </form>
          </div>
          {(ok || error) && <p role={error ? "alert" : "status"} className={`mt-3 text-[13.5px] ${error ? "text-[#a33a0b]" : "text-[#17714a]"}`}>{error ?? ok}</p>}
        </section>

        {/* 1b · Cobros (sistema/176): si pagó la web y si está al día con la mensualidad, con el botón para anotar el pago. */}
        {cobro && <div className="mt-4"><CobroProyecto id={id} d={cobro} /></div>}

        {/* Lo que sigue de ejemplo (sistema/194): precios u horarios que no son suyos no deberían quedar en su web en vivo. */}
        {deEjemplo.length > 0 && (
          <p data-de-ejemplo className="mt-4 rounded-[14px] bg-[#fdf0dc] px-4 py-3 text-[13.5px] text-[#8a4a06]">
            Sigue{deEjemplo.length === 1 ? "" : "n"} de ejemplo: <b className="font-medium">{deEjemplo.join(", ")}</b>. Que el cliente ponga lo suyo desde su panel, cámbialo tú en el editor o escóndela{deEjemplo.length === 1 ? "" : "s"}.
          </p>
        )}

        {/* 1c · Su estrategia (sistema/227): se arma con lo que se sabe del negocio; ustedes deciden cuándo la ve. */}
        {(() => { const est = leerEstrategia(id); return (
          <section aria-label="Su estrategia" data-su-estrategia className={`mt-4 flex flex-wrap items-center justify-between gap-4 ${tarjeta}`}>
            <div className="max-w-xl">
              <p className="text-[15px] font-medium">Su estrategia</p>
              <p className="mt-1 text-[13.5px] text-medio">{est ? `${est.esencia} ${est.visible ? "El cliente la ve en su panel." : "Todavía solo la ven ustedes."}` : "Qué vende de verdad, a quién le habla, qué decir, dónde y qué hacer primero. Se arma sola con lo que ya sabemos de su negocio."}</p>
            </div>
            <Link href={`/estudio/${id}/web/estrategia`} data-ir-estrategia className={`${btnBorde} ${est ? "" : "!bg-tinta !text-white"}`}>{est ? "Abrir su estrategia" : "Armar su estrategia"}</Link>
          </section>
        ); })()}

        {/* 1d · Su contenido (sistema/228): el banco de piezas que sale de su estrategia. */}
        {(() => { const est = leerEstrategia(id); const banco = leerContenido(id); const pub = banco?.piezas.filter((x) => x.publicada).length ?? 0; return (
          <section aria-label="Su contenido" data-su-contenido className={`mt-4 flex flex-wrap items-center justify-between gap-4 ${tarjeta}`}>
            <div className="max-w-xl">
              <p className="text-[15px] font-medium">Su contenido</p>
              <p className="mt-1 text-[13.5px] text-medio">{banco ? `${banco.piezas.length} piezas con sus colores y su letra. ${banco.visible ? `El cliente las ve en su panel${pub ? ` y ya publicó ${pub}` : ""}.` : "Todavía solo las ven ustedes."}` : est ? "Su banco de piezas para redes: sale de su estrategia y se dibuja con sus colores y su letra." : "Sale de su estrategia: ármala primero."}</p>
            </div>
            {(est || banco) && <Link href={`/estudio/${id}/web/contenido`} data-ir-contenido className={`${btnBorde} ${banco ? "" : "!bg-tinta !text-white"}`}>{banco ? "Abrir su contenido" : "Armar su contenido"}</Link>}
          </section>
        ); })()}

        {/* 2 · Lo de todos los días: editarla, su panel y sus números. */}
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <section aria-label="Editar su web" className="flex flex-col justify-between gap-5 rounded-[20px] bg-tinta p-5 text-white md:p-6">
            <div>
              <p className="text-[15px] font-medium">Editar su web</p>
              <p className="mt-1 text-[13.5px] text-white/70">Secciones, textos, fotos, módulos y plantilla, con su web al lado.</p>
            </div>
            <Link href={`/estudio/${id}/web/editar`} data-abrir-editor className="inline-flex min-h-11 items-center justify-center bg-white px-5 text-[14px] font-medium text-tinta">Abrir el editor</Link>
          </section>
          <section aria-label="Su panel" className={`flex flex-col justify-between gap-5 ${tarjeta}`}>
            <div>
              <p className="text-[15px] font-medium">Su panel</p>
              <p className="mt-1 text-[13.5px] text-medio">{panel ? "Él cambia su web desde el celular. Mándaselo una vez y que lo guarde." : "Le llega cuando su web esté en línea."}</p>
            </div>
            {panel && (
              <p data-panel-cliente className="grid gap-2">
                {wa.length >= 11 && <a href={`https://wa.me/${wa}?text=${encodeURIComponent(msgPanel)}`} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center justify-center bg-[#25d366] px-5 text-[14px] font-medium text-black">Mandarle su panel por WhatsApp</a>}
                <a href={`/portal/${id}/mi-web?t=${p.portal!.token}`} target="_blank" rel="noopener" className={btnBorde}>Abrir su panel (como lo ve él) ↗</a>
              </p>
            )}
            {/* Enlace nuevo (sistema/164): el enlace es su llave; si lo pierde o lo reenvía, se cambia y el viejo no sirve. */}
            {panel && (
              <details id="panel" data-nuevo-enlace className="scroll-mt-6 text-[13px]">
                <summary className={`${btnBorde} w-full cursor-pointer list-none text-medio [&::-webkit-details-marker]:hidden`}>¿Perdió el enlace o lo reenvió?</summary>
                <form action={accionNuevoEnlace} className="mt-1 grid gap-2">
                  <input type="hidden" name="id" value={id} />
                  <p className="text-medio">Le das un enlace nuevo y el anterior deja de servir. Después, mándale el nuevo.</p>
                  <button data-trabajando="Cambiando el enlace…" className="inline-flex min-h-11 w-fit items-center bg-white px-4 text-[13px] text-[#a33a0b] shadow-[inset_0_0_0_1px_var(--color-borde)]">Darle un enlace nuevo</button>
                </form>
              </details>
            )}
          </section>
          <section aria-label="Sus números" className={`flex flex-col justify-between gap-5 ${tarjeta}`}>
            <div>
              <p className="text-[15px] font-medium">Este mes</p>
              <p className="mt-2 flex items-baseline gap-2"><span className={`${serif} text-[44px] leading-none tabular-nums`}>{esteMes?.visita ?? 0}</span><span className="text-[13.5px] text-medio">{esteMes?.visita === 1 ? "visita" : "visitas"}</span></p>
              <p className="mt-1 text-[13.5px] text-medio">{esteMes?.whatsapp ?? 0} por WhatsApp · {esteMes?.llamada ?? 0} llamadas</p>
            </div>
            {vivo && esteMes && <Link href={`/estudio/${id}/web/informe`} data-ir-informe className={btnBorde}><span className="sr-only">Este mes: {esteMes.visita} {esteMes.visita === 1 ? "visita" : "visitas"} · {esteMes.whatsapp} por WhatsApp · {esteMes.llamada} llamadas. </span>Ver el informe del mes</Link>}
          </section>
        </div>

        {ayuda.length > 0 && (
          <section aria-label="Lo que preguntó en la ayuda" data-preguntas-ayuda className="mt-4 rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-6">
            <p className="text-[15px] font-medium">Lo que preguntó en la ayuda de su panel</p>
            <p className="mt-0.5 text-[13px] text-medio">Solo lo que no encontró a la primera. Si algo se repite, falta explicarlo mejor.</p>
            <ul className="mt-3 grid gap-2 text-[14px]">
              {ayuda.map((x, i) => <li key={`${x.dia}-${i}`} className="grid gap-x-3 md:grid-cols-[minmax(0,1fr)_auto]"><span>«{x.q}»</span><span className="text-[13px] text-medio">{x.titulo ? `→ ${x.titulo}` : "Sin respuesta en la ayuda"} · {x.dia.slice(8, 10)}/{x.dia.slice(5, 7)}</span></li>)}
            </ul>
          </section>
        )}

        {/* 3 · Lo que falta confirmar con el cliente: una lista, no un párrafo. */}
        {porConfirmar.length > 0 && (
          <section aria-label="Por confirmar" data-por-confirmar className="mt-4 rounded-[20px] bg-[#fff6e3] p-5 text-[#6b4700] md:p-6">
            <p className="text-[15px] font-medium">{vivo?.activa ? "Confirma con el cliente" : "Antes de ponerla en vivo, confirma con el cliente"}</p>
            <ul className="mt-3 grid gap-2 text-[14px]">
              {porConfirmar.map((x) => <li key={x} className="flex gap-3"><span aria-hidden className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-[#c7811b]" />{x.charAt(0).toUpperCase() + x.slice(1)}</li>)}
            </ul>
          </section>
        )}

        {/* 3b · El cliente (sistema/176): lo que escribió desde su panel, para responderle o darlo por resuelto, y su WhatsApp. */}
        <section id="cliente" aria-label="El cliente" data-cliente-web className={`mt-4 scroll-mt-6 ${tarjeta}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-[15px] font-medium">El cliente{mensajes.length > 0 && <span className="inline-flex h-6 min-w-6 items-center justify-center bg-urgente px-2 text-[12px] font-medium text-white">{mensajes.length} por responder</span>}</p>
            {wa.length >= 11 && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener" data-whatsapp-cliente className="inline-flex min-h-11 items-center justify-center bg-[#25d366] px-5 text-[14px] font-medium text-black">Escribirle por WhatsApp</a>}
          </div>
          {mensajes.length === 0 ? (
            <p className="mt-2 text-[13.5px] text-medio">Cuando te escriba desde su panel, aparece aquí para que le respondas.</p>
          ) : (
            <ul className="mt-4 grid gap-3">
              {mensajes.map((m) => (
                <li key={m.fecha} data-mensaje-cliente className="grid gap-3 bg-[#faf7f2] p-4">
                  <div>
                    <p className="text-[12px] text-suave">{fechaCorta(m.fecha)} · desde su panel</p>
                    <p className="mt-1 text-[15px] leading-relaxed">{m.texto}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {wa.length >= 11 && <a href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hola, vi tu mensaje: «${m.texto.slice(0, 140)}». `)}`} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center justify-center bg-[#25d366] px-4 text-[14px] font-medium text-black">Responder por WhatsApp</a>}
                    <Link href={`/estudio/${id}/web/editar`} className={btnBorde}>Cambiarlo en el editor</Link>
                    <form action={accionMensajeResuelto}>
                      <input type="hidden" name="id" value={id} /><input type="hidden" name="fecha" value={m.fecha} />
                      <button data-trabajando="Guardando…" data-resuelto className="inline-flex min-h-11 items-center justify-center bg-tinta px-4 text-[14px] font-medium text-white">Ya lo resolví</button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {resueltos.length > 0 && (
            <details className="mt-4">
              <summary className={`${btnBorde} w-fit cursor-pointer list-none text-medio [&::-webkit-details-marker]:hidden`}>Lo que ya se habló ({p.notasCliente!.length})</summary>
              <ul className="mt-3 grid gap-2 text-[13.5px]">{resueltos.map((n) => <li key={n.fecha} className="text-medio"><span className="text-suave">{fechaCorta(n.fecha)}</span> · {n.texto}</li>)}</ul>
            </details>
          )}
        </section>

        {/* 4 · Turnos pedidos y su dominio, lado a lado. */}
        {(turnos || vivo?.activa) && (
          <div className={`mt-4 grid items-start gap-4 ${turnos && vivo?.activa ? "lg:grid-cols-2" : ""}`}>
            {turnos && <TurnosPedidos id={id} inicial={turnos} mas={reservas} tu={false} titulo={PALABRAS_RESERVA[plantilla?.contenido.modulos?.turnos?.tipo ?? "cita"].pedidos} />}
            {vivo?.activa && DOMINIO}
          </div>
        )}

        {/* 5 · Su web, en celular y en computadora. */}
        <section aria-label="Su web Unmake" data-web-plantilla className="mt-8">
          <div className="mb-3 flex items-end justify-between gap-3">
            <p className="text-[15px] font-medium">Así se ve</p>
            <a href={`/web/${id}`} target="_blank" rel="noopener" data-abrir-web className={btnBorde}>Abrirla en otra pestaña ↗</a>
          </div>
          <div className="grid items-start gap-4 lg:grid-cols-[390px_minmax(0,1fr)]">
            <iframe key={`c-${vivo?.actualizado}`} src={`/web/${id}`} title="Su web en celular" loading="lazy" className="h-[760px] w-full max-w-[390px] rounded-[24px] border-0 bg-white shadow-[0_0_0_6px_#1a1816]" />
            <iframe key={`e-${vivo?.actualizado}`} src={`/web/${id}`} title="Su web en escritorio" loading="lazy" className="hidden h-[760px] w-full rounded-[14px] border-0 bg-white shadow-[0_0_0_1px_rgba(26,24,22,.1)] lg:block" />
          </div>
        </section>

        <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
          {vivo && vivo.historia.length > 0 ? (
            <details><summary className={`${btnBorde} cursor-pointer list-none text-medio [&::-webkit-details-marker]:hidden`}>Lo último que cambió en su web</summary>
              <ul className="mt-1 grid gap-1 text-[13px] text-medio">{[...vivo.historia].reverse().slice(0, 8).map((h, i) => <li key={i}>{new Date(h.cuando).toLocaleString("es-EC", { timeZone: "America/Guayaquil", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false })} · {h.quien === "cliente" ? "El cliente" : h.quien === "luna" ? "Luna" : "Jay"}: {h.que}</li>)}</ul>
            </details>
          ) : <span />}
          {/* Archivos que subieron (sistema/176): solo si hay; el logo y las fotos se cambian en el editor. */}
          {archivosProyecto.length > 0 && (
            <details data-archivos-proyecto>
              <summary className={`${btnBorde} cursor-pointer list-none text-medio [&::-webkit-details-marker]:hidden`}>Archivos del proyecto ({archivosProyecto.length})</summary>
              <ul className="mt-2 grid gap-1 text-[13.5px]">{archivosProyecto.map((a) => <li key={a.nombre}><a href={`/estudio/${id}/archivos/${encodeURIComponent(a.nombre)}`} target="_blank" rel="noreferrer" className={`${btnBorde} min-h-10 w-full justify-start px-4 text-[13px]`}>{a.nombre} ↗</a></li>)}</ul>
            </details>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="px-5 pb-20 pt-7 md:px-10 md:pt-9">
      <Link href={`/estudio/${id}`} className="inline-flex min-h-11 md:min-h-9 items-center gap-2 text-[13px] text-medio hover:text-tinta">
        <i className="h-2.5 w-2.5 rounded-[3px]" style={{ background: espacio(id, p.marca).punto }} /> ← {p.pedido.cliente}
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-end gap-4">
          <Cara id={a.id} tam={56} flota />
          <div>
            <p className="text-[13px] text-suave">{a.nombre}{e ? ` · versión ${e.version} · ${hace(e.creado)}` : ""}</p>
            <h1 className={`${titulo} mt-1`}>La web</h1>
          </div>
        </div>
        {v ? (
          <div className="flex flex-wrap items-center gap-2">
            {versiones.length > 1 && (
              <nav aria-label="Versiones" className="flex flex-wrap gap-1">
                {versiones.map((n) => (
                  <Link key={n} href={`/estudio/${id}/web?v=${n}`} aria-current={n === v ? "page" : undefined}
                    className={`inline-flex min-h-11 md:min-h-9 items-center rounded-full px-3 text-[13px] ${n === v ? "bg-tinta text-white" : "bg-[#f1ede6] text-medio hover:bg-[#e9e3d9]"}`}>v{n}</Link>
                ))}
              </nav>
            )}
            <a href={`/estudio/${id}/web/zip?v=${v}`} className="inline-flex min-h-11 items-center rounded-full bg-tinta px-5 text-[13px] font-medium text-white">Descargar .zip</a>
            <Link href={`/estudio/${id}/${tarea.replace(".", "-")}`} className="inline-flex min-h-11 items-center rounded-full px-4 text-[13px] text-medio hover:text-tinta">Lo que dijo {a.nombre} →</Link>
          </div>
        ) : null}
      </div>
      {(versiones.length > 0 || plantilla) && (
        <section id="en-vivo" aria-label="Su web en vivo" data-en-vivo className="mt-6 scroll-mt-6 rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="max-w-xl">
              <p className="text-[15px] font-medium">Su web en vivo</p>
              <p className="mt-1 text-[13.5px] text-medio">{vivo?.activa
                ? <>{plantilla ? "En línea, hecha desde su muestra" : <>En línea con la versión {vivo.base}{vivo.base !== versiones[0] ? ` (hay una v${versiones[0]} más nueva)` : ""}</>}. Plan {PLANES[vivo.plan].nombre}: {PLANES[vivo.plan].editaCliente ? "el cliente la cambia él mismo desde «Mi web» en su portal." : "los cambios los hacen ustedes."}</>
                : "Al ponerla en vivo, la versión más nueva queda en una dirección pública y el cliente puede cambiarla desde su portal, según su plan. Nada sale hasta que toques el botón."}</p>
              {vivo?.activa && <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px]"><a href={plantilla ? direccion : `/w/${id}/index.html`} target="_blank" rel="noopener" data-ver-en-vivo className="underline underline-offset-2">Abrir su web ↗</a>{p.portal && <a href={`/portal/${id}/mi-web?t=${p.portal.token}`} target="_blank" rel="noopener" className="underline underline-offset-2">Su «Mi web» ↗</a>}</p>}
              {vivo && esteMes && <p className="mt-2 text-[13px]"><Link href={`/estudio/${id}/web/informe`} data-ir-informe className="underline underline-offset-2">Este mes: {esteMes.visita} {esteMes.visita === 1 ? "visita" : "visitas"} · {esteMes.whatsapp} por WhatsApp · {esteMes.llamada} llamadas → informe</Link></p>}
            </div>
            <form action={accionWebEnVivo} className="flex flex-wrap items-center gap-2">
              <input type="hidden" name="id" value={id} />
              <label className="sr-only" htmlFor="plan-web">Plan mensual</label>
              <select id="plan-web" name="plan" defaultValue={vivo?.plan ?? "atencion"} key={vivo?.plan} className="min-h-11 rounded-full bg-[#f1ede6] px-4 text-[13px]">
                {ORDEN_PLANES.map((k) => <option key={k} value={k} disabled={!PLANES[k].disponible}>{PLANES[k].nombre} · USD {PLANES[k].precio}/mes{PLANES[k].disponible ? "" : " · pronto"}</option>)}
              </select>
              {vivo?.activa ? (
                <>
                  <button name="accion" value="plan" data-trabajando="Cambiando el plan…" className="inline-flex min-h-11 items-center rounded-full bg-[#f1ede6] px-4 text-[13px]">Cambiar plan</button>
                  {!plantilla && versiones.length > 0 && vivo.base !== versiones[0] && <button name="accion" value="nueva" data-trabajando="Pasando a la versión nueva…" className="inline-flex min-h-11 items-center rounded-full bg-tinta px-4 text-[13px] text-white">Usar la v{versiones[0]}</button>}
                  <button name="accion" value="apagar" data-trabajando="Sacando de línea…" className="inline-flex min-h-11 items-center rounded-full px-4 text-[13px] text-[#a33a0b]">Sacar de línea</button>
                </>
              ) : (
                <button name="accion" value="activar" data-trabajando="Poniendo en vivo…" className="inline-flex min-h-11 items-center rounded-full bg-tinta px-5 text-[13px] font-medium text-white">Poner en vivo</button>
              )}
            </form>
          </div>
          {(ok || error) && <p role={error ? "alert" : "status"} className={`mt-3 text-[13.5px] ${error ? "text-[#a33a0b]" : "text-[#17714a]"}`}>{error ?? ok}</p>}
          {vivo && vivo.historia.length > 0 && (
            <details className="mt-3"><summary className="min-h-11 cursor-pointer content-center text-[13px] text-medio">Lo último que cambió</summary>
              <ul className="mt-1 grid gap-1 text-[13px] text-medio">{[...vivo.historia].reverse().slice(0, 8).map((h, i) => <li key={i}>{new Date(h.cuando).toLocaleString("es-EC", { timeZone: "America/Guayaquil", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false })} · {h.quien === "cliente" ? "El cliente" : h.quien === "luna" ? "Luna" : "Jay"}: {h.que}</li>)}</ul>
            </details>
          )}
        </section>
      )}
      {e && <ControlCalidad p={p} e={e}/>}
      {!plantilla && prospecto && (
        <section aria-label="Crear su web desde la muestra" data-crear-desde-muestra className="mt-8 rounded-[20px] bg-white p-8 text-center shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
          <p className={`${serif} text-[28px]`}>Su web sale de la muestra que vio.</p>
          <p className="mx-auto mt-2 max-w-lg text-[14px] text-medio">La misma plantilla «{PLANTILLAS_MUESTRA[(prospecto.plantilla ?? "nitido")].nombre}», con sus datos, colores y fotos. Queda como borrador hasta que la pongas en vivo; nadie la rehace.</p>
          <form action={accionWebDeMuestra} className="mt-6">
            <input type="hidden" name="id" value={id} />
            <button data-trabajando="Creando su web…" className="inline-flex min-h-12 items-center rounded-full bg-tinta px-6 text-[14px] font-medium text-white">Crear su web desde la muestra</button>
          </form>
          {(ok || error) && <p role={error ? "alert" : "status"} className={`mt-3 text-[13.5px] ${error ? "text-[#a33a0b]" : "text-[#17714a]"}`}>{error ?? ok}</p>}
        </section>
      )}
      {plantilla ? null : !v ? (
        <div className="mt-8 rounded-[20px] border border-dashed border-borde p-10 text-center">
          <p className={`${serif} text-[28px]`}>Todavía no hay web para ver.</p>
          <p className="mt-1 text-[14px] text-medio">{p.tareas[tarea] === "lista" ? `${a.nombre} entregó antes de que existiera la vista previa: pídele «Rehacer» o un cambio y la entrega llega como web navegable.` : `Aparece aquí cuando ${a.nombre} la construya.`}</p>
        </div>
      ) : (
        <div className="mt-6">
          <VistaWeb base={base} paginas={paginas} />
          <p data-lista-ia className={`mt-4 rounded-2xl px-4 py-3 text-[13.5px] ${faltaIA.length ? "bg-[#fff1d6] text-[#8a5a00]" : "bg-[#e6f6ee] text-[#17714a]"}`}>
            {faltaIA.length
              ? <><span className="font-medium">Para Google y la IA le falta:</span> {faltaIA.join(", ")}. Pídele a {a.nombre} un cambio con esto.</>
              : <span className="font-medium">Lista para Google y para la IA: datos del negocio, preguntas frecuentes, resumen para la IA, robots y mapa del sitio.</span>}
          </p>
          <p className="mt-3 text-[12px] text-suave">{archivos.length} archivos · {paginas.length} página{paginas.length === 1 ? "" : "s"} · las fotos salen de los archivos del proyecto.</p>
        </div>
      )}
    </div>
  );
}
