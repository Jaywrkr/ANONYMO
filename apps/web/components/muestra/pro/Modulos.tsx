"use client";

// Los módulos de la web Unmake (sistema/150), dentro de cualquiera de las 16 plantillas: toman su letra y sus colores
// (variables --m-*). Todo termina en un botón que abre su WhatsApp con el mensaje armado (data-demo + data-mensaje:
// en la muestra se explica; en la web en vivo, EnVivo lo manda). Las horas libres se calculan en el navegador.
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import { diasConTurnos, dolares, estimarCotizacion, mensajeCotizacion, mensajePedido, mensajeTurno, PALABRAS_RESERVA, type ModuloCatalogo, type ModuloCotizador, type ModuloTurnos } from "@anonymo/pipeline/src/prospectos/modulos.ts";

const V = { fondo: "var(--m-fondo)", tinta: "var(--m-tinta)", texto: "var(--m-texto)", linea: "var(--m-linea)", acento: "var(--m-acento)", sobreAcento: "var(--m-sobreAcento)", suave: "var(--m-suave)", bloque: "var(--m-bloque)", sobreBloque: "var(--m-sobreBloque)" };
const marco: CSSProperties = { boxShadow: `inset 0 0 0 1px ${V.linea}` };

function Caja({ id, eyebrow, titulo, children, bloquea }: { id: string; eyebrow: string; titulo: string; children: ReactNode; bloquea?: boolean }) {
  return (
    <section id={id} data-modulo={id} data-bloquea={bloquea ? "" : undefined} className="mx-auto max-w-[1180px] scroll-mt-20 md:scroll-mt-24 px-5 py-16 md:px-8 md:py-24" style={{ color: V.tinta }}>
      <p className="text-[13px] font-medium" style={{ color: V.acento }}>{eyebrow}</p>
      <h2 className="mt-3 text-[clamp(32px,5vw,56px)] leading-[1] tracking-[-0.02em]" style={{ fontFamily: "var(--m-fuente-titulo, inherit)", fontStyle: "var(--m-estilo-titulo, normal)", fontWeight: "var(--m-peso-titulo, inherit)" as unknown as number }}>{titulo}</h2>
      <div className="mt-10">{children}</div>
    </section>
  );
}

function Chip({ activo, children, onClick, ...r }: { activo: boolean; children: ReactNode; onClick: () => void; [k: `data-${string}`]: string | undefined }) {
  return (
    <button type="button" aria-pressed={activo} onClick={onClick} {...r}
      className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full px-5 text-[15px] transition-[background,color,box-shadow] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
      style={activo ? { background: V.acento, color: V.sobreAcento } : { ...marco, background: "transparent" }}>{children}</button>
  );
}

// Con turnos bloqueados, el botón lleva el turno (data-turno): en la web en vivo, EnVivo lo separa antes de abrir WhatsApp.
const Enviar = ({ mensaje, listo, children, turno }: { mensaje: string; listo: boolean; children: ReactNode; turno?: { dia: string; hora: string; servicio: string; nombre: string; personas?: number } }) => (
  <button type="button" data-demo data-mensaje={mensaje} data-turno={turno ? JSON.stringify(turno) : undefined} disabled={!listo}
    className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full px-8 text-[16px] font-medium transition-opacity disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
    style={{ background: V.acento, color: V.sobreAcento }}>{children}</button>
);

// Los precios de ejemplo de la muestra se dicen como tales: nada inventado sobre el negocio.
const Ejemplo = ({ que = "Precios" }: { que?: string }) => <p data-precios-ejemplo className="-mt-4 mb-8 inline-flex rounded-full px-4 py-1.5 text-[13px]" style={{ ...marco, color: V.texto }}>{que} de ejemplo: los pones tú.</p>;

const Nombre = ({ valor, poner }: { valor: string; poner: (v: string) => void }) => (
  <label className="block max-w-sm">
    <span className="text-[13px]" style={{ color: V.texto }}>Tu nombre (opcional)</span>
    <input value={valor} maxLength={40} onChange={(e) => poner(e.target.value)} autoComplete="given-name"
      className="mt-1 min-h-12 w-full rounded-full bg-transparent px-5 text-[16px] outline-none focus:shadow-[inset_0_0_0_2px_var(--m-acento)]" style={marco} />
  </label>
);

/** Con turnos bloqueados (sistema/151), la web en vivo avisa qué horas ya están tomadas (EnVivo las trae). */
export const EVENTO_OCUPADOS = "unmake:ocupados";
export const EVENTO_TURNO_FALLO = "unmake:turno-fallo";
/** La portada pide un día y una hora (HorasLibres, sistema/189): Turnos los deja elegidos. */
export const EVENTO_ELEGIR_TURNO = "unmake:elegir-turno";
type Ocupados = Record<string, [number, number, string?][]>;

