// El Inicio del panel del cliente (sistema/158): lo que le demuestra, cada mes, que su web trabaja para él.
// En orden: lo que le trajo este mes (en una frase y en números), cómo viene en los últimos meses, lo que lo espera,
// qué tan completa está su web (y qué hacer para mejorarla), cómo lo ven Google y la IA, lo que se hizo en su web
// y lo que se viene. Todo con datos reales; si todavía no hay, lo dice claro y sin ceros sueltos.
import Link from "next/link";
import { NOMBRE_ORIGEN, type MesVisitas, type ResumenVisitas, type OrigenVisita } from "@anonymo/pipeline";
import { PonerAviso } from "./PonerAviso";

export interface MesCorto { mes: string; corto: string; visita: number; contactos: number }
export interface PuntoSalud { id: string; ok: boolean; titulo: string; detalle: string; accion?: { texto: string; href: string; externo?: boolean } }
export interface PasoHecho { cuando: string; quien: "tú" | "Unmake"; que: string }

const caja = "rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-6";
const h2 = "text-[17px] font-medium";
const num = "font-sans tabular-nums tracking-[-0.02em]";
const pct = (a: number, b?: number) => (b === undefined || b === 0 ? undefined : Math.round(((a - b) / b) * 100));

function Cambio({ ahora, antes }: { ahora: number; antes?: number }) {
  const p = pct(ahora, antes);
  if (p === undefined) return null;
  if (p === 0) return <span className="text-[12.5px] text-suave">Igual que el mes pasado</span>;
  const sube = p > 0;
  return <span className={`text-[12.5px] ${sube ? "text-[#17714a]" : "text-[#a35a0b]"}`}>{sube ? "▲" : "▼"} {Math.abs(p)} % {sube ? "más" : "menos"} que el mes pasado</span>;
}

/** Una tarjeta de número: lo que es, el número grande y cómo cambió. Con su pequeña línea de los últimos meses. */
function Cifra({ titulo, valor, antes, serie, ayuda }: { titulo: string; valor: number; antes?: number; serie: number[]; ayuda?: string }) {
  const max = Math.max(1, ...serie);
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-xl bg-[#f7f4ef] p-4" data-cifra={titulo}>
      <span className="text-[13px] text-medio">{titulo}</span>
      <span className={`${num} text-[34px] font-medium leading-none`}>{valor}</span>
      <Cambio ahora={valor} antes={antes} />
      {ayuda && <span className="text-[12px] text-suave">{ayuda}</span>}
      {serie.length > 1 && <span aria-hidden className="mt-2 flex h-6 items-end gap-[3px]">
        {serie.map((v, i) => <i key={i} className={`flex-1 rounded-t-[2px] ${i === serie.length - 1 ? "bg-tinta" : "bg-tinta/20"}`} style={{ height: `${Math.max(8, (v / max) * 100)}%` }} />)}
      </span>}
    </div>
  );
}

