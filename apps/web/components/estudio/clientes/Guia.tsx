"use client";

// El paso a paso de una venta (sistema/146): un paso a la vista, con un solo botón y lo que pasa después.
// Con un negocio de prueba empieza por crearlo; con un cliente real empieza en el paso donde va. Todo sale de lo que
// de verdad pasó (lib/guia.ts), así que si cierras la pantalla y vuelves, sigue donde quedó.
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { VistaProspecto } from "@/lib/clientes";
import { pasoGuia, PASOS_GUIA, type WebGuia } from "@/lib/guia";

const linea = "shadow-[inset_0_0_0_1px_var(--color-borde)]";
const lleno = "inline-flex min-h-12 items-center justify-center bg-tinta px-5 text-[15px] font-medium text-white disabled:opacity-60";
const verde = "inline-flex min-h-12 items-center justify-center bg-[#25d366] px-5 text-[15px] font-medium text-black";
// Las acciones secundarias son botones, no enlaces sueltos (sistema/255).
const suave = "inline-flex min-h-11 items-center px-4 text-[14px] bg-white shadow-[inset_0_0_0_1px_var(--color-borde)] hover:shadow-[inset_0_0_0_1px_var(--color-tinta)] disabled:opacity-50";
type Aviso = { ok: boolean; texto: string } | null;

async function pedir(url: string, metodo: string, cuerpo?: unknown) {
  const r = await fetch(url, { method: metodo, headers: { "content-type": "application/json" }, body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo), cache: "no-store" });
  const j = (await r.json().catch(() => ({}))) as Record<string, unknown> & { error?: string };
  if (!r.ok) throw new Error(j.error ?? `No se pudo (${r.status}). Vuelve a intentarlo.`);
  return j;
}

