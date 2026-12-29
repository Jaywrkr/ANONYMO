"use client";

// Los módulos de la web Unmake (sistema/150), dentro de cualquiera de las 16 plantillas: toman su letra y sus colores
// (variables --m-*). Todo termina en un botón que abre su WhatsApp con el mensaje armado (data-demo + data-mensaje:
// en la muestra se explica; en la web en vivo, EnVivo lo manda). Las horas libres se calculan en el navegador.
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import type { Nota } from "@anonymo/pipeline/src/prospectos/notas.ts";
import { diasConTurnos, estadiaNoSePuede, fechaCorta, hoyClave, nochesEntre, dolares, estimarCotizacion, mensajeCotizacion, mensajePedido, mensajeTurno, PALABRAS_RESERVA, type ModuloCatalogo, type ModuloCotizador, type ModuloTurnos } from "@anonymo/pipeline/src/prospectos/modulos.ts";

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
const Enviar = ({ mensaje, listo, children, turno }: { mensaje: string; listo: boolean; children: ReactNode; turno?: { dia: string; hora: string; servicio: string; nombre: string; telefono?: string; personas?: number; con?: string; noches?: number } }) => (
  <button type="button" data-demo data-mensaje={mensaje} data-turno={turno ? JSON.stringify(turno) : undefined} disabled={!listo}
    className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full px-8 text-[16px] font-medium transition-opacity disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
    style={{ background: V.acento, color: V.sobreAcento }}>{children}</button>
);

// Los precios de ejemplo de la muestra se dicen como tales: nada inventado sobre el negocio.
const Ejemplo = ({ que = "Precios" }: { que?: string }) => <p data-precios-ejemplo className="-mt-4 mb-8 inline-flex rounded-full px-4 py-1.5 text-[13px]" style={{ ...marco, color: V.texto }}>{que} de ejemplo: los pones tú.</p>;

const Nombre = ({ valor, poner, etiqueta = "Tu nombre (opcional)" }: { valor: string; poner: (v: string) => void; etiqueta?: string }) => (
  <label className="block max-w-sm">
    <span className="text-[13px]" style={{ color: V.texto }}>{etiqueta}</span>
    <input value={valor} maxLength={40} onChange={(e) => poner(e.target.value)} autoComplete="given-name"
      className="mt-1 min-h-12 w-full rounded-full bg-transparent px-5 text-[16px] outline-none focus:shadow-[inset_0_0_0_2px_var(--m-acento)]" style={marco} />
  </label>
);

/** Su WhatsApp, opcional (sistema/255): con él, el negocio le escribe desde su panel. */
const Telefono = ({ valor, poner }: { valor: string; poner: (v: string) => void }) => (
  <label className="block max-w-sm">
    <span className="text-[13px]" style={{ color: V.texto }}>Tu WhatsApp (opcional)</span>
    <input value={valor} maxLength={16} inputMode="tel" autoComplete="tel" data-telefono-reserva onChange={(e) => poner(e.target.value)} placeholder="099 123 4567"
      className="mt-1 min-h-12 w-full rounded-full bg-transparent px-5 text-[16px] outline-none focus:shadow-[inset_0_0_0_2px_var(--m-acento)]" style={marco} />
  </label>
);