export function InicioPanel({ negocio, mesNombre, r, datos, meses, turnosMes, sinRespuesta, salud, google, pasos, proxima, consejo, aviso, ir, id, t, primeros, hitos = [], sube }: {
  negocio: string; mesNombre: string; r: ResumenVisitas; datos: MesVisitas; meses: MesCorto[]; turnosMes: number; sinRespuesta: number;
  salud: PuntoSalud[]; google: { titulo: string; url: string; descripcion: string; datos: string[] };
  pasos: PasoHecho[]; proxima?: { nombre: string; cuando: string; faltan: number; aviso: string }; consejo: string; aviso?: string;
  ir: { editar: string; asistente?: string; resenas?: string; plan?: string; pedir?: string }; id: string; t: string; /** El plan que trae «de dónde llega la gente», si el suyo no lo trae. */ sube?: string;
  primeros?: { busqueda: string; web: string }; hitos?: string[];
}) {
  // Pedir un turno también abre su WhatsApp: no se suma dos veces.
  const contactos = r.whatsapp + r.llamada;
  const antesContactos = r.antes ? r.antes.whatsapp + r.antes.llamada : undefined;
  const serieV = meses.map((m) => m.visita), serieC = meses.map((m) => m.contactos);
  const hechos = salud.filter((s) => s.ok).length;
  const nota = Math.round((hechos / Math.max(1, salud.length)) * 100);
  // Lo que falta, primero lo que más ayuda (sistema/167): fotos y servicios antes que el dominio.
  const ORDEN = ["fotos", "servicios", "en-google", "horario", "whatsapp", "asistente", "plan", "dominio"];
  const faltan = salud.filter((s) => !s.ok).sort((a, b) => (ORDEN.indexOf(a.id) + 99) % 99 - (ORDEN.indexOf(b.id) + 99) % 99);
  const dias = Object.entries(datos.dias).sort(([a], [b]) => a.localeCompare(b));
  const maxDia = Math.max(1, ...dias.map(([, d]) => d.visita));
  const k0 = dias[0]?.[0];
  const largo = k0 ? new Date(Number(k0.slice(0, 4)), Number(k0.slice(5, 7)), 0).getDate() : 31;
  const maxMes = Math.max(1, ...serieV);
  const origen = r.origen as [OrigenVisita, number][];
  const totalOrigen = origen.reduce((a, [, n]) => a + n, 0);

  return (
    <div className="grid gap-5" data-inicio-panel>
      {/* 0 · Lo que vale celebrar (sistema/172): solo lo que pasó por primera vez este mes. */}
      {hitos.length > 0 && (
        <section aria-label="Para celebrar" data-hitos className="grid gap-2">
          {hitos.map((h) => (
            <p key={h} className="flex items-center gap-3 rounded-2xl bg-[#eef6f1] px-5 py-4 text-[16px] font-medium text-[#14543a]">
              <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#17714a] text-[15px] text-white">✓</span>{h}
            </p>
          ))}
        </section>
      )}
      {/* 1 · Lo que le trajo, en una frase. */}
      <section aria-label="Tu mes" data-informe-cliente className={`${caja} grid gap-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:items-start`}>
        <div>
          <p className="text-[13px] text-suave">{mesNombre.replace(/^./, (x) => x.toUpperCase())}, hasta hoy</p>
          {r.visita > 0 ? (
            <h2 className="mt-2 text-[clamp(24px,2.6vw,32px)] font-medium leading-[1.15] tracking-[-0.01em]" data-frase-mes>
              {contactos > 0
                ? <>Desde tu web <span className="text-[#17714a]">{contactos === 1 ? "te contactó 1 persona" : `te contactaron ${contactos} personas`}</span>{r.visita === 1 ? " y la vio 1 persona." : ` y la vieron ${r.visita} personas.`}</>
                : <>{r.visita === 1 ? "Tu web la vio 1 persona." : `Tu web la vieron ${r.visita} personas.`} Todavía nadie te escribió desde ella este mes.</>}
            </h2>
          ) : (
            <h2 className="mt-2 text-[clamp(24px,2.6vw,32px)] font-medium leading-[1.15]" data-frase-mes>{primeros ? "Tu web ya está en línea. Ahora, que te encuentren." : "Tu web ya está en línea. Las visitas de este mes aparecerán aquí."}</h2>
          )}
          <p className="mt-3 max-w-xl text-[14.5px] text-medio">{consejo}</p>
        </div>
        {primeros && r.visita === 0 ? <PrimerosDias negocio={negocio} {...primeros} /> : (
        <div className="grid grid-cols-2 gap-2.5">
          <Cifra titulo="Visitas" valor={r.visita} antes={r.antes?.visita} serie={serieV} />
          <Cifra titulo="Te contactaron" valor={r.whatsapp + r.llamada} antes={antesContactos} serie={serieC} ayuda={`${r.whatsapp} por WhatsApp · ${r.llamada} por llamada`} />
          {turnosMes > 0 && <Cifra titulo="Reservas por venir" valor={turnosMes} serie={[turnosMes]} ayuda="Hechas desde tu web" />}
          {r.pregunta > 0 && <Cifra titulo="Preguntas al asistente" valor={r.pregunta} antes={r.antes?.pregunta} serie={[r.pregunta]} />}
          {/* Con pocas visitas la cuenta no dice nada (sistema/255): se muestra desde 20, y nunca más de 100. */}
          {r.visita >= 20 && <div className="col-span-2 flex items-center justify-between gap-3 rounded-xl bg-[#eef6f1] px-4 py-3 text-[13.5px]"><span>De cada 100 personas que la vieron, te contactaron</span><span className={`${num} text-[22px] font-medium`}>{Math.min(100, r.conversion >= 10 ? Math.round(r.conversion) : r.conversion)}</span></div>}
          {!r.antes && r.visita > 0 && <p className="col-span-2 text-[12px] text-suave">Es tu primer mes con datos: desde el próximo verás si sube o baja.</p>}
        </div>
        )}
      </section>

      {/* 2 · Lo que lo espera: primero lo que alguien está esperando de él. */}
      {(sinRespuesta > 0 || turnosMes > 0 || proxima) && (
        <section aria-label="Lo que te espera" className="grid gap-3 md:grid-cols-3">
          {sinRespuesta > 0 && ir.asistente && (
            <Link href={ir.asistente} className={`${caja} flex flex-col gap-1.5 hover:shadow-[0_0_0_1px_rgba(26,24,22,.2)]`}>
              <span className="text-[13px] text-[#a35a0b]">Para responder</span>
              <span className="text-[16px] font-medium">{sinRespuesta} {sinRespuesta === 1 ? "pregunta" : "preguntas"} que tu asistente no supo</span>
              <span className="text-[13px] text-medio">Respóndelas una vez y la próxima vez lo hace solo →</span>
            </Link>
          )}
          {turnosMes > 0 && (
            <a href="#turnos" className={`${caja} flex flex-col gap-1.5 hover:shadow-[0_0_0_1px_rgba(26,24,22,.2)]`}>
              <span className="text-[13px] text-suave">Turnos</span>
              <span className="text-[16px] font-medium">{turnosMes} {turnosMes === 1 ? "turno pedido" : "turnos pedidos"} desde tu web</span>
              <span className="text-[13px] text-medio">Míralos abajo →</span>
            </a>
          )}
          {proxima && (
            <div className={`${caja} flex flex-col gap-2 ${sinRespuesta || turnosMes ? "" : "md:col-span-3"}`} data-se-viene>
              <span className="text-[13px] text-suave">Se viene · {proxima.faltan === 0 ? "hoy" : proxima.faltan === 1 ? "mañana" : `en ${proxima.faltan} días`}</span>
              <span className="text-[16px] font-medium">{proxima.nombre.replace(/^(el|la) /, "").replace(/^./, (x) => x.toUpperCase())}, {proxima.cuando}</span>
              <span className="text-[13.5px] text-medio">Te sugerimos este aviso arriba de tu web: «{proxima.aviso}»</span>
              <PonerAviso id={id} t={t} aviso={proxima.aviso} actual={aviso} />
            </div>
          )}
        </section>
      )}

      {/* 3 · Cómo viene: los últimos meses y este mes día por día. */}
      <section aria-label="Cómo viene tu web" className={`grid gap-5 ${meses.length > 1 ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" : ""}`}>
        {meses.length > 1 && <div className={caja}>
          <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className={h2}>Últimos {meses.length} meses</h2><span className="flex items-center gap-3 text-[12px] text-suave"><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-[2px] bg-tinta/25" />Visitas</span><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-[#2fb47c]" />Contactos</span></span></div>
          <div className="mt-5 grid h-40 grid-flow-col items-end gap-3" role="img" aria-label={meses.map((m) => `${m.corto}: ${m.visita} visitas, ${m.contactos} contactos`).join("; ")}>
            {meses.map((m, i) => (
              <div key={m.mes} className="flex h-full flex-col items-center justify-end gap-1.5">
                <span className={`${num} text-[12px] ${i === meses.length - 1 ? "font-medium" : "text-medio"}`}>{m.visita}</span>
                <span className="relative w-full max-w-[44px] rounded-t-[4px]" style={{ height: `${Math.max(3, (m.visita / maxMes) * 100)}%`, background: i === meses.length - 1 ? "#1a1816" : "rgba(26,24,22,.18)" }}>
                  {m.contactos > 0 && <i className="absolute -top-1.5 left-1/2 flex h-3 min-w-3 -translate-x-1/2 items-center justify-center rounded-full bg-[#2fb47c] px-1 text-[9px] not-italic text-white">{m.contactos}</i>}
                </span>
                <span className="text-[12px] text-suave">{m.corto}</span>
              </div>
            ))}
          </div>
        </div>}
        <div className={caja}>
          <h2 className={h2}>Este mes, día por día</h2>
          {dias.length ? (
            <>
              <div className="mt-5 flex h-32 items-end gap-[3px]" role="img" aria-label={`Visitas por día en ${mesNombre}`}>
                {Array.from({ length: largo }, (_, i) => {
                  const d = dias.find(([k]) => Number(k.slice(8, 10)) === i + 1)?.[1];
                  return <span key={i} className="relative flex-1 rounded-t-[2px]" title={d ? `Día ${i + 1}: ${d.visita} visitas` : `Día ${i + 1}`} style={{ height: `${d ? Math.max(4, (d.visita / maxDia) * 100) : 2}%`, background: d ? "#1a1816" : "rgba(26,24,22,.08)" }}>
                    {d && d.whatsapp + d.llamada > 0 && <i className="absolute -top-2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#2fb47c]" />}
                  </span>;
                })}
              </div>
              <div className="mt-1.5 flex justify-between text-[11px] text-suave"><span>1</span><span>15</span><span>{largo}</span></div>
              <p className="mt-3 text-[12.5px] text-suave">El punto verde marca los días en que alguien te escribió o te llamó.</p>
            </>
          ) : <p className="mt-3 text-[14px] text-medio">Aún no hay visitas este mes. Comparte tu web en tu Instagram y en tu estado de WhatsApp: es lo más rápido.</p>}
          {sube && ir.plan && (
            <Link href={ir.plan} data-subir-origen className="mt-5 flex items-center justify-between gap-3 border-t border-borde pt-4 text-[13.5px]">
              <span><span className="block font-medium">De dónde llega tu gente</span><span className="block text-medio">Google, Instagram o WhatsApp: se ve desde el plan {sube}.</span></span>
              <span className="inline-flex min-h-10 shrink-0 items-center rounded-full bg-white px-4 shadow-[inset_0_0_0_1px_rgba(26,24,22,.2)]">Ver planes</span>
            </Link>
          )}
          {!sube && totalOrigen > 0 && (
            <div className="mt-5 grid gap-2.5 border-t border-borde pt-4">
              <p className="text-[13px] text-suave">De dónde llegaron</p>
              {origen.slice(0, 4).map(([o, n]) => (
                <div key={o} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 text-[13.5px]">
                  <span>{NOMBRE_ORIGEN[o]}</span><span className={`${num} text-medio`}>{Math.round((n / totalOrigen) * 100)} %</span>
                  <i className="col-span-2 h-1.5 rounded-full bg-[#efebe4]"><b className="block h-full rounded-full bg-tinta" style={{ width: `${(n / totalOrigen) * 100}%` }} /></i>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4 · Qué tan completa está su web, y el siguiente paso para mejorarla. */}
      <section aria-label="Tu web, al día" data-salud className={caja}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className={h2}>Tu web, al día</h2>
            {/* Sin porcentaje (sistema/167): justo después de pagar, «50 %» se leía como «a medias». Se dice cuántas cosas faltan. */}
            <p className="mt-1 text-[14px] text-medio">{nota === 100 ? "Está completa. Seguimos cuidándola cada mes." : `${faltan.length === 1 ? "Una cosa" : `${faltan.length} cosas`} para que trabaje al máximo. Lo demás ya está.`}</p>
          </div>
          <div aria-hidden className="flex items-center gap-1">{salud.map((s) => <i key={s.id} className={`block h-2 w-4 rounded-full ${s.ok ? "bg-[#2fb47c]" : "bg-[#efebe4]"}`} />)}</div>
        </div>
        {/* Primero lo que falta, con su botón; lo que ya está bien, junto y plegado (sistema/158). */}
        {salud.some((s) => !s.ok) && (
          <ul className="mt-5 grid gap-2 md:grid-cols-2">
            {faltan.map((s) => (
              <li key={s.id} data-punto={s.id} data-ok="false" className="flex items-start gap-3 rounded-xl bg-[#fff6e6] p-3.5">
                <span aria-hidden className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white text-[11px] text-[#a35a0b] shadow-[inset_0_0_0_1.5px_#e8a33d]">!</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14.5px] font-medium">{s.titulo}</span>
                  <span className="block text-[13px] text-medio">{s.detalle}</span>
                  {s.accion && (s.accion.externo
                    ? <a href={s.accion.href} target="_blank" rel="noopener" data-accion-externa className="mt-1 inline-flex min-h-9 items-center text-[13.5px] font-medium underline underline-offset-4">{s.accion.texto} ↗</a>
                    : <Link href={s.accion.href} className="mt-1 inline-flex min-h-9 items-center text-[13.5px] font-medium underline underline-offset-4">{s.accion.texto} →</Link>)}
                </span>
              </li>
            ))}
          </ul>
        )}
        <details className="group mt-3" open={salud.every((s) => s.ok)}>
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-[14px] [&::-webkit-details-marker]:hidden">
            <span aria-hidden className="grid h-5 w-5 place-items-center rounded-full bg-[#2fb47c] text-[11px] text-white">✓</span>
            {hechos} {hechos === 1 ? "cosa ya está bien" : "cosas ya están bien"}
            <span aria-hidden className="text-suave transition group-open:rotate-180">⌄</span>
          </summary>
          <ul className="mt-2 grid gap-2 md:grid-cols-2">
            {salud.filter((s) => s.ok).map((s) => (
              <li key={s.id} data-punto={s.id} data-ok="true" className="flex items-start gap-3 rounded-xl bg-[#f7f4ef] p-3.5">
                <span aria-hidden className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#2fb47c] text-[11px] text-white">✓</span>
                <span className="min-w-0 flex-1"><span className="block text-[14.5px] font-medium">{s.titulo}</span><span className="block text-[13px] text-medio">{s.detalle}</span></span>
              </li>
            ))}
          </ul>
        </details>
      </section>

      {/* 5 · Cómo lo ven Google y la IA, y lo que se hizo en su web. */}
      <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className={caja} aria-label="Así te ven en Google" data-google>
          <h2 className={h2}>Así te ven en Google</h2>
          <div className="mt-4 rounded-xl border border-borde bg-white p-4 font-[Arial,sans-serif]">
            <p className="truncate text-[12.5px] text-[#4d5156]">{google.url}</p>
            <p className="mt-0.5 text-[18px] leading-snug text-[#1a0dab]">{google.titulo}</p>
            <p className="mt-1 line-clamp-2 text-[13.5px] text-[#4d5156]">{google.descripcion}</p>
          </div>
          <p className="mt-4 text-[13px] text-suave">Lo que tu web le cuenta a Google y a la IA (como ChatGPT), para que te recomienden:</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">{google.datos.map((d) => <li key={d} className="rounded-full bg-[#f7f4ef] px-3 py-1 text-[12.5px]">✓ {d}</li>)}</ul>
        </div>
        <div className={caja} aria-label="Lo que se hizo en tu web" data-hecho>
          <h2 className={h2}>Lo que se hizo en tu web</h2>
          {pasos.length ? (
            <ol className="mt-4 grid gap-0">
              {pasos.map((p, i) => (
                <li key={i} className="grid grid-cols-[14px_minmax(0,1fr)] gap-3">
                  <span className="flex flex-col items-center"><i className={`mt-1.5 h-2.5 w-2.5 rounded-full ${p.quien === "Unmake" ? "bg-tinta" : "bg-[#2fb47c]"}`} />{i < pasos.length - 1 && <i className="w-px flex-1 bg-borde" />}</span>
                  <span className="pb-4"><span className="block text-[14px]">{p.que}</span><span className="block text-[12.5px] text-suave">{p.quien === "tú" ? "Tú" : "Unmake"} · {p.cuando}</span></span>
                </li>
              ))}
            </ol>
          ) : <p className="mt-3 text-[14px] text-medio">Aquí verás cada cambio en tu web: los que haces tú y los que hacemos nosotros.</p>}
        </div>
      </section>

      {/* 6 · Lo que más se hace, a un toque. */}
      <section aria-label="Atajos" className="grid gap-3 sm:grid-cols-3">
        {[
          { k: "editar", href: ir.editar, t: "Cambiar textos y fotos", d: "Lo ves en tu web antes de publicarlo." },
          ...(ir.asistente ? [{ k: "asistente", href: ir.asistente, t: "Enseñarle a tu asistente", d: "Responde a tus clientes a cualquier hora." }] : []),
          ...(ir.resenas ? [{ k: "resenas", href: ir.resenas, t: "Pedir reseñas en Google", d: "Un enlace y un código para el mostrador." }] : []),
        ].map((a) => (
          <Link key={a.k} href={a.href} data-atajo={a.k} className={`${caja} group flex flex-col gap-1 transition hover:shadow-[0_0_0_1px_rgba(26,24,22,.2)]`}>
            <span className="text-[15px] font-medium">{a.t} <span aria-hidden className="inline-block transition group-hover:translate-x-0.5">→</span></span>
            <span className="text-[13px] text-medio">{a.d}</span>
          </Link>
        ))}
      </section>
      {/* En el celular no hay menú lateral: aquí queda a la mano lo que no quiere hacer él (sistema/245). */}
      {ir.pedir && (
        <section aria-label="Lo hacemos por ti" data-inicio-pedir className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
          <p className="min-w-0 flex-1 basis-60 text-[14px] text-medio"><span className="block text-[16px] font-medium text-tinta">¿Prefieres que lo hagamos nosotros?</span>Cargar tu menú, fotos, video o tu dominio: cada cosa con su precio.</p>
          <Link href={ir.pedir} data-ir-pedir className="inline-flex min-h-11 items-center rounded-full bg-white px-5 text-[14px] font-medium shadow-[inset_0_0_0_1px_rgba(26,24,22,.25)] hover:shadow-[inset_0_0_0_1px_#1a1816]">Ver la lista</Link>
        </section>
      )}
      <p className="text-center text-[12px] text-suave">Datos de {negocio}, sin cookies ni datos personales de quien visita tu web.</p>
    </div>
  );
}

/** Los primeros días (sistema/172): en vez de ceros, cómo buscarse en Google y su web tal como la ve un cliente. */
function PrimerosDias({ negocio, busqueda, web }: { negocio: string; busqueda: string; web: string }) {
  return (
    <div data-primeros-dias className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
      <div className="grid gap-2 rounded-xl bg-[#f7f4ef] p-4">
        <span className="text-[13px] text-medio">Búscate en Google así</span>
        <span className="rounded-lg bg-white px-3 py-2.5 text-[15px] shadow-[0_0_0_1px_rgba(26,24,22,.08)]">{busqueda}</span>
        <a href={`https://www.google.com/search?q=${encodeURIComponent(busqueda)}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 w-fit items-center rounded-full bg-tinta px-5 text-[14px] font-medium text-white">Buscar en Google</a>
        <span className="text-[12px] text-suave">Google tarda unos días en mostrar una web nueva. Si todavía no sales, es normal.</span>
      </div>
      <a href={web} target="_blank" rel="noreferrer" aria-label={`Abrir la web de ${negocio}`} className="group mx-auto block w-[150px]">
        <span className="block overflow-hidden rounded-[24px] bg-tinta p-[6px]">
          <span className="relative block h-[290px] overflow-hidden rounded-[19px] bg-white">
            <iframe src={web} title={`La web de ${negocio}, como la ven tus clientes`} tabIndex={-1} loading="lazy" className="pointer-events-none absolute left-0 top-0 h-[844px] w-[390px] origin-top-left scale-[.354] border-0" />
          </span>
        </span>
        <span className="mt-2 block text-center text-[12.5px] text-medio group-hover:underline">Tu web, como la ven tus clientes</span>
      </a>
    </div>
  );
}