export function Turnos({ c, t }: { c: ContenidoMuestra; t: ModuloTurnos }) {
  const [servicio, setServicio] = useState(0);
  const [dias, setDias] = useState<ReturnType<typeof diasConTurnos>>([]);
  const [ocupados, setOcupados] = useState<Ocupados>({});
  const [fallo, setFallo] = useState("");
  useEffect(() => {
    const f = (e: Event) => setFallo(String((e as CustomEvent<string>).detail ?? ""));
    addEventListener(EVENTO_TURNO_FALLO, f);
    return () => removeEventListener(EVENTO_TURNO_FALLO, f);
  }, []);
  useEffect(() => {
    if (!t.bloquear) return;
    const w = window as unknown as { __ocupados?: Ocupados };
    if (w.__ocupados) setOcupados(w.__ocupados);
    const f = (e: Event) => setOcupados((e as CustomEvent<Ocupados>).detail ?? {});
    addEventListener(EVENTO_OCUPADOS, f);
    return () => removeEventListener(EVENTO_OCUPADOS, f);
  }, [t.bloquear]);
  const [dia, setDia] = useState(0);
  const [hora, setHora] = useState("");
  const [todas, setTodas] = useState(false);
  const [nombre, setNombre] = useState("");
  // Mesa o clase (sistema/246): cambian las palabras, lo primero que se elige y cuándo una hora se da por llena.
  const tipo = t.tipo ?? "cita", P = PALABRAS_RESERVA[tipo];
  const [personas, setPersonas] = useState(2);
  const s = t.servicios[servicio] ?? t.servicios[0]!;
  // Con la hora de Cuenca del navegador: hoy no ofrece horas que ya pasaron.
  const pendiente = useRef<{ clave: string; hora: string } | undefined>(undefined);
  useEffect(() => {
    const ds = diasConTurnos(c.horario, t, s.minutos, new Date(), ocupados, s);
    setDias(ds); setHora("");
    if (pendiente.current) { aplicar(ds, pendiente.current); pendiente.current = undefined; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.horario, t, s, ocupados]);
  useEffect(() => {
    const f = (e: Event) => {
      const x = (e as CustomEvent<{ clave: string; hora: string }>).detail;
      // Las horas de la portada son del primer servicio: si había otro elegido, se cambia y se elige al recalcular.
      if (servicio !== 0 && t.servicios[0]!.minutos !== s.minutos) { pendiente.current = x; setServicio(0); return; }
      setServicio(0);
      aplicar(dias, x);
    };
    addEventListener(EVENTO_ELEGIR_TURNO, f);
    return () => removeEventListener(EVENTO_ELEGIR_TURNO, f);
  }, [dias, servicio, s.minutos, t.servicios]);
  function aplicar(ds: typeof dias, x?: { clave: string; hora: string }) {
    const i = ds.findIndex((d) => d.clave === x?.clave);
    if (!x || i < 0 || !ds[i]!.horas.includes(x.hora)) return;
    setDia(i); setHora(x.hora); setFallo("");
    if (ds[i]!.horas.indexOf(x.hora) >= 8) setTodas(true);
  }
  const d = dias[Math.min(dia, Math.max(0, dias.length - 1))];
  const mensaje = d && hora ? mensajeTurno(c.nombre, s.nombre, d.etiqueta, hora, nombre, { tipo, personas }) : "";
  const tope = Math.min(12, Math.max(1, t.personas ?? 8));
  return (
    <Caja id="turnos" eyebrow={P.eyebrow} titulo={P.titulo} bloquea={!!t.bloquear}>
      {t.ejemplo && <Ejemplo que="Días y horas" />}
      {tipo === "mesa" ? (<>
        <p className="mb-3 text-[14px]" style={{ color: V.texto }}>1 · Cuántos son</p>
        <div className="flex flex-wrap gap-2" data-personas>{Array.from({ length: tope }, (_, i) => i + 1).map((n) => <Chip key={n} activo={n === personas} data-personas-n={String(n)} onClick={() => setPersonas(n)}>{n}</Chip>)}</div>
        {(t.personas ?? 8) > tope && <p className="mt-2 text-[13px]" style={{ color: V.texto }}>¿Son más? Escríbenos y lo armamos.</p>}
      </>) : (<>
        <p className="mb-3 text-[14px]" style={{ color: V.texto }}>1 · {tipo === "clase" ? "Qué clase" : "Qué necesitas"}</p>
        <div className="flex flex-wrap gap-2">{t.servicios.map((x, i) => <Chip key={i} activo={i === servicio} data-servicio-turno={x.nombre} onClick={() => setServicio(i)}>{x.nombre}<span className="ml-2 text-[13px] opacity-70">{x.minutos} min</span></Chip>)}</div>
      </>)}
      <p className="mb-3 mt-8 text-[14px]" style={{ color: V.texto }}>2 · Qué día</p>
      {dias.length ? (
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">{dias.map((x, i) => <Chip key={x.clave} activo={i === dia} data-dia={x.clave} onClick={() => { setDia(i); setHora(""); }}>{x.etiqueta}</Chip>)}</div>
      ) : <p className="text-[15px]" style={{ color: V.texto }}>{tipo === "clase" ? "No quedan cupos en estos días. Escríbenos y te avisamos." : tipo === "mesa" ? "No hay mesas libres en estos días. Escríbenos y te buscamos una." : "No hay turnos libres en estos días. Escríbenos y te buscamos uno."}</p>}
      {d && (
        <>
          <p className="mb-3 mt-8 text-[14px]" style={{ color: V.texto }}>3 · A qué hora</p>
          {/* Ocho horas a la vista y el resto con «Más horas» (sistema/188): así no es una pared de botones. En una clase
              se ve cuántos lugares quedan (sistema/246). */}
          <div className={tipo === "clase" ? "flex flex-wrap gap-2" : "grid grid-cols-4 gap-2 sm:grid-cols-8"}>{(todas ? d.horas : d.horas.slice(0, 8)).map((h) => { const q = d.quedan?.[d.horas.indexOf(h)]; return <Chip key={h} activo={h === hora} data-hora={h} onClick={() => { setHora(h); setFallo(""); }}>{h}{tipo === "clase" && q !== undefined && <span data-quedan={String(q)} className="ml-2 text-[13px] opacity-70">{q === 1 ? "queda 1" : `quedan ${q}`}</span>}</Chip>; })}</div>
          {d.horas.length > 8 && <button type="button" data-mas-horas onClick={() => setTodas((x) => !x)} className="mt-3 min-h-11 text-[14px] font-medium underline underline-offset-4" style={{ color: V.tinta }}>{todas ? "Menos horas" : `Más horas (${d.horas.length - 8})`}</button>}
        </>
      )}
      <div className="mt-8 grid gap-4 sm:flex sm:items-end">
        <Nombre valor={nombre} poner={setNombre} />
        <Enviar mensaje={mensaje} listo={!!mensaje} turno={t.bloquear && d && hora ? { dia: d.clave, hora, servicio: s.nombre, nombre, ...(tipo === "mesa" ? { personas } : {}) } : undefined}>{hora && d ? `${tipo === "cita" ? "Pedir" : "Reservar"} ${d.etiqueta.toLowerCase()} a las ${hora}` : "Elige día y hora"}</Enviar>
      </div>
      {fallo && <p role="alert" data-turno-fallo className="mt-3 text-[14px] font-medium" style={{ color: V.acento }}>{fallo}</p>}
      <p className="mt-3 text-[13px]" style={{ color: V.texto }}>{!t.bloquear ? "Te llega la confirmación por WhatsApp." : tipo === "mesa" ? "La mesa queda separada para ti; te confirmamos por WhatsApp." : tipo === "clase" ? "Tu cupo queda separado; te confirmamos por WhatsApp." : "La hora queda separada para ti; te confirmamos por WhatsApp."}</p>
    </Caja>
  );
}

export function Catalogo({ c, k }: { c: ContenidoMuestra; k: ModuloCatalogo }) {
  const [n, setN] = useState<Record<number, number>>({});
  const [nombre, setNombre] = useState("");
  const grupos = useMemo(() => {
    const g = new Map<string, number[]>();
    k.items.forEach((x, i) => g.set(x.grupo ?? "", [...(g.get(x.grupo ?? "") ?? []), i]));
    return [...g.entries()];
  }, [k.items]);
  const cuantos = Object.values(n).reduce((s, x) => s + x, 0);
  const { total, texto } = mensajePedido(c.nombre, k.items, n, nombre);
  const cambiar = (i: number, d: number) => setN((x) => ({ ...x, [i]: Math.max(0, Math.min(99, (x[i] ?? 0) + d)) }));
  return (
    <Caja id="catalogo" eyebrow="Pedidos" titulo={k.titulo}>
      {k.ejemplo && <Ejemplo />}
      <div className="grid gap-10">
        {grupos.map(([g, idx]) => (
          <div key={g}>
            {g && <p className="mb-2 text-[13px] uppercase tracking-[.14em]" style={{ color: V.texto }}>{g}</p>}
            <ul className="grid gap-px" style={{ background: V.linea }}>
              {idx.map((i) => { const x = k.items[i]!; const q = n[i] ?? 0; return (
                <li key={i} data-producto={x.nombre} className="flex min-h-[72px] items-center gap-4 py-3" style={{ background: V.fondo }}>
                  <div className="min-w-0 flex-1">
                    <p className="text-[17px]">{x.nombre}</p>
                    {x.detalle && <p className="text-[14px]" style={{ color: V.texto }}>{x.detalle}</p>}
                  </div>
                  <p className="shrink-0 text-[16px] tabular-nums">{x.precio ? dolares(x.precio) : <span style={{ color: V.texto }}>Consultar</span>}</p>
                  <div className="flex shrink-0 items-center rounded-full" style={marco}>
                    <button type="button" aria-label={`Quitar ${x.nombre}`} disabled={!q} onClick={() => cambiar(i, -1)} className="grid h-11 w-11 place-items-center text-[20px] disabled:opacity-30">−</button>
                    <span aria-live="polite" className="w-6 text-center tabular-nums">{q}</span>
                    <button type="button" aria-label={`Agregar ${x.nombre}`} onClick={() => cambiar(i, 1)} className="grid h-11 w-11 place-items-center text-[20px]">+</button>
                  </div>
                </li>
              ); })}
            </ul>
          </div>
        ))}
      </div>
      {/* El pedido, siempre a mano mientras eliges: abajo y pegado en el celular. */}
      <div data-pedido className="sticky bottom-3 z-20 mt-8 grid gap-4 rounded-[24px] p-4 sm:flex sm:items-end sm:justify-between md:p-5" style={{ background: V.bloque, color: V.sobreBloque }}>
        <div>
          <p className="text-[14px] opacity-80">{cuantos ? `${cuantos} ${cuantos === 1 ? "producto" : "productos"}` : "Tu pedido está vacío"}</p>
          <p className="text-[28px] font-medium tabular-nums">{dolares(total)}</p>
        </div>
        <div className="grid gap-3 sm:flex sm:items-end">
          {cuantos > 0 && <input value={nombre} maxLength={40} onChange={(e) => setNombre(e.target.value)} placeholder="Tu nombre (opcional)" aria-label="Tu nombre" className="min-h-12 rounded-full bg-white/15 px-5 text-[16px] outline-none placeholder:text-current placeholder:opacity-60" />}
          <Enviar mensaje={texto} listo={cuantos > 0}>Pedir por WhatsApp</Enviar>
        </div>
      </div>
    </Caja>
  );
}

export function Cotizador({ c, k }: { c: ContenidoMuestra; k: ModuloCotizador }) {
  const [el, setEl] = useState<number[]>([]);
  const [nombre, setNombre] = useState("");
  const listo = k.preguntas.every((_, i) => el[i] !== undefined);
  const r = estimarCotizacion(k, el);
  return (
    <Caja id="cotizador" eyebrow="Cotizador" titulo={k.titulo}>
      {k.ejemplo && <Ejemplo />}
      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <div className="grid gap-8">
          {k.preguntas.map((p, i) => (
            <fieldset key={i}>
              <legend className="mb-3 text-[17px]">{i + 1}. {p.texto}</legend>
              <div className="flex flex-wrap gap-2">{p.opciones.map((o, j) => <Chip key={j} activo={el[i] === j} data-opcion={o.nombre} onClick={() => setEl((x) => { const y = [...x]; y[i] = j; return y; })}>{o.nombre}</Chip>)}</div>
            </fieldset>
          ))}
        </div>
        <div className="self-start rounded-[28px] p-6 md:p-8 lg:sticky lg:top-24" style={{ background: V.suave }}>
          <p className="text-[14px]" style={{ color: V.texto }}>{listo ? "Tu precio estimado" : `Responde ${k.preguntas.length - el.filter((x) => x !== undefined).length} más para ver tu precio`}</p>
          <p data-rango className="mt-2 text-[clamp(32px,5vw,48px)] leading-none tabular-nums transition-opacity" style={{ opacity: listo ? 1 : 0.3 }}>{listo ? `${dolares(r.desde)} – ${dolares(r.hasta)}` : "USD — "}</p>
          <p className="mt-3 text-[13px]" style={{ color: V.texto }}>Es un estimado: el precio final te lo confirmamos por WhatsApp.</p>
          <div className="mt-6 grid gap-4"><Nombre valor={nombre} poner={setNombre} /><Enviar mensaje={listo ? mensajeCotizacion(c.nombre, k, el, nombre) : ""} listo={listo}>Pedir mi cotización</Enviar></div>
        </div>
      </div>
    </Caja>
  );
}