/** Con turnos bloqueados (sistema/151), la web en vivo avisa qué horas ya están tomadas (EnVivo las trae). */
export const EVENTO_OCUPADOS = "unmake:ocupados";
export const EVENTO_TURNO_FALLO = "unmake:turno-fallo";
/** La web en vivo separó la reserva (sistema/247): el módulo guarda su llave en este navegador para poder cancelarla. */
export const EVENTO_RESERVADA = "unmake:reservada";
type Guardada = { id: string; llave: string; dia: string; hora: string; servicio: string; personas?: number; noches?: number };
const DIAS_C = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"], MESES_C = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const diaBonito = (clave: string) => { const [a, m, d] = clave.split("-").map(Number); return `${DIAS_C[new Date(a!, m! - 1, d!).getDay()]} ${d} ${MESES_C[m! - 1]}`; };
const noPaso = (clave: string) => { const [a, m, d] = clave.split("-").map(Number); const h = new Date(); return new Date(a!, m! - 1, d!).getTime() >= new Date(h.getFullYear(), h.getMonth(), h.getDate()).getTime(); };
/** La web en vivo deja su dirección aquí (EnVivo): en la muestra no hay, y cancelar o anotarse solo se explican. */
const webEnVivo = () => (window as unknown as { __webUnmake?: string }).__webUnmake;
const llaveGuardado = (web: string) => `unmake:reservas:${web}`;
function leerGuardadas(web: string): Guardada[] { try { return (JSON.parse(localStorage.getItem(llaveGuardado(web)) ?? "[]") as Guardada[]).filter((g) => g?.id && g.llave && noPaso(g.dia)); } catch { return []; } }
function guardarGuardadas(web: string, l: Guardada[]) { try { localStorage.setItem(llaveGuardado(web), JSON.stringify(l.slice(-6))); } catch { /* sin almacenamiento, solo no se recuerda */ } }
async function mandar(web: string, cuerpo: Record<string, unknown>) {
  const r = await fetch(`/w/${web}/_turno`, { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify(cuerpo) });
  const j = (await r.json().catch(() => ({}))) as { error?: string; ocupados?: Ocupados };
  if (j.ocupados) { (window as unknown as { __ocupados?: Ocupados }).__ocupados = j.ocupados; dispatchEvent(new CustomEvent(EVENTO_OCUPADOS, { detail: j.ocupados })); }
  if (!r.ok) throw new Error(j.error ?? "No se pudo. Inténtalo otra vez o escríbenos por WhatsApp.");
}
/** La reserva quedó hecha (sistema/255): se dice aquí mismo, en la web, sin mandar a nadie a WhatsApp. Avisar por
 *  WhatsApp es un paso más, a un toque, para quien quiera. */
function Hecha({ sin }: { sin?: string }) {
  const [x, setX] = useState<{ que: string; cuando: string; mensaje: string } | null>(null);
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const f = (e: Event) => {
      const d = (e as CustomEvent<{ pedido?: string; mensaje?: string }>).detail;
      try {
        const p = JSON.parse(d?.pedido ?? "{}") as Guardada;
        if (!p.dia) return;
        const [a, m, dd] = p.dia.split("-").map(Number);
        const fin = p.noches ? new Date(a!, m! - 1, dd! + p.noches) : undefined;
        const cuando = fin ? `${diaBonito(p.dia)} → ${diaBonito(`${fin.getFullYear()}-${fin.getMonth() + 1}-${fin.getDate()}`)}` : `${diaBonito(p.dia)} · ${p.hora}`;
        setX({ que: `${p.servicio}${p.personas ? ` · para ${p.personas}` : ""}`, cuando, mensaje: d?.mensaje ?? "" });
      } catch { /* sin detalle, no se muestra */ }
    };
    addEventListener(EVENTO_RESERVADA, f);
    return () => removeEventListener(EVENTO_RESERVADA, f);
  }, []);
  useEffect(() => { if (x) caja.current?.scrollIntoView({ behavior: "smooth", block: "center" }); }, [x]);
  if (!x) return null;
  return (
    <div ref={caja} role="status" data-reserva-hecha className="mb-6 grid gap-4 rounded-[22px] p-5 sm:flex sm:items-center" style={{ background: V.acento, color: V.sobreAcento }}>
      <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[20px]" style={{ background: V.sobreAcento, color: V.acento }}>✓</span>
      <span className="min-w-0">
        <span className="block text-[18px] font-medium leading-tight">Reserva hecha</span>
        <span className="mt-0.5 block text-[15px]">{x.cuando} · {x.que}</span>
        <span className="mt-1 block text-[13px] opacity-85">Tu lugar ya está separado. {sin ?? "Si no puedes venir, cancélala aquí abajo."}</span>
      </span>
      <span className="flex flex-wrap gap-2 sm:ml-auto">
        {x.mensaje && <button type="button" data-demo data-directo data-avisar-wa data-mensaje={x.mensaje} className="inline-flex min-h-11 items-center rounded-full px-4 text-[14px] font-medium" style={{ background: V.sobreAcento, color: V.acento }}>Avisar por WhatsApp</button>}
        <button type="button" data-cerrar-hecha onClick={() => setX(null)} className="inline-flex min-h-11 items-center rounded-full px-4 text-[14px]" style={{ boxShadow: "inset 0 0 0 1px currentColor" }}>Listo</button>
      </span>
    </div>
  );
}