export function Guia({ inicial, webInicial, sectores, numero, nombres }: {
  inicial?: VistaProspecto; webInicial?: WebGuia; sectores: { rubro: string; nombre: string }[]; numero: string; nombres: Record<string, string>;
}) {
  const router = useRouter();
  const [p, setP] = useState(inicial);
  const [web, setWeb] = useState(webInicial);
  const [ocupado, setOcupado] = useState("");
  const [aviso, setAviso] = useState<Aviso>(null);
  const [envio, setEnvio] = useState<{ direccion: string; mensaje: string } | null>(null);
  const [confirmar, setConfirmar] = useState(false);
  // El plan que se está por anotar al conversar (sistema/256): parte del que ya eligió o del sugerido por su muestra.
  const [planVisto, setPlanVisto] = useState<string | undefined>(undefined);
  const paso = pasoGuia(p, web);
  // Con un cliente real no hay «crear»: empieza en su muestra.
  const pasos = PASOS_GUIA.filter((x) => x.id !== "crear" || !p || p.prueba);
  const n = pasos.findIndex((x) => x.id === paso);

  const recargar = useCallback(async (id = p?.id) => {
    if (!id) return;
    const j = await pedir(`/estudio/clientes/${encodeURIComponent(id)}`, "GET");
    setP(j.prospecto as VistaProspecto); setWeb(j.web as WebGuia | undefined);
  }, [p?.id]);

  async function hacer(texto: string, f: () => Promise<unknown>, hecho: string) {
    if (ocupado) return;
    setOcupado(texto); setAviso(null);
    try { await f(); await recargar(); setAviso({ ok: true, texto: hecho }); }
    catch (e) { setAviso({ ok: false, texto: (e as Error).message }); }
    finally { setOcupado(""); setConfirmar(false); }
  }
  const cambiar = (cuerpo: Record<string, unknown>) => pedir(`/estudio/clientes/${encodeURIComponent(p!.id)}`, "PATCH", cuerpo);
  const venta = (accion: "pago" | "publicar") => pedir(`/estudio/clientes/${encodeURIComponent(p!.id)}/venta`, "POST", { accion });

  // Mientras espera su «La quiero», se revisa sola cada 5 segundos (solo con la pantalla a la vista).
  useEffect(() => {
    if (paso !== "esperar") return;
    // Si pasa al siguiente paso por algo que hizo el negocio, el aviso viejo («Mandado.») ya no aplica.
    const t = window.setInterval(() => { if (!document.hidden) void recargar().then(() => setAviso(null)).catch(() => {}); }, 5000);
    return () => window.clearInterval(t);
  }, [paso, recargar]);

  const prueba = !p || p.prueba;
  return (
    <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
      {/* Los pasos en orden: hechos con ✓, el de ahora en tinta. En celular, solo «Paso N de M». */}
      <ol aria-label="Pasos" className={`hidden bg-white lg:grid ${linea}`}>
        {pasos.map((x, i) => (
          <li key={x.id} data-paso-guia={x.id} aria-current={i === n ? "step" : undefined}
            className={`flex min-h-12 items-center gap-3 px-4 text-[14px] ${i ? "border-t border-borde" : ""} ${i === n ? "bg-tinta font-medium text-white" : i < n ? "text-medio" : "text-suave"}`}>
            <span className={`grid h-6 w-6 shrink-0 place-items-center text-[12px] ${i === n ? "bg-white text-tinta" : i < n ? "bg-[#e6f6ee] text-[#17714a]" : linea}`}>{i < n ? "✓" : i + 1}</span>
            {x.nombre}
          </li>
        ))}
      </ol>

      <section aria-label={pasos[n]?.nombre} data-guia={paso} aria-busy={!!ocupado} className={`grid gap-5 bg-white p-5 md:p-7 ${linea}`}>
        <div>
          <p className="text-[13px] text-suave">Paso {n + 1} de {pasos.length}{p ? ` · ${p.nombreMuestra}` : ""}{p?.prueba ? " · prueba" : ""}</p>
          <h2 className="mt-1 text-[24px] font-medium leading-tight">{pasos[n]?.nombre}</h2>
        </div>

        {paso === "crear" && <Crear sectores={sectores} numero={numero} ocupado={!!ocupado} alCrear={async (d) => {
          setOcupado("Creando el negocio y su muestra"); setAviso(null);
          try {
            const j = await pedir("/estudio/clientes/prueba", "POST", d);
            const id = String(j.id);
            await recargar(id);
            router.replace(`/estudio/clientes/guia?id=${encodeURIComponent(id)}`, { scroll: false });
            setAviso({ ok: true, texto: "Listo. Su muestra ya está armada: revísala." });
          } catch (e) { setAviso({ ok: false, texto: (e as Error).message }); }
          finally { setOcupado(""); }
        }} />}

        {p && paso === "revisar" && (
          <div className="grid gap-5 md:grid-cols-[300px_minmax(0,1fr)]">
            <a href={p.muestra} target="_blank" rel="noreferrer" aria-label="Abrir su muestra en grande" className={`relative block h-[560px] w-full max-w-[300px] overflow-hidden bg-white ${linea}`}>
              <iframe key={`${p.plantilla}-${p.color}`} src={`${p.muestra}?previa=1`} title={`Muestra de ${p.nombreMuestra}`} className="pointer-events-none absolute left-0 top-0 h-[1120px] w-[600px] origin-top-left scale-50 border-0" />
            </a>
            <div className="grid content-start gap-4">
              <p className="text-[15px] text-medio">Así le va a llegar. Si te gusta cómo se ve, apruébala. Si no, prueba la otra plantilla de su sector.</p>
              <div className="flex flex-wrap gap-1.5">
                {p.opciones.map((v) => (
                  <button key={v} type="button" disabled={!!ocupado || p.plantilla === v} aria-pressed={p.plantilla === v}
                    onClick={() => void hacer("Cambiando la plantilla", () => cambiar({ plantilla: v }), `Ahora se ve en «${nombres[v] ?? v}».`)}
                    className={`min-h-11 px-4 text-[14px] ${p.plantilla === v ? "bg-tinta text-white" : `bg-white ${linea}`}`}>{nombres[v] ?? v}</button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <button type="button" data-guia-aprobar disabled={!!ocupado} onClick={() => void hacer("Aprobando", () => cambiar({ aprobar: true }), "Aprobada.")} className={lleno}>Aprobar la muestra</button>
                <a href={p.muestra} target="_blank" rel="noreferrer" className={suave}>Verla en grande ↗</a>
              </div>
            </div>
          </div>
        )}

        {p && paso === "enviar" && (
          <div className="grid gap-4">
            <p className="text-[15px] text-medio">{prueba ? "El mensaje te llega a ti, al WhatsApp que pusiste. Tócalo y mándalo." : "Se abre WhatsApp con el mensaje listo. Solo tienes que mandarlo."}</p>
            <p data-mensaje className="whitespace-pre-line break-words bg-hueso/60 p-4 text-[14px] leading-relaxed">{p.mensaje}</p>
            {p.whatsapp
              ? <a href={p.whatsapp} target="_blank" rel="noreferrer" data-guia-enviar aria-disabled={!!ocupado}
                  onClick={(e) => { if (ocupado) { e.preventDefault(); return; } void hacer("Anotando que se mandó", () => cambiar({ estado: "contactado" }), "Mandado."); }}
                  className={`${verde} w-fit`}>Mandar por WhatsApp</a>
              : <p className="text-[14px] text-[#a33a0b]">No tiene un teléfono con WhatsApp. Corrígelo en su ficha.</p>}
          </div>
        )}

        {p && paso === "esperar" && (
          <div className="grid gap-4">
            {prueba ? (
              <ol className="grid gap-2 text-[15px]">
                <li>1. En tu celular, abre el WhatsApp que te llegó.</li>
                <li>2. Toca el enlace de la muestra.</li>
                <li>3. Abajo, toca «La quiero».</li>
              </ol>
            ) : <p className="text-[15px] text-medio">Le llegó su muestra. Cuando toque «La quiero», esto pasa solo al cobro.</p>}
            <p data-esperando className="flex items-center gap-2 text-[14px] text-medio" suppressHydrationWarning>
              <span aria-hidden className="h-2 w-2 animate-pulse bg-[#25d366]" />
              {p.vistas ? `Abrió su muestra ${p.vistas === 1 ? "1 vez" : `${p.vistas} veces`}. Esperando su «La quiero»…` : "Todavía no abre su muestra. Esto se actualiza solo."}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              {prueba && <a href={p.muestra} target="_blank" rel="noreferrer" className={suave}>Abrir la muestra aquí ↗</a>}
              <button type="button" data-guia-dijo-si disabled={!!ocupado} onClick={() => void hacer("Anotando", () => cambiar({ quiereAMano: true }), "Anotado: quiere su web.")} className={suave}>Me dijo que sí por WhatsApp</button>
            </div>
          </div>
        )}

        {p && paso === "conversar" && (() => {
          const elegido = planVisto ?? p.plan ?? p.planSugerido;
          const plan = p.planes.find((x) => x.id === elegido) ?? p.planes[0];
          return (
            <div className="grid gap-5" data-conversar>
              <p className="text-[15px] text-medio">{prueba ? "Tocaste «La quiero»: así llega un negocio de verdad." : "Dijo que la quiere."} Respóndele con lo que cuesta y sus planes, conversen, y anota aquí el plan que eligió.</p>
              <div className="grid gap-3">
                <p data-mensaje-planes className="max-h-44 overflow-y-auto whitespace-pre-line break-words bg-hueso/60 p-4 text-[14px] leading-relaxed">{p.mensajePlanes}</p>
                {p.whatsappPlanes
                  ? <a href={p.whatsappPlanes} target="_blank" rel="noreferrer" data-guia-responder className={`${verde} w-fit`}>Responderle por WhatsApp</a>
                  : <p className="text-[14px] text-[#a33a0b]">No tiene un teléfono con WhatsApp. Corrígelo en su ficha.</p>}
              </div>
              <div className="grid gap-2">
                <p className="text-[13px] text-suave">El plan que eligió</p>
                <div role="radiogroup" aria-label="El plan que eligió" className="grid gap-2 md:grid-cols-3">
                  {p.planes.map((x) => (
                    <button key={x.id} type="button" role="radio" aria-checked={x.id === plan?.id} data-plan-guia={x.id} disabled={!!ocupado} onClick={() => setPlanVisto(x.id)}
                      className={`grid content-start gap-1.5 p-4 text-left ${x.id === plan?.id ? "bg-tinta text-white" : `bg-white ${linea} hover:shadow-[inset_0_0_0_1px_var(--color-tinta)]`}`}>
                      <span className="flex flex-wrap items-center justify-between gap-2 text-[16px] font-medium">{x.nombre}{x.id === p.planSugerido && <span className={`px-2 py-0.5 text-[11px] font-normal ${x.id === plan?.id ? "bg-white/20" : "bg-[#e6f6ee] text-[#17714a]"}`}>Como su muestra</span>}</span>
                      <span className="text-[14px] tabular-nums">USD {x.precio} al mes</span>
                      <span className={`text-[13px] leading-snug ${x.id === plan?.id ? "text-white/80" : "text-medio"}`}>{x.paraTi}</span>
                    </button>
                  ))}
                </div>
              </div>
              {plan && (
                <div className="grid gap-3 border-t border-borde pt-4">
                  <p data-resumen-venta className="text-[15px]">Paga <b className="font-medium">USD {p.precio} + IVA</b> una vez, con {p.mesesIncluidos} meses del plan {plan.nombre} incluidos. Después, USD {plan.precio} al mes.</p>
                  <button type="button" data-guia-plan disabled={!!ocupado} onClick={() => void hacer("Anotando su plan", () => cambiar({ plan: plan.id }), `Anotado: plan ${plan.nombre}. Ahora, el cobro.`)} className={`${lleno} w-fit`}>Eligió {plan.nombre}: pasar al cobro</button>
                </div>
              )}
            </div>
          );
        })()}

        {p && paso === "cobrar" && (
          <div className="grid gap-4">
            <p className="text-[15px] text-medio">{p.acepto ? "Aceptó la propuesta." : "Tocó «La quiero»."} {p.plan ? `Va con el plan ${p.planes.find((x) => x.id === p.plan)?.nombre ?? p.plan}. ` : ""}Precio USD {p.precio} + IVA: la mitad (USD {Math.round(p.precio / 2)}) para empezar y la otra mitad al entregar, por transferencia.{prueba ? " Es una prueba: no hay plata de verdad." : ""}</p>
            {!p.cobro ? (
              p.whatsappPago && <a href={p.whatsappPago} target="_blank" rel="noreferrer" data-guia-cobrar aria-disabled={!!ocupado}
                onClick={(e) => { if (ocupado) { e.preventDefault(); return; } void hacer("Anotando", () => cambiar({ cobro: true }), "Le escribiste. Cuando llegue la transferencia, confirma el pago."); }}
                className={`${verde} w-fit`}>Escribirle para el pago</a>
            ) : !confirmar ? (
              <div className="flex flex-wrap items-center gap-4">
                <button type="button" data-guia-ya-pago disabled={!!ocupado} onClick={() => setConfirmar(true)} className={lleno}>Ya pagó</button>
                {p.whatsappPago && <a href={p.whatsappPago} target="_blank" rel="noreferrer" className={suave}>Volver a escribirle</a>}
              </div>
            ) : (
              <div className="grid gap-3" role="group" aria-label="Confirmar el pago">
                <p className="text-[15px]">¿Llegó la transferencia de USD {Math.round(p.precio / 2)}? Al confirmar se crean su proyecto y su web, desde su muestra.</p>
                <div className="flex flex-wrap items-center gap-4">
                  <button type="button" data-guia-confirmar disabled={!!ocupado} onClick={() => void hacer("Creando su web desde la muestra", () => venta("pago"), "Pagó. Su web ya está creada.")} className={lleno}>Sí, pagó</button>
                  <button type="button" disabled={!!ocupado} onClick={() => setConfirmar(false)} className={suave}>Todavía no</button>
                </div>
              </div>
            )}
          </div>
        )}

        {p && paso === "publicar" && p.proyectoId && (
          <div className="grid gap-5 md:grid-cols-[300px_minmax(0,1fr)]">
            <a href={`/web/${p.proyectoId}`} target="_blank" rel="noreferrer" aria-label="Ver su web" className={`relative block h-[560px] w-full max-w-[300px] overflow-hidden bg-white ${linea}`}>
              <iframe src={`/web/${p.proyectoId}`} title={`Web de ${p.nombreMuestra}`} className="pointer-events-none absolute left-0 top-0 h-[1120px] w-[600px] origin-top-left scale-50 border-0" />
            </a>
            <div className="grid content-start gap-4">
              <p className="text-[15px] text-medio">Su web ya existe, hecha desde su muestra. Pídele lo suyo, cámbiala en el editor y publícala.</p>
              <Lista clave={`pedir-${p.id}`} titulo="Lo que necesitas de él" items={PEDIR} />
              {p.chat && <a href={`${p.chat}?text=${encodeURIComponent(mensajePedir(p.nombreMuestra))}`} target="_blank" rel="noreferrer" data-guia-pedir-datos className={`${verde} w-fit`}>Pedirle sus datos por WhatsApp</a>}
              <div className="flex flex-wrap items-center gap-4 border-t border-borde pt-4">
                <button type="button" data-guia-publicar disabled={!!ocupado} onClick={() => void hacer("Publicando su web", async () => { const r = await venta("publicar"); setEnvio({ direccion: String(r.direccion), mensaje: String(r.mensaje) }); }, "Está en vivo.")} className={lleno}>Publicar su web</button>
                <Link href={`/estudio/${p.proyectoId}/web/editar`} data-guia-editar className={suave}>Abrir el editor</Link>
              </div>
            </div>
          </div>
        )}

        {p && paso === "listo" && (
          <div className="grid gap-4">
            <p className="text-[15px]">Su web está en vivo{web?.url ? <> en <a href={web.url} target="_blank" rel="noreferrer" className="underline underline-offset-4">{web.url.replace(/^https?:\/\//, "")}</a></> : ""}.</p>
            {envio ? (
              <a href={`${p.chat ?? ""}?text=${encodeURIComponent(envio.mensaje)}`} target="_blank" rel="noreferrer" data-guia-panel className={`${verde} w-fit`}>Mandarle su web y su panel</a>
            ) : (
              <button type="button" data-guia-preparar disabled={!!ocupado} onClick={() => void hacer("Preparando el mensaje", async () => { const r = await venta("publicar"); setEnvio({ direccion: String(r.direccion), mensaje: String(r.mensaje) }); }, "Listo el mensaje con su web y su panel.")} className={`${lleno} w-fit`}>Preparar el mensaje con su panel</button>
            )}
            <Lista clave={`ensenar-${p.id}`} titulo="Enséñale esto en una llamada de 10 minutos" items={ENSENAR} />
            <p className="text-[14px] text-medio">Cuando se la entregues, cobra la otra mitad (USD {p.precio - Math.round(p.precio / 2)}).</p>
            <div className="flex flex-wrap items-center gap-4 border-t border-borde pt-4">
              <Link href="/estudio/clientes/hoy" className={suave}>Volver a Hoy</Link>
              {p.proyectoId && <Link href={`/estudio/${p.proyectoId}/web`} className={suave}>Su web en el estudio</Link>}
            </div>
            {p.prueba && <p className="text-[13px] text-suave">Cuando termines de probar, manda su proyecto a la papelera desde su página: <Link href={`/estudio/${p.proyectoId}`} className="underline underline-offset-4">abrir su proyecto</Link> → «Pausar o quitar». Así su web deja de verse.</p>}
          </div>
        )}

        {(ocupado || aviso) && (
          <p role="status" className={`px-4 py-3 text-[14px] ${ocupado ? "bg-hueso text-medio" : aviso?.ok ? "bg-[#e6f6ee] text-[#17714a]" : "bg-[#fde8e4] text-[#8a1c0c]"}`}>{ocupado ? `${ocupado}…` : aviso?.texto}</p>
        )}
      </section>
    </div>
  );
}

// Lo que se le pide al negocio para dejar su web lista, y lo que se le enseña al entregarla (sistema/256).
const PEDIR = ["Su logo o sus colores", "Sus servicios, con precios si los muestra", "De 6 a 10 fotos suyas: el lugar, el equipo, su trabajo", "Horario y dirección", "El WhatsApp al que deben escribirle"];
const ENSENAR = ["Entrar a su panel desde el enlace que le mandaste", "Cambiar un texto y una foto, y publicar", "Ver quién reservó o le escribió", "Poner un aviso arriba de su web (feriado, promoción)", "Dónde está la ayuda y cómo pedirnos algo"];
const mensajePedir = (nombre: string) => `¡Hola! Ya empezamos con la web de ${nombre}. Para dejarla lista necesito que me mandes por aquí:\n\n${PEDIR.map((x, i) => `${i + 1}. ${x}`).join("\n")}\n\nCon eso la terminamos y te la muestro antes de publicarla.`;

/** Una lista para ir tachando. Se guarda en este navegador: es una ayuda para quien atiende, no un registro. */
function Lista({ clave, titulo, items }: { clave: string; titulo: string; items: string[] }) {
  const [hechos, setHechos] = useState<number[]>([]);
  useEffect(() => { try { setHechos(JSON.parse(localStorage.getItem(`guia-${clave}`) ?? "[]") as number[]); } catch { /* sin memoria en este navegador */ } }, [clave]);
  const alternar = (i: number) => setHechos((h) => { const n = h.includes(i) ? h.filter((x) => x !== i) : [...h, i]; try { localStorage.setItem(`guia-${clave}`, JSON.stringify(n)); } catch { /* lleno o bloqueado */ } return n; });
  return (
    <div data-lista-guia={clave.split("-")[0]} className="grid gap-1.5">
      <p className="flex items-baseline justify-between gap-3 text-[13px] text-suave"><span>{titulo}</span><span className="tabular-nums">{hechos.length} de {items.length}</span></p>
      <div aria-hidden className="h-1 bg-[#ece7df]"><div className="h-full bg-[#2fb47c] transition-[width]" style={{ width: `${(hechos.length / items.length) * 100}%` }} /></div>
      {items.map((x, i) => {
        const ya = hechos.includes(i);
        return (
          <button key={x} type="button" role="checkbox" aria-checked={ya} onClick={() => alternar(i)} className={`flex min-h-11 items-center gap-3 px-3 text-left text-[14px] ${ya ? "bg-[#e6f6ee] text-[#17714a]" : `bg-white ${linea}`}`}>
            <span aria-hidden className={`grid h-5 w-5 shrink-0 place-items-center text-[12px] ${ya ? "bg-[#17714a] text-white" : linea}`}>{ya ? "✓" : ""}</span>{x}
          </button>
        );
      })}
    </div>
  );
}

function Crear({ sectores, numero, ocupado, alCrear }: { sectores: { rubro: string; nombre: string }[]; numero: string; ocupado: boolean; alCrear: (d: { nombre: string; rubro: string; telefono: string }) => void }) {
  const [d, setD] = useState({ nombre: "", rubro: sectores[0]?.rubro ?? "", telefono: numero });
  const campo = `min-h-12 w-full bg-white px-4 text-[15px] outline-none ${linea} focus:shadow-[inset_0_0_0_1px_var(--color-tinta)]`;
  return (
    <form className="grid max-w-md gap-4" onSubmit={(e) => { e.preventDefault(); alCrear(d); }}>
      <p className="text-[15px] text-medio">Un negocio inventado para recorrer todo como si fueras el cliente. Todo te llega a tu WhatsApp y no cuenta en el tope del día.</p>
      <label className="grid gap-1.5">
        <span className="text-[13px] text-suave">Nombre del negocio</span>
        <input required minLength={3} maxLength={60} value={d.nombre} onChange={(e) => setD({ ...d, nombre: e.target.value })} placeholder="Barbería Prueba" aria-label="Nombre del negocio de prueba" className={campo} />
      </label>
      <label className="grid gap-1.5">
        <span className="text-[13px] text-suave">Sector</span>
        <select value={d.rubro} onChange={(e) => setD({ ...d, rubro: e.target.value })} aria-label="Sector" className={campo}>
          {sectores.map((s) => <option key={s.rubro} value={s.rubro}>{s.nombre}</option>)}
        </select>
      </label>
      <label className="grid gap-1.5">
        <span className="text-[13px] text-suave">Tu WhatsApp (ahí te llega todo)</span>
        <input required inputMode="tel" maxLength={20} value={d.telefono} onChange={(e) => setD({ ...d, telefono: e.target.value })} placeholder="099 123 4567" aria-label="Tu WhatsApp" className={campo} />
      </label>
      <button type="submit" data-guia-crear disabled={ocupado} className={`${lleno} w-fit`}>Crear y seguir</button>
    </form>
  );
}