/** La portada pide un día y una hora (HorasLibres, sistema/189): Turnos los deja elegidos. */
export const EVENTO_ELEGIR_TURNO = "unmake:elegir-turno";
type Ocupados = Record<string, [number, number, string?, number?][]>;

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
  const [tel, setTel] = useState("");
  // Mesa o clase (sistema/246): cambian las palabras, lo primero que se elige y cuándo una hora se da por llena.
  const tipo = t.tipo ?? "cita", P = PALABRAS_RESERVA[tipo];
  const [personas, setPersonas] = useState(2);
  // Con quién (sistema/250): vacío = cualquiera. Solo en turnos con cita y con más de una persona en el equipo.
  const [con, setCon] = useState("");
  const equipo = (t.tipo ?? "cita") === "cita" && (t.equipo?.length ?? 0) > 1;
  const s = t.servicios[servicio] ?? t.servicios[0]!;
  // Lo que esta persona reservó desde este navegador (sistema/247): lo puede cancelar ella misma.
  const [mias, setMias] = useState<Guardada[]>([]);
  const [porCancelar, setPorCancelar] = useState("");
  const [avisoMio, setAvisoMio] = useState("");
  // Lista de espera de una clase llena.
  const [llena, setLlena] = useState("");
  const [telefono, setTelefono] = useState("");
  const [espera, setEspera] = useState<{ ok: boolean; texto: string } | null>(null);
  const [enviando, setEnviando] = useState(false);
  useEffect(() => {
    // EnVivo deja la dirección de la web al montarse, un instante después que este módulo.
    const espera0 = setTimeout(() => { const web = webEnVivo(); if (web) setMias(leerGuardadas(web)); }, 0);
    const f = (e: Event) => {
      const x = (e as CustomEvent<{ id: string; llave: string; pedido?: string }>).detail;
      const w = webEnVivo();
      if (!w || !x?.llave) return;
      try {
        const p = JSON.parse(x.pedido ?? "{}") as { dia: string; hora: string; servicio: string; personas?: number };
        const l = [...leerGuardadas(w), { id: x.id, llave: x.llave, dia: p.dia, hora: p.hora, servicio: p.servicio, ...(p.personas ? { personas: p.personas } : {}) }];
        guardarGuardadas(w, l); setMias(l); setAvisoMio(""); setHora("");
      } catch { /* no se recuerda */ }
    };
    addEventListener(EVENTO_RESERVADA, f);
    return () => { clearTimeout(espera0); removeEventListener(EVENTO_RESERVADA, f); };
  }, []);
  async function cancelar(g: Guardada) {
    const web = webEnVivo();
    if (!web || enviando) return;
    setEnviando(true);
    try {
      await mandar(web, { cancelar: g.id, llave: g.llave });
      const l = leerGuardadas(web).filter((x) => x.id !== g.id);
      guardarGuardadas(web, l); setMias(l); setPorCancelar("");
      setAvisoMio(`Listo: cancelamos tu ${P.uno} del ${diaBonito(g.dia)} a las ${g.hora}.`);
    } catch (e) { setAvisoMio((e as Error).message); }
    finally { setEnviando(false); }
  }
  async function anotarme(d0: { clave: string; etiqueta: string }) {
    const web = webEnVivo();
    if (!web) { setEspera({ ok: true, texto: "En tu web, esto anota a la persona en la lista de espera y tú la ves en tu panel." }); return; }
    if (enviando) return;
    setEnviando(true); setEspera(null);
    try {
      await mandar(web, { espera: true, dia: d0.clave, hora: llena, servicio: s.nombre, nombre, telefono });
      setEspera({ ok: true, texto: `Anotado. Si se libera un lugar en ${s.nombre}, ${d0.etiqueta.toLowerCase()} a las ${llena}, te escribimos por WhatsApp.` });
      setLlena("");
    } catch (e) { setEspera({ ok: false, texto: (e as Error).message }); }
    finally { setEnviando(false); }
  }
  // Con la hora de Cuenca del navegador: hoy no ofrece horas que ya pasaron.
  const pendiente = useRef<{ clave: string; hora: string } | undefined>(undefined);
  useEffect(() => {
    const ds = diasConTurnos(c.horario, t, s.minutos, new Date(), ocupados, s, personas, equipo ? con : "");
    setDias(ds); setHora(""); setLlena("");
    if (pendiente.current) { aplicar(ds, pendiente.current); pendiente.current = undefined; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.horario, t, s, ocupados, personas, con, equipo]);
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
  const mensaje = d && hora ? mensajeTurno(c.nombre, s.nombre, d.etiqueta, hora, nombre, { tipo, personas, con: equipo ? con : undefined }) : "";
  const tope = Math.min(12, Math.max(1, t.personas ?? 8));
  return (
    <Caja id="turnos" eyebrow={P.eyebrow} titulo={P.titulo} bloquea={!!t.bloquear}>
      <Hecha />
      {(mias.length > 0 || avisoMio) && (
        <div data-mis-reservas className="mb-8 grid gap-2 rounded-[22px] p-4" style={marco}>
          {mias.length > 0 && <p className="text-[13px]" style={{ color: V.texto }}>{mias.length === 1 ? "Tienes una reserva" : "Tus reservas"}</p>}
          {mias.map((g) => (
            <div key={g.id} data-mi-reserva={g.id} className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="text-[15px] font-medium">{diaBonito(g.dia)} · {g.hora}</span>
              <span className="text-[14px]" style={{ color: V.texto }}>{g.servicio}{g.personas ? ` para ${g.personas}` : ""}</span>
              {porCancelar === g.id
                ? <span className="ml-auto flex gap-2"><button type="button" data-si-cancelar disabled={enviando} onClick={() => void cancelar(g)} className="min-h-11 rounded-full px-4 text-[14px] font-medium disabled:opacity-60" style={{ background: V.acento, color: V.sobreAcento }}>{enviando ? "Cancelando…" : "Sí, cancelar"}</button><button type="button" onClick={() => setPorCancelar("")} className="min-h-11 rounded-full px-4 text-[14px]" style={marco}>No</button></span>
                : <button type="button" data-cancelar-reserva onClick={() => { setPorCancelar(g.id); setAvisoMio(""); }} className="ml-auto min-h-11 rounded-full px-4 text-[14px]" style={marco}>Cancelar</button>}
            </div>
          ))}
          {avisoMio && <p role="status" data-aviso-reserva className="text-[14px]" style={{ color: V.texto }}>{avisoMio}</p>}
        </div>
      )}
      {t.ejemplo && <Ejemplo que="Días y horas" />}
      {tipo === "mesa" ? (<>
        <p className="mb-3 text-[14px]" style={{ color: V.texto }}>1 · Cuántos son</p>
        <div className="flex flex-wrap gap-2" data-personas>{Array.from({ length: tope }, (_, i) => i + 1).map((n) => <Chip key={n} activo={n === personas} data-personas-n={String(n)} onClick={() => setPersonas(n)}>{n}</Chip>)}</div>
        {(t.personas ?? 8) > tope && <p className="mt-2 text-[13px]" style={{ color: V.texto }}>¿Son más? Escríbenos y lo armamos.</p>}
      </>) : (<>
        <p className="mb-3 text-[14px]" style={{ color: V.texto }}>1 · {tipo === "clase" ? "Qué clase" : "Qué necesitas"}</p>
        <div className="flex flex-wrap gap-2">{t.servicios.map((x, i) => <Chip key={i} activo={i === servicio} data-servicio-turno={x.nombre} onClick={() => setServicio(i)}>{x.nombre}<span className="ml-2 text-[13px] opacity-70">{x.minutos} min</span></Chip>)}</div>
      </>)}
      {equipo && (<>
        <p className="mb-3 mt-8 text-[14px]" style={{ color: V.texto }}>Con quién</p>
        <div className="flex flex-wrap gap-2" data-con-quien>
          <Chip activo={!con} data-con="" onClick={() => setCon("")}>Cualquiera</Chip>
          {t.equipo!.map((p) => <Chip key={p} activo={con === p} data-con={p} onClick={() => setCon(p)}>{p}</Chip>)}
        </div>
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
          <div className={tipo === "clase" ? "flex flex-wrap gap-2" : "grid grid-cols-4 gap-2 sm:grid-cols-8"}>{(todas ? d.horas : d.horas.slice(0, 8)).map((h) => { const q = d.quedan?.[d.horas.indexOf(h)]; return <Chip key={h} activo={h === hora} data-hora={h} onClick={() => { setHora(h); setFallo(""); setLlena(""); setEspera(null); }}>{h}{tipo === "clase" && q !== undefined && <span data-quedan={String(q)} className="ml-2 text-[13px] opacity-70">{q === 1 ? "queda 1" : `quedan ${q}`}</span>}</Chip>; })}</div>
          {tipo === "clase" && !!t.bloquear && !!d.llenas?.length && (
            <div className="mt-2 flex flex-wrap gap-2">{d.llenas.map((h) => <Chip key={h} activo={h === llena} data-llena={h} onClick={() => { setLlena(h === llena ? "" : h); setHora(""); setEspera(null); }}>{h}<span className="ml-2 text-[13px] opacity-70">llena · lista de espera</span></Chip>)}</div>
          )}
          {d.horas.length > 8 && <button type="button" data-mas-horas onClick={() => setTodas((x) => !x)} className="mt-3 min-h-11 text-[14px] font-medium underline underline-offset-4" style={{ color: V.tinta }}>{todas ? "Menos horas" : `Más horas (${d.horas.length - 8})`}</button>}
        </>
      )}
      {llena && d && (
        <div data-lista-espera className="mt-8 grid gap-4 rounded-[22px] p-4 sm:flex sm:items-end" style={marco}>
          <p className="text-[14px] sm:max-w-[220px]" style={{ color: V.texto }}>{s.nombre}, {d.etiqueta.toLowerCase()} a las {llena}, está llena. Déjanos tu WhatsApp y te avisamos si se libera un lugar.</p>
          <Nombre valor={nombre} poner={setNombre} etiqueta="Tu nombre" />
          <label className="block max-w-sm">
            <span className="text-[13px]" style={{ color: V.texto }}>Tu WhatsApp</span>
            <input value={telefono} maxLength={16} inputMode="tel" autoComplete="tel" data-telefono-espera onChange={(e) => setTelefono(e.target.value)} placeholder="099 123 4567"
              className="mt-1 min-h-12 w-full rounded-full bg-transparent px-5 text-[16px] outline-none focus:shadow-[inset_0_0_0_2px_var(--m-acento)]" style={marco} />
          </label>
          <button type="button" data-anotarme disabled={enviando} onClick={() => void anotarme(d)} className="inline-flex min-h-14 w-full items-center justify-center rounded-full px-8 text-[16px] font-medium disabled:opacity-60 sm:w-auto" style={{ background: V.acento, color: V.sobreAcento }}>{enviando ? "Anotando…" : "Avísenme"}</button>
        </div>
      )}
      {espera && <p role="status" data-aviso-espera className="mt-3 text-[14px] font-medium" style={{ color: espera.ok ? V.tinta : V.acento }}>{espera.texto}</p>}
      <div className={`mt-8 gap-4 sm:items-end ${llena ? "hidden" : "grid sm:flex"}`}>
        {/* Con la reserva guardada (sistema/255), el negocio necesita saber quién viene: el nombre se pide; el WhatsApp es opcional. */}
        <Nombre valor={nombre} poner={setNombre} etiqueta={t.bloquear ? "Tu nombre" : undefined} />
        {t.bloquear && <Telefono valor={tel} poner={setTel} />}
        <Enviar mensaje={mensaje} listo={!!mensaje && (!t.bloquear || nombre.trim().length > 1)} turno={t.bloquear && d && hora ? { dia: d.clave, hora, servicio: s.nombre, nombre, ...(tel.trim() ? { telefono: tel.trim() } : {}), ...(tipo === "mesa" ? { personas } : {}), ...(equipo && con ? { con } : {}) } : undefined}>{hora && d ? (t.bloquear && nombre.trim().length < 2 ? "Pon tu nombre para reservar" : `${tipo === "cita" ? "Pedir" : "Reservar"} ${d.etiqueta.toLowerCase()} a las ${hora}`) : "Elige día y hora"}</Enviar>
      </div>
      {fallo && <p role="alert" data-turno-fallo className="mt-3 text-[14px] font-medium" style={{ color: V.acento }}>{fallo}</p>}
      <p className="mt-3 text-[13px]" style={{ color: V.texto }}>{!t.bloquear ? "Te llega la confirmación por WhatsApp." : tipo === "mesa" ? "La mesa queda separada al instante. La puedes cancelar aquí mismo." : tipo === "clase" ? "Tu cupo queda separado al instante. Lo puedes cancelar aquí mismo." : "La hora queda separada al instante. La puedes cancelar aquí mismo."}</p>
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

// ——— Una parte propia del negocio (sistema/250): título, texto y, si quiere, foto y botón. Toma la letra y los colores
// del diseño, como los módulos. El botón de WhatsApp usa el mismo camino que todos (data-demo + data-mensaje). ———
export function ParteNota({ n }: { n: Nota }) {
  const parrafos = n.texto.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  return (
    <section id={`nota-${n.id}`} data-nota={n.id} className="mx-auto max-w-[1180px] scroll-mt-20 px-5 py-16 md:scroll-mt-24 md:px-8 md:py-24" style={{ color: V.tinta }}>
      <div className={n.foto ? "grid items-center gap-8 md:grid-cols-2 md:gap-14" : "max-w-[720px]"}>
        <div>
          <h2 className="text-[clamp(30px,4.6vw,52px)] leading-[1.02] tracking-[-0.02em]" style={{ fontFamily: "var(--m-fuente-titulo, inherit)", fontStyle: "var(--m-estilo-titulo, normal)", fontWeight: "var(--m-peso-titulo, inherit)" as unknown as number }}>{n.titulo}</h2>
          {parrafos.map((p, i) => <p key={i} className="mt-5 whitespace-pre-line text-[16px] leading-relaxed md:text-[17px]" style={{ color: V.texto }}>{p}</p>)}
          {n.boton && (n.boton.tipo === "enlace"
            ? <a href={n.boton.valor} target="_blank" rel="noopener noreferrer" data-boton-nota className="mt-8 inline-flex min-h-14 items-center justify-center rounded-full px-8 text-[16px] font-medium" style={{ background: V.acento, color: V.sobreAcento }}>{n.boton.texto}</a>
            : <button type="button" data-demo data-boton-nota data-mensaje={n.boton.valor || `Hola, vi «${n.titulo}» en su web y quiero saber más.`} className="mt-8 inline-flex min-h-14 items-center justify-center rounded-full px-8 text-[16px] font-medium" style={{ background: V.acento, color: V.sobreAcento }}>{n.boton.texto}</button>)}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {n.foto && <img src={n.foto} alt={n.titulo} loading="lazy" className="aspect-[4/3] w-full rounded-[22px] object-cover" style={marco} />}
      </div>
    </section>
  );
}

// ——— Reserva por noches (sistema/251): hoteles, hostales, cabañas. Se elige habitación, llegada, salida y cuántos son.
// Con «contar» encendido, las noches tomadas ya no se pueden pedir y quien reservó cancela desde aquí mismo. ———
const aCampo = (clave: string) => clave.split("-").map((x, i) => (i ? x.padStart(2, "0") : x)).join("-");
const deCampo = (v: string) => (/^\d{4}-\d\d-\d\d$/.test(v) ? v.split("-").map(Number).join("-") : "");
const sumar = (clave: string, dias: number) => { const [a, m, d] = clave.split("-").map(Number); const f = new Date(a!, m! - 1, d! + dias); return `${f.getFullYear()}-${f.getMonth() + 1}-${f.getDate()}`; };

export function Estadia({ c, t }: { c: ContenidoMuestra; t: ModuloTurnos }) {
  const P = PALABRAS_RESERVA.estadia;
  const [cual, setCual] = useState(0);
  const s = t.servicios[cual] ?? t.servicios[0]!;
  const [hoy, setHoy] = useState("");
  const [llegada, setLlegada] = useState("");
  const [salida, setSalida] = useState("");
  const [personas, setPersonas] = useState(2);
  const [nombre, setNombre] = useState("");
  const [tel, setTel] = useState("");
  const [ocupados, setOcupados] = useState<Ocupados>({});
  const [fallo, setFallo] = useState("");
  const [mias, setMias] = useState<Guardada[]>([]);
  const [porCancelar, setPorCancelar] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);
  // Las fechas se ponen en el navegador (no al dibujar en el servidor): así «hoy» es el de quien mira.
  useEffect(() => { const h = hoyClave(); setHoy(h); setLlegada(sumar(h, 1)); setSalida(sumar(h, 2)); }, []);
  useEffect(() => { if (personas > (s.capacidad ?? 2)) setPersonas(s.capacidad ?? 2); }, [s, personas]);
  useEffect(() => {
    const f = (e: Event) => setFallo(String((e as CustomEvent<string>).detail ?? ""));
    const o = (e: Event) => setOcupados((e as CustomEvent<Ocupados>).detail ?? {});
    const r = (e: Event) => {
      const x = (e as CustomEvent<{ id: string; llave: string; pedido?: string }>).detail;
      const w = webEnVivo();
      if (!w || !x?.llave) return;
      try {
        const p = JSON.parse(x.pedido ?? "{}") as Guardada;
        const l = [...leerGuardadas(w), { id: x.id, llave: x.llave, dia: p.dia, hora: p.hora, servicio: p.servicio, personas: p.personas, noches: p.noches }];
        guardarGuardadas(w, l); setMias(l); setAviso("");
      } catch { /* no se recuerda */ }
    };
    addEventListener(EVENTO_TURNO_FALLO, f); addEventListener(EVENTO_OCUPADOS, o); addEventListener(EVENTO_RESERVADA, r);
    const ya = (window as unknown as { __ocupados?: Ocupados }).__ocupados;
    if (ya) setOcupados(ya);
    const t0 = setTimeout(() => { const w = webEnVivo(); if (w) setMias(leerGuardadas(w)); }, 0);
    return () => { clearTimeout(t0); removeEventListener(EVENTO_TURNO_FALLO, f); removeEventListener(EVENTO_OCUPADOS, o); removeEventListener(EVENTO_RESERVADA, r); };
  }, []);
  const noches = llegada && salida ? nochesEntre(llegada, salida) : 0;
  const no = !hoy ? "" : noches < 1 ? "La salida va después de la llegada." : estadiaNoSePuede(t, s, llegada, noches, personas, t.bloquear ? ocupados : {}) ?? "";
  const listo = !!hoy && !no;
  const total = listo && s.precio ? s.precio * noches : 0;
  const mensaje = listo ? mensajeTurno(c.nombre, s.nombre, fechaCorta(llegada), "", nombre, { tipo: "estadia", personas, noches, salida: fechaCorta(salida) }) : "";
  async function cancelar(g: Guardada) {
    const web = webEnVivo();
    if (!web || enviando) return;
    setEnviando(true);
    try {
      await mandar(web, { cancelar: g.id, llave: g.llave });
      const l = leerGuardadas(web).filter((x) => x.id !== g.id);
      guardarGuardadas(web, l); setMias(l); setPorCancelar("");
      setAviso(`Listo: cancelamos tu reserva del ${fechaCorta(g.dia)}.`);
    } catch (e) { setAviso((e as Error).message); }
    finally { setEnviando(false); }
  }
  const fecha = "mt-1 min-h-12 w-full rounded-full bg-transparent px-5 text-[16px] outline-none focus:shadow-[inset_0_0_0_2px_var(--m-acento)]";
  return (
    <Caja id="turnos" eyebrow={P.eyebrow} titulo={P.titulo} bloquea={!!t.bloquear}>
      <Hecha />
      {t.ejemplo && <Ejemplo que="Habitaciones" />}
      {(mias.length > 0 || aviso) && (
        <div data-mis-reservas className="mb-8 grid gap-2 rounded-[22px] p-4" style={marco}>
          {mias.length > 0 && <p className="text-[13px]" style={{ color: V.texto }}>{mias.length === 1 ? "Tienes una reserva" : "Tus reservas"}</p>}
          {mias.map((g) => (
            <div key={g.id} data-mi-reserva={g.id} className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="text-[15px] font-medium">{g.noches ? `${fechaCorta(g.dia)} → ${fechaCorta(sumar(g.dia, g.noches))}` : `${fechaCorta(g.dia)} · ${g.hora}`}</span>
              <span className="text-[14px]" style={{ color: V.texto }}>{g.servicio}{g.personas ? ` para ${g.personas}` : ""}</span>
              {porCancelar === g.id
                ? <span className="ml-auto flex gap-2"><button type="button" data-si-cancelar disabled={enviando} onClick={() => void cancelar(g)} className="min-h-11 rounded-full px-4 text-[14px] font-medium disabled:opacity-60" style={{ background: V.acento, color: V.sobreAcento }}>{enviando ? "Cancelando…" : "Sí, cancelar"}</button><button type="button" onClick={() => setPorCancelar("")} className="min-h-11 rounded-full px-4 text-[14px]" style={marco}>No</button></span>
                : <button type="button" data-cancelar-reserva onClick={() => { setPorCancelar(g.id); setAviso(""); }} className="ml-auto min-h-11 rounded-full px-4 text-[14px]" style={marco}>Cancelar</button>}
            </div>
          ))}
          {aviso && <p role="status" data-aviso-reserva className="text-[14px]" style={{ color: V.texto }}>{aviso}</p>}
        </div>
      )}
      <p className="mb-3 text-[14px]" style={{ color: V.texto }}>1 · Qué habitación</p>
      <div className="grid gap-2 sm:grid-cols-2" data-habitaciones>
        {t.servicios.map((x, i) => (
          <button key={i} type="button" aria-pressed={i === cual} data-habitacion={x.nombre} onClick={() => { setCual(i); setFallo(""); }}
            className="flex min-h-16 items-center justify-between gap-4 rounded-[22px] px-5 py-3 text-left transition" style={i === cual ? { background: V.acento, color: V.sobreAcento } : marco}>
            <span><span className="block text-[16px] font-medium">{x.nombre}</span><span className="block text-[13px] opacity-75">Para {x.capacidad ?? 2} {(x.capacidad ?? 2) === 1 ? "persona" : "personas"}</span></span>
            {!!x.precio && <span className="shrink-0 text-right text-[15px] font-medium" data-precio-noche>{dolares(x.precio)}<span className="block text-[12px] font-normal opacity-75">por noche</span></span>}
          </button>
        ))}
      </div>
      <p className="mb-3 mt-8 text-[14px]" style={{ color: V.texto }}>2 · Cuándo</p>
      <div className="grid max-w-xl gap-4 sm:grid-cols-2">
        <label className="block"><span className="text-[13px]" style={{ color: V.texto }}>Llegada</span>
          <input type="date" data-llegada value={llegada ? aCampo(llegada) : ""} min={hoy ? aCampo(hoy) : undefined} onChange={(e) => { const v = deCampo(e.target.value); if (!v) return; setLlegada(v); setFallo(""); if (!salida || nochesEntre(v, salida) < 1) setSalida(sumar(v, 1)); }} className={fecha} style={marco} /></label>
        <label className="block"><span className="text-[13px]" style={{ color: V.texto }}>Salida</span>
          <input type="date" data-salida value={salida ? aCampo(salida) : ""} min={llegada ? aCampo(sumar(llegada, 1)) : undefined} onChange={(e) => { const v = deCampo(e.target.value); if (!v) return; setSalida(v); setFallo(""); }} className={fecha} style={marco} /></label>
      </div>
      <p className="mb-3 mt-8 text-[14px]" style={{ color: V.texto }}>3 · Cuántos son</p>
      <div className="flex flex-wrap gap-2" data-personas>{Array.from({ length: s.capacidad ?? 2 }, (_, i) => i + 1).map((n) => <Chip key={n} activo={n === personas} data-personas-n={String(n)} onClick={() => setPersonas(n)}>{n}</Chip>)}</div>
      <p role="status" data-estado-estadia className="mt-6 text-[15px] font-medium" style={{ color: no ? V.acento : V.tinta }}>
        {!hoy ? "" : no ? no : `${noches === 1 ? "1 noche" : `${noches} noches`}${t.bloquear ? " · hay lugar" : ""}${total ? ` · ${dolares(total)} en total` : ""}`}
      </p>
      {fallo && <p role="alert" data-turno-fallo className="mt-2 text-[14px] font-medium" style={{ color: V.acento }}>{fallo}</p>}
      <div className="mt-6 grid gap-4 sm:flex sm:items-end">
        <Nombre valor={nombre} poner={setNombre} etiqueta={t.bloquear ? "Tu nombre" : undefined} />
        {t.bloquear && <Telefono valor={tel} poner={setTel} />}
        <Enviar mensaje={mensaje} listo={listo && (!t.bloquear || nombre.trim().length > 1)} turno={t.bloquear && listo ? { dia: llegada, hora: "15:00", servicio: s.nombre, nombre, ...(tel.trim() ? { telefono: tel.trim() } : {}), personas, noches } : undefined}>{listo ? (t.bloquear && nombre.trim().length < 2 ? "Pon tu nombre para reservar" : `Reservar ${noches === 1 ? "1 noche" : `${noches} noches`}`) : "Elige tus fechas"}</Enviar>
      </div>
    </Caja>
  );
}
