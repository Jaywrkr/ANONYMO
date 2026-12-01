"use client";

// El escritorio de Imán (sistema/66): buscar, revisar webs, filtrar, escribir por WhatsApp y llevar el seguimiento.
import { useEffect, useMemo, useRef, useState } from "react";
import { achicar } from "@/lib/achicar";
import Link from "next/link";
import { Espera } from "@/components/estudio/video/Espera";
import type { VistaLista, VistaProspecto } from "@/lib/clientes";
import { armarTanda, diaCuenca } from "@/lib/tanda";
import { AhoraMismo } from "./AhoraMismo";
import { NegocioPrueba } from "./NegocioPrueba";
import { AvisosCelular } from "./AvisosCelular";

const ESTADOS: [VistaProspecto["estado"], string][] = [
  ["nuevo", "Nuevo"], ["contactado", "Contactado"], ["respondio", "Respondió"], ["reunion", "Reunión"], ["cliente", "Cliente"], ["descartado", "Descartado"],
];
/** Cada estado con su color (sistema/109): se lee de un vistazo, sin abrir un selector. */
const COLOR_ESTADO: Record<string, string> = {
  nuevo: "bg-hueso text-medio", contactado: "bg-[#e8eefc] text-[#2647a8]", respondio: "bg-[#fff1d6] text-[#8a5a00]",
  reunion: "bg-[#e8e5ff] text-[#3b2bb5]", cliente: "bg-[#17714a] text-white", descartado: "bg-[#f1eeea] text-suave line-through",
};
const TIPO_WEB: Record<string, string> = { sin: "Sin web", social: "Solo redes", rota: "Web rota", ok: "Web propia", pendiente: "Por revisar" };

interface Grupo { id: string; nombre: string; busquedas: string[] }
interface Trabajo { titulo: string; texto: string; avance?: number; desde: number }

const caja = "rounded-2xl bg-white p-4 shadow-[0_0_0_1px_rgba(26,24,22,.06)]";
const chip = (on: boolean) => `min-h-10 rounded-full px-4 text-[13px] transition ${on ? "bg-tinta text-white" : "bg-white text-medio shadow-[inset_0_0_0_1px_var(--color-borde)] hover:text-tinta"}`;
const selector = "min-h-10 rounded-full bg-white px-3 text-[13px] shadow-[inset_0_0_0_1px_var(--color-borde)]";
const botonChico = "inline-flex min-h-11 md:min-h-9 items-center rounded-full bg-white px-3 text-[13px] shadow-[inset_0_0_0_1px_var(--color-borde)] transition hover:shadow-[inset_0_0_0_1px_rgba(26,24,22,.35)] disabled:opacity-50";

export const colorOportunidad = (n: number) => (n >= 85 ? "bg-tinta text-white" : n >= 60 ? "bg-[#5d5a55] text-white" : n >= 40 ? "bg-[#d9d4cb] text-tinta" : "bg-hueso text-medio");

const campoFila = "min-h-10 min-w-0 flex-1 rounded-xl bg-hueso/60 px-3 text-[14px] outline-none focus:bg-white focus:shadow-[inset_0_0_0_1px_var(--color-borde)]";

/** Una fila de ajustes: qué es a la izquierda, el campo y su botón a la derecha. */
function Fila({ titulo, ayuda, children }: { titulo: string; ayuda: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-3 py-3 first:pt-0 md:grid-cols-[minmax(200px,1fr)_2fr] md:items-center">
      <div>
        <p className="text-[14px] font-medium">{titulo}</p>
        <p className="text-[12px] text-suave">{ayuda}</p>
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

async function pedir<T>(url: string, metodo: string, cuerpo?: unknown): Promise<T> {
  const r = await fetch(url, { method: metodo, headers: { "content-type": "application/json" }, body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo) });
  const j = (await r.json().catch(() => ({}))) as T & { error?: string };
  if (!r.ok) throw new Error(j.error ?? `No se pudo (${r.status}). Vuelve a intentarlo.`);
  return j;
}

/** Las 16 plantillas por su nombre (sistema/136; antes solo estaban las 5 primeras). Las manda el servidor en la lista. */
let NOMBRE_PLANTILLA: Record<string, string> = {};

export function ClientesNuevos({ inicial, hayClave, grupos, ciudades, tope, clavePublica }: { inicial: VistaLista; hayClave: boolean; grupos: Grupo[]; ciudades: string[]; tope: number; clavePublica?: string }) {
  NOMBRE_PLANTILLA = Object.fromEntries(inicial.plantillas);
  const [listo, setListo] = useState(false);
  const [lista, setLista] = useState(inicial.prospectos);
  const [firma, setFirma] = useState(inicial.firma);
  const [firmaEditada, setFirmaEditada] = useState(inicial.firma);
  const [numero, setNumero] = useState(inicial.numero);
  const [numeroEditado, setNumeroEditado] = useState(inicial.numero);
  // Los ajustes van arriba, cerrados; se abren solos si falta el número de Unmake.
  // Los ajustes siempre empiezan cerrados (sistema/76); si falta el número, una línea lo pide sin tapar la tanda.
  const [ajustes, setAjustes] = useState(false);
  // Buscar es lo de menos todos los días: plegado si ya hay lista.
  const [buscar, setBuscar] = useState(inicial.prospectos.length === 0);
  const [filtros, setFiltros] = useState(false);
  const [ciudad, setCiudad] = useState(ciudades[0] ?? "Cuenca");
  const [elegidos, setElegidos] = useState(grupos.map((g) => g.id));
  const [otras, setOtras] = useState("");
  const [mas, setMas] = useState(false);
  const [trabajo, setTrabajo] = useState<Trabajo | null>(null);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  const [filtro, setFiltro] = useState({ web: "todas", estado: inicial.prospectos.length ? "tanda" : "activos", minimo: 0, celular: false, texto: "" });
  // Hasta que la página está lista, los botones no responden: nunca un clic sin respuesta.
  useEffect(() => setListo(true), []);

  const pendientes = lista.filter((p) => !p.revisada).length;

  async function revisarTodo(base: { titulo: string; previo?: string }) {
    let quedan = Infinity;
    let total = 0;
    const desde = Date.now();
    while (quedan > 0) {
      setTrabajo({ titulo: base.titulo, texto: `Imán revisa las webs${quedan !== Infinity ? ` (quedan ${quedan})` : ""}`, desde });
      const j = await pedir<VistaLista & { revisadas: number; quedan: number }>("/estudio/clientes/revisar", "POST");
      setLista(j.prospectos);
      total += j.revisadas;
      quedan = j.revisadas ? j.quedan : 0;
    }
    return total;
  }

  async function buscar_() {
    if (trabajo) return;
    setAviso(null);
    const busquedas = [...grupos.filter((g) => elegidos.includes(g.id)).flatMap((g) => g.busquedas), ...otras.split(",").map((s) => s.trim()).filter(Boolean)];
    if (!busquedas.length) return setAviso({ ok: false, texto: "Elige al menos un rubro o escribe una búsqueda." });
    const desde = Date.now();
    let nuevos = 0;
    try {
      for (let i = 0; i < busquedas.length; i++) {
        setTrabajo({ titulo: "Imán está buscando", texto: `Buscando «${busquedas[i]}» en ${ciudad}`, avance: i / busquedas.length, desde });
        const j = await pedir<VistaLista & { nuevos: number }>("/estudio/clientes/buscar", "POST", { busqueda: busquedas[i], ciudad, paginas: mas ? 3 : 1 });
        nuevos += j.nuevos;
        setLista(j.prospectos);
      }
      const revisadas = await revisarTodo({ titulo: "Imán está revisando" });
      setAviso({ ok: true, texto: `Listo: ${nuevos} ${nuevos === 1 ? "negocio nuevo" : "negocios nuevos"}${revisadas ? ` y ${revisadas} webs revisadas` : ""}.` });
    } catch (e) {
      setAviso({ ok: false, texto: (e as Error).message });
    } finally {
      setTrabajo(null);
    }
  }

  async function terminarRevision() {
    if (trabajo) return;
    setAviso(null);
    try {
      const n = await revisarTodo({ titulo: "Imán está revisando" });
      setAviso({ ok: true, texto: `Listo: ${n} webs revisadas.` });
    } catch (e) {
      setAviso({ ok: false, texto: (e as Error).message });
    } finally {
      setTrabajo(null);
    }
  }

  async function guardarFirma() {
    if (trabajo || firmaEditada.trim() === firma) return;
    setAviso(null);
    setTrabajo({ titulo: "Guardando la firma", texto: "Rearmando los mensajes", desde: Date.now() });
    try {
      const j = await pedir<VistaLista>("/estudio/clientes/ajustes", "PATCH", { firma: firmaEditada });
      setFirma(j.firma);
      setFirmaEditada(j.firma);
      setLista(j.prospectos);
      setAviso({ ok: true, texto: "Firma guardada. Los mensajes ya la usan." });
    } catch (e) {
      setAviso({ ok: false, texto: (e as Error).message });
    } finally {
      setTrabajo(null);
    }
  }

  // La meta de mensajes por semana (sistema/89): contra ella se mide el marcador del inicio y del tablero.
  const [meta, setMeta] = useState(inicial.meta);
  const [metaEditada, setMetaEditada] = useState(String(inicial.meta));
  async function guardarMeta() {
    if (trabajo || Number(metaEditada) === meta) return;
    setAviso(null);
    setTrabajo({ titulo: "Guardando la meta", texto: "El marcador de la semana se mide contra ella", desde: Date.now() });
    try {
      const j = await pedir<VistaLista>("/estudio/clientes/ajustes", "PATCH", { meta: Number(metaEditada) });
      setMeta(j.meta);
      setMetaEditada(String(j.meta));
      setAviso({ ok: true, texto: `Meta guardada: ${j.meta} mensajes por semana.` });
    } catch (e) {
      setAviso({ ok: false, texto: (e as Error).message });
    } finally {
      setTrabajo(null);
    }
  }

  async function guardarNumero() {
    if (trabajo || numeroEditado.trim() === numero) return;
    setAviso(null);
    setTrabajo({ titulo: "Guardando el número", texto: "Las muestras llevan a este WhatsApp", desde: Date.now() });
    try {
      const j = await pedir<VistaLista>("/estudio/clientes/ajustes", "PATCH", { numero: numeroEditado });
      setNumero(j.numero);
      setNumeroEditado(j.numero);
      setAviso({ ok: true, texto: j.numero ? "Número guardado. «Quiero esta web» en las muestras escribe a este WhatsApp." : "Número quitado." });
    } catch (e) {
      setAviso({ ok: false, texto: (e as Error).message });
    } finally {
      setTrabajo(null);
    }
  }

  const reemplazar = (p: VistaProspecto) => setLista((l) => l.map((x) => (x.id === p.id ? p : x)));
  const [prueba, setPrueba] = useState(false);

  // La tanda de hoy (sistema/71): Imán propone a quién escribir hoy, sin pasar del tope diario.
  const { hoy, enviadosHoy, quedan, propuestos, porAprobar } = useMemo(() => armarTanda(lista, tope), [lista, tope]);
  // La tanda de hoy: las aprobadas y, si queda lugar, las que faltan revisar (sistema/136), con su aviso en la tarjeta.
  const tanda = useMemo(() => new Set([...propuestos, ...porAprobar.slice(0, Math.max(0, quedan - propuestos.length))].map((p) => p.id)), [propuestos, porAprobar, quedan]);
  const diaDe = diaCuenca;

  const vista = useMemo(() => lista
    .filter((p) => {
      if (filtro.web === "sin" && p.tipoWeb !== "sin") return false;
      if (filtro.web === "social" && p.tipoWeb !== "social") return false;
      if (filtro.web === "rota" && p.tipoWeb !== "rota") return false;
      if (filtro.web === "mejorable" && !(p.tipoWeb === "ok" && p.motivos.length)) return false;
      if (filtro.estado === "tanda" && !(tanda.has(p.id) || diaDe(p.contactado) === hoy)) return false;
      if (filtro.estado === "activos" && (p.estado === "descartado" || p.estado === "cliente")) return false;
      if (!["activos", "todos", "tanda"].includes(filtro.estado) && p.estado !== filtro.estado) return false;
      if (p.puntaje < filtro.minimo) return false;
      if (filtro.celular && !p.celular) return false;
      if (filtro.texto && !`${p.nombre} ${p.rubro} ${p.direccion}`.toLowerCase().includes(filtro.texto.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => b.puntaje - a.puntaje || (b.resenas ?? 0) - (a.resenas ?? 0)), [lista, filtro, tanda, hoy]);

  const cuenta = {
    total: lista.length,
    sinWeb: lista.filter((p) => ["sin", "social", "rota"].includes(p.tipoWeb)).length,
    contactados: lista.filter((p) => p.estado !== "nuevo" && p.estado !== "descartado").length,
    clientes: lista.filter((p) => p.estado === "cliente").length,
  };

  function exportar() {
    const filas = [["Negocio", "Rubro", "Ciudad", "Puntaje", "Qué falla", "Estrellas", "Reseñas", "Teléfono", "Web", "Mapa", "Estado", "Notas"]];
    for (const p of vista) filas.push([p.nombre, p.rubro, p.ciudad, String(p.puntaje), p.motivos.join(" | "), String(p.estrellas ?? ""), String(p.resenas), p.telefono ?? "", p.web ?? "", p.mapa ?? "", p.estado, p.notas]);
    const csv = filas.map((f) => f.map((v) => `"${v.replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = `clientes-nuevos-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  const filtrosActivos = [filtro.web !== "todas", filtro.minimo > 0, filtro.celular, !["tanda", "activos"].includes(filtro.estado)].filter(Boolean).length;
  const rubrosElegidos = grupos.filter((g) => elegidos.includes(g.id)).map((g) => g.nombre).join(", ") || "ningún rubro";

  // Orden (sistema/74): primero lo que pide acción hoy (ahora mismo, la tanda), después la lista; buscar y ajustes, plegados.
  return (
    <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-4 md:mt-7 md:gap-5">
      {trabajo && <Espera titulo={trabajo.titulo} texto={trabajo.texto} avance={trabajo.avance} desde={trabajo.desde} estimado={60} aviso="Puedes esperar aquí. Cada búsqueda tarda unos segundos y luego Imán revisa las webs." />}

      {!hayClave && (
        <p role="alert" className="rounded-2xl bg-[#fff6ee] p-4 text-[14px] text-[#8a3a0c]">
          Falta la clave de Google Maps. Jay la pone en Vercel como <code className="font-mono">GOOGLE_PLACES_API_KEY</code> (Places API nueva) y vuelve a desplegar. Mientras tanto puedes ver y trabajar la lista guardada.
        </p>
      )}

      {lista.length > 0 && (
        <section aria-label="La tanda de hoy" className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl bg-tinta p-4 text-white md:p-5">
          {quedan > 0 && propuestos.length > 0 ? (
            <Link href="/estudio/clientes/tanda" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#25d366] px-6 text-[15px] font-medium text-black">Empezar la tanda ({enviadosHoy} de {tope})</Link>
          ) : quedan && porAprobar.length ? (
            <Link href="/estudio/clientes/muestras" className="inline-flex min-h-12 items-center justify-center rounded-full bg-white px-6 text-[15px] font-medium text-tinta">Revisar {porAprobar.length} {porAprobar.length === 1 ? "muestra" : "muestras"}</Link>
          ) : <span className="text-[15px] font-medium">{quedan ? "No hay a quién escribir hoy" : `Tanda hecha: ${enviadosHoy} de ${tope}`}</span>}
          {quedan > 0 && propuestos.length > 0 && porAprobar.length > 0 && <Link href="/estudio/clientes/muestras" className="text-[13px] text-white/80 underline underline-offset-4">{porAprobar.length} por revisar</Link>}
          <div className="flex min-w-[160px] flex-1 items-center gap-1" role="img" aria-label={`${enviadosHoy} de ${tope} enviados hoy`}>
            {Array.from({ length: tope }, (_, i) => <i key={i} className={`h-2 flex-1 rounded-full ${i < enviadosHoy ? "bg-[#25d366]" : i < enviadosHoy + tanda.size ? "bg-white/45" : "bg-white/15"}`} />)}
          </div>
          <span className="w-full text-[12px] text-white/60">Hasta {tope} al día para que WhatsApp no bloquee el número. Solo se mandan las muestras aprobadas.</span>
        </section>
      )}

      {/* Una sola fila (sistema/109): buscar en la lista, «Filtrar», buscar negocios nuevos y ajustes. */}
      <section className="grid gap-2" aria-label="Filtros">
        <div className="flex flex-wrap items-center gap-2">
          <input value={filtro.texto} onChange={(e) => setFiltro({ ...filtro, texto: e.target.value })} placeholder="Buscar en la lista" aria-label="Buscar en la lista"
            className="min-h-11 min-w-0 flex-1 basis-[180px] rounded-full bg-white px-4 text-[14px] shadow-[inset_0_0_0_1px_var(--color-borde)] outline-none md:min-h-10" />
          <button type="button" onClick={() => setFiltros(!filtros)} aria-expanded={filtros} aria-controls="filtros-iman" className={`${botonChico} ${filtros || filtrosActivos ? "bg-tinta text-white shadow-none" : ""}`}>
            Filtrar{filtrosActivos ? ` (${filtrosActivos})` : ""}
          </button>
          <button type="button" onClick={() => setBuscar(!buscar)} aria-expanded={buscar} aria-controls="buscar-iman" className={botonChico}>
            {buscar ? "Cerrar búsqueda" : "+ Buscar negocios"}
          </button>
          <button type="button" onClick={() => setPrueba(!prueba)} aria-expanded={prueba} aria-controls="negocio-prueba" className={botonChico}>
            {prueba ? "Cerrar prueba" : "+ Negocio de prueba"}
          </button>
          <button type="button" onClick={() => setAjustes(!ajustes)} aria-expanded={ajustes} aria-controls="ajustes-iman" aria-label={ajustes ? "Cerrar ajustes" : "Ajustes"} className={botonChico}>
            {ajustes ? "Cerrar ajustes" : "Ajustes"}
          </button>
        </div>
        {prueba && <NegocioPrueba alCrear={(l) => { setLista(l); setPrueba(false); }} />}
        {filtros && (
          <div id="filtros-iman" className="flex flex-wrap items-center gap-2 rounded-2xl bg-white p-3 shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
            <select value={filtro.estado} onChange={(e) => setFiltro({ ...filtro, estado: e.target.value })} className={selector} aria-label="Qué negocios">
              <option value="tanda">La tanda de hoy</option>
              <option value="activos">Por trabajar</option>
              <option value="todos">Todos</option>
              {ESTADOS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select>
            <select value={filtro.web} onChange={(e) => setFiltro({ ...filtro, web: e.target.value })} className={selector} aria-label="Tipo de web">
              <option value="todas">Todas las webs</option>
              <option value="sin">Sin web</option>
              <option value="social">Solo redes</option>
              <option value="rota">Web rota</option>
              <option value="mejorable">Web mejorable</option>
            </select>
            <select value={filtro.minimo} onChange={(e) => setFiltro({ ...filtro, minimo: Number(e.target.value) })} className={selector} aria-label="Puntaje mínimo">
              <option value={0}>Cualquier puntaje</option>
              <option value={50}>50/100 o más</option>
              <option value={70}>70/100 o más</option>
              <option value={85}>85/100 o más</option>
            </select>
            <label className="flex min-h-10 items-center gap-2 px-2 text-[13px] text-medio">
              <input type="checkbox" checked={filtro.celular} onChange={(e) => setFiltro({ ...filtro, celular: e.target.checked })} /> Solo con celular
            </label>
            <button type="button" onClick={exportar} disabled={!listo || !vista.length} className={botonChico} title="La lista tal como la filtraste">Bajar CSV</button>
          </div>
        )}
      </section>

      {!numero && !ajustes && (
        <p role="note" className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#fff6ee] px-4 py-3 text-[13px] text-[#8a3a0c]">
          <span className="min-w-0 flex-1">Falta tu WhatsApp: sin él, «Quiero esta web» en las muestras no lleva a ningún lado.</span>
          <button type="button" onClick={() => setAjustes(true)} className="inline-flex min-h-11 items-center px-1 font-medium underline underline-offset-4 md:min-h-0">Ponerlo</button>
        </p>
      )}

      {ajustes && (
        <section id="ajustes-iman" className={`${caja} grid gap-0 divide-y divide-borde`} aria-label="Ajustes">
          <Fila titulo="Tu WhatsApp" ayuda="El número aparte desde el que escribes. Quien toca «Quiero esta web» en su muestra te escribe aquí.">
            <input value={numeroEditado} onChange={(e) => setNumeroEditado(e.target.value)} maxLength={20} inputMode="tel" placeholder="Ej.: 099 123 4567" aria-label="Tu WhatsApp" className={campoFila} />
            <button type="button" onClick={guardarNumero} disabled={!listo || !!trabajo || numeroEditado.trim() === numero} className={botonChico}>Guardar</button>
          </Fila>
          <Fila titulo="Firma de los mensajes" ayuda="Va al final de cada mensaje de WhatsApp.">
            <input value={firmaEditada} onChange={(e) => setFirmaEditada(e.target.value)} maxLength={120} aria-label="Firma de los mensajes" className={campoFila} />
            <button type="button" onClick={guardarFirma} disabled={!listo || !!trabajo || firmaEditada.trim() === firma} className={botonChico}>Guardar</button>
          </Fila>
          <Fila titulo="Meta de la semana" ayuda="Cuántos mensajes quieres mandar por semana. Con 10 por día de lunes a viernes son 50.">
            <input value={metaEditada} onChange={(e) => setMetaEditada(e.target.value.replace(/\D/g, "").slice(0, 3))} inputMode="numeric" aria-label="Meta de mensajes por semana" className={campoFila} />
            <button type="button" onClick={guardarMeta} disabled={!listo || !!trabajo || !metaEditada || Number(metaEditada) === meta} className={botonChico}>Guardar</button>
          </Fila>
          <Fila titulo="Avisos en este celular" ayuda="Suena cuando un negocio abre su muestra o toca «Quiero esta web».">
            <AvisosCelular clavePublica={clavePublica} />
          </Fila>
          <p className="pt-3 text-[12px] text-suave">Jay y Luna ven la misma lista y los mismos ajustes.</p>
        </section>
      )}

      {buscar && (
        <section id="buscar-iman" className={`${caja} grid gap-4`} aria-label="Buscar negocios">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[13px] font-medium">Dónde</span>
            <select value={ciudad} onChange={(e) => setCiudad(e.target.value)} className={selector} aria-label="Ciudad">
              {ciudades.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Rubros">
            {grupos.map((g) => (
              <button key={g.id} type="button" disabled={!listo} aria-pressed={elegidos.includes(g.id)} title={g.busquedas.join(", ")}
                onClick={() => setElegidos((s) => (s.includes(g.id) ? s.filter((x) => x !== g.id) : [...s, g.id]))} className={chip(elegidos.includes(g.id))}>
                {g.nombre}
              </button>
            ))}
          </div>
          <input value={otras} onChange={(e) => setOtras(e.target.value)} placeholder="Otras búsquedas, separadas por coma (veterinaria, óptica…)"
            className="min-h-11 w-full rounded-xl bg-hueso/60 px-3 text-[14px] outline-none focus:bg-white focus:shadow-[inset_0_0_0_1px_var(--color-borde)]" />
          <label className="flex items-start gap-2 text-[13px] text-medio">
            <input type="checkbox" checked={mas} onChange={(e) => setMas(e.target.checked)} className="mt-0.5" /> Más resultados (hasta 60 por búsqueda; gasta 3 veces más de Google)
          </label>
          <button type="button" onClick={buscar_} disabled={!listo || !hayClave || !!trabajo}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-tinta px-7 text-[14px] font-medium text-white transition hover:bg-black disabled:opacity-40 sm:w-auto sm:justify-self-end">
            {!listo ? "Cargando…" : "Que Imán busque →"}
          </button>
          <p className="text-[12px] text-suave">{ciudad} · {rubrosElegidos}</p>
        </section>
      )}

      <AhoraMismo inicial={inicial.prospectos} />

      {aviso && <p role="status" className={`rounded-2xl p-4 text-[14px] ${aviso.ok ? "bg-[#e6f6ee] text-[#17714a]" : "bg-[#fde8e4] text-[#8a1c0c]"}`}>{aviso.texto}</p>}

      {lista.length > 0 && (
        <p className="text-[13px] text-medio" aria-label="Resumen">
          <span className="font-medium text-tinta">{cuenta.total}</span> negocios · <span className="font-medium text-tinta">{cuenta.sinWeb}</span> sin web real · <span className="font-medium text-tinta">{cuenta.contactados}</span> contactados · <span className="font-medium text-tinta">{cuenta.clientes}</span> clientes
          {pendientes > 0 && <> · faltan {pendientes} webs por revisar <button type="button" onClick={terminarRevision} disabled={!listo || !!trabajo} className="underline underline-offset-4 disabled:opacity-50">revisarlas ahora</button></>}
        </p>
      )}

      <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 md:gap-2" aria-label="Negocios">
        {!vista.length && <li className="py-10 text-center text-[14px] text-medio">{lista.length ? "Nada con estos filtros." : "Toca «+ Buscar negocios», elige rubros y dile a Imán que busque."}</li>}
        {vista.map((p) => <Tarjeta key={p.id} p={p} listo={listo} alCambiar={reemplazar} alBorrar={setLista} tope={p.estado === "nuevo" && quedan === 0 ? tope : undefined} />)}
      </ul>
    </div>
  );
}

function Tarjeta({ p, listo, alCambiar, alBorrar, tope }: { p: VistaProspecto; listo: boolean; alCambiar: (p: VistaProspecto) => void; alBorrar?: (l: VistaProspecto[]) => void; tope?: number }) {
  const [abierta, setAbierta] = useState(false);
  const [guardando, setGuardando] = useState("");
  const [resultado, setResultado] = useState<{ ok: boolean; texto: string } | null>(null);
  const [mensaje, setMensaje] = useState(p.mensaje);
  const [notas, setNotas] = useState(p.notas);
  const [tinte, setTinte] = useState(p.color);
  useEffect(() => setTinte(p.color), [p.color]);
  const [alias, setAlias] = useState(p.nombreMuestra);
  useEffect(() => setAlias(p.nombreMuestra), [p.nombreMuestra]);
  const [monto, setMonto] = useState(String(p.precio));
  useEffect(() => setMonto(String(p.precio)), [p.precio]);
  const [copiado, setCopiado] = useState(false);
  useEffect(() => setMensaje(p.mensaje), [p.mensaje]);
  useEffect(() => setNotas(p.notas), [p.notas]);

  async function cambiar(cuerpo: Record<string, unknown>, texto: string, hecho: string) {
    setGuardando(texto);
    setResultado(null);
    try {
      const j = await pedir<{ prospecto: VistaProspecto }>(`/estudio/clientes/${encodeURIComponent(p.id)}`, "PATCH", cuerpo);
      alCambiar(j.prospecto);
      setResultado({ ok: true, texto: hecho });
      return true;
    } catch (e) {
      setResultado({ ok: false, texto: (e as Error).message });
      return false;
    } finally {
      setGuardando("");
    }
  }

  // El estudio le pone fotos a su muestra (sistema/87): no cuenta como que el negocio las subió.
  const entradaFotos = useRef<HTMLInputElement>(null);
  async function ponerFotos(lista: FileList | null) {
    const archivos = Array.from(lista ?? []).filter((a) => a.type.startsWith("image/")).slice(0, 3);
    if (!archivos.length) return;
    setResultado(null);
    try {
      let ultimo: VistaProspecto | undefined;
      for (let i = 0; i < archivos.length; i++) {
        setGuardando(`Subiendo foto ${i + 1} de ${archivos.length}`);
        const r = await fetch(`/estudio/clientes/${encodeURIComponent(p.id)}/fotos/${i + 1}?de=${archivos.length}`, { method: "POST", headers: { "content-type": "image/jpeg" }, body: await achicar(archivos[i]!) });
        const j = (await r.json().catch(() => ({}))) as { prospecto?: VistaProspecto; error?: string };
        if (!r.ok || !j.prospecto) throw new Error(j.error ?? "No se pudo subir la foto. Vuelve a intentar.");
        ultimo = j.prospecto;
      }
      if (ultimo) alCambiar(ultimo);
      setResultado({ ok: true, texto: archivos.length === 1 ? "Su muestra ya tiene la foto." : `Su muestra ya tiene las ${archivos.length} fotos.` });
    } catch (e) {
      setResultado({ ok: false, texto: (e as Error).message });
    } finally {
      setGuardando("");
      if (entradaFotos.current) entradaFotos.current.value = "";
    }
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(p.mensaje);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1600);
    } catch {
      setResultado({ ok: false, texto: "No se pudo copiar. Ábrelo en «Más» y cópialo a mano." });
    }
  }

  const ocupado = !listo || !!guardando;
  const pendiente = !p.revisada;
  // Una sola escala (sistema/76): más oscuro = mejor oportunidad. El rojo queda para lo urgente.
  const color = colorOportunidad(p.puntaje);

  return (
    <li className={`rounded-2xl bg-white p-4 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:px-4 md:py-3 ${p.estado === "descartado" ? "opacity-50" : ""} ${p.estado === "cliente" ? "shadow-[0_0_0_2px_#17714a]" : ""}`} aria-busy={!!guardando}>
      {/* En computadora es una fila (sistema/77): datos a la izquierda, acciones a la derecha. En celular, tarjeta. */}
      <div className="md:flex md:items-center md:gap-4">
      <div className="flex gap-4 md:min-w-0 md:flex-1 md:items-center">
        <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-[20px] font-medium md:h-12 md:w-12 md:text-[17px] ${pendiente ? "bg-hueso text-suave" : color}`} aria-label={pendiente ? "Puntaje pendiente" : `Puntaje ${p.puntaje} de 100`}>
          {pendiente ? "…" : <span className="grid place-items-center leading-none">{p.puntaje}<span className="mt-1 text-[10px] font-normal opacity-70">/100</span></span>}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[16px] font-medium">{p.nombre}</p>
          <p className="text-[13px] text-suave">{p.rubro} · {p.ciudad}{p.estrellas ? ` · ★ ${p.estrellas} (${p.resenas})` : " · sin reseñas"}</p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5 md:mt-1">
            {pendiente ? <span className="rounded-md bg-hueso px-2 py-0.5 text-[11px] text-suave">Revisando la web…</span> : (
              <>
                {p.tipoWeb === "ok" && !p.motivos.length && <span className="rounded-md bg-hueso px-2 py-0.5 text-[11px] text-medio">{TIPO_WEB.ok}, sin problemas claros</span>}
                {p.motivos.map((m) => <span key={m} className="rounded-md bg-hueso px-2 py-0.5 text-[11px] text-medio">{m}</span>)}
                {p.buenaFama && <span className="rounded-md bg-[#fff1d6] px-2 py-0.5 text-[11px] text-[#8a5a00]">Muy buena fama</span>}
                {p.fotos > 0 && !p.fotosEstudio && <span className="rounded-md bg-[#e8e5ff] px-2 py-0.5 text-[11px] text-[#3b2bb5]">Subió {p.fotos === 1 ? "1 foto" : `${p.fotos} fotos`}</span>}
                {p.fotosEstudio && <span className="rounded-md bg-hueso px-2 py-0.5 text-[11px] text-medio">Muestra con fotos</span>}
                {p.proboAsistente && <span className="rounded-md bg-[#e8e5ff] px-2 py-0.5 text-[11px] text-[#3b2bb5]">Probó el asistente</span>}
                {p.prueba && <span data-prueba className="rounded-md bg-[#1a1816] px-2 py-0.5 text-[11px] font-medium text-white">Prueba</span>}
                {p.estado === "nuevo" && (p.aprobada
                  ? <span className="rounded-md bg-[#e6f6ee] px-2 py-0.5 text-[11px] text-[#17714a]">Muestra aprobada</span>
                  : <Link href="/estudio/clientes/muestras" className="rounded-md bg-[#fff1d6] px-2 py-0.5 text-[11px] text-[#8a5a00]">Muestra por revisar</Link>)}
                {p.acepto ? <span className="rounded-md bg-[#17714a] px-2 py-0.5 text-[11px] text-white">Aceptó la propuesta</span>
                  : p.quiere ? <span className="rounded-md bg-[#ff4d2e] px-2 py-0.5 text-[11px] text-white">Quiere su web</span>
                  : p.vistas > 0 && <span className="rounded-md bg-[#e6f6ee] px-2 py-0.5 text-[11px] text-[#17714a]">Vio su muestra {p.vistas === 1 ? "1 vez" : `${p.vistas} veces`}</span>}
              </>
            )}
            <details className="relative ml-auto shrink-0" data-estado={p.estado}>
              <summary aria-label={`Estado: ${ESTADOS.find(([v]) => v === p.estado)?.[1]}. Cambiar`} className={`flex min-h-8 cursor-pointer list-none items-center gap-1 rounded-full px-3 text-[12px] font-medium [&::-webkit-details-marker]:hidden ${COLOR_ESTADO[p.estado] ?? "bg-hueso"} ${ocupado ? "pointer-events-none opacity-60" : ""}`}>
                {ESTADOS.find(([v]) => v === p.estado)?.[1]}<span aria-hidden className="text-[10px] opacity-70">▾</span>
              </summary>
              <div role="menu" aria-label="Cambiar estado" className="absolute right-0 top-[calc(100%+4px)] z-20 grid min-w-[150px] gap-0.5 rounded-xl bg-white p-1.5 shadow-[0_0_0_1px_rgba(26,24,22,.08),0_14px_30px_-14px_rgba(40,30,20,.4)]">
                {ESTADOS.map(([v, t]) => (
                  <button key={v} type="button" role="menuitemradio" aria-checked={v === p.estado} disabled={ocupado || v === p.estado}
                    onClick={(e) => { (e.currentTarget.closest("details") as HTMLDetailsElement).open = false; void cambiar({ estado: v }, "Guardando el estado", `Ahora está en «${t}».`); }}
                    className="flex min-h-10 items-center gap-2 rounded-lg px-2 text-left text-[13px] hover:bg-hueso disabled:opacity-100">
                    <i aria-hidden className={`h-2.5 w-2.5 rounded-full ${(COLOR_ESTADO[v] ?? "").split(" ")[0]}`} />{t}{v === p.estado && <span className="ml-auto text-suave">✓</span>}
                  </button>
                ))}
              </div>
            </details>
          </div>
        </div>
      </div>

      {/* Tres botones a la vista (sistema/74); el resto, en «Más». */}
      <div data-acciones className="mt-3 grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 sm:flex sm:flex-wrap md:mt-0 md:shrink-0 md:flex-nowrap">
        {tope ? <span className="inline-flex min-h-11 md:min-h-10 items-center justify-center rounded-full bg-hueso px-3 text-[13px] text-medio" title="Mañana sigue la tanda">Tope de hoy: {tope}</span> : p.whatsapp ? (
          <a href={p.whatsapp} target="_blank" rel="noreferrer" aria-disabled={ocupado}
            onClick={() => { if (p.estado === "nuevo") void cambiar({ estado: "contactado" }, "Marcando como contactado", "Marcado como contactado."); }}
            className="inline-flex min-h-11 md:min-h-10 min-w-0 items-center justify-center truncate rounded-full bg-[#25d366] px-4 text-[13px] font-medium text-black">
            WhatsApp{p.celular ? "" : " (fijo)"}
          </a>
        ) : <span className="inline-flex min-h-11 md:min-h-10 items-center justify-center rounded-full bg-hueso px-3 text-[13px] text-suave">Sin teléfono</span>}
        <a href={p.muestra} target="_blank" rel="noreferrer" className={`${botonChico} md:min-h-10`}>Muestra ↗</a>
        <button type="button" onClick={() => setAbierta(!abierta)} aria-expanded={abierta} className={`${botonChico} md:min-h-10`}>{abierta ? "Cerrar" : "Más"}</button>
      </div>
      </div>

      {(guardando || resultado) && (
        <p role="status" className={`mt-2 text-[13px] ${guardando ? "text-medio" : resultado?.ok ? "text-[#17714a]" : "text-[#a33a0b]"}`}>
          {guardando ? `${guardando}…` : resultado?.texto}
        </p>
      )}

      {abierta && (
        <div className="mt-4 grid gap-3 border-t border-borde pt-4">
          <div className="flex flex-wrap gap-2">
            {p.proyecto ? <Link href={p.proyecto} className={botonChico}>Ver el proyecto →</Link> : <Link href={p.pedido} className={botonChico}>Convertir en pedido →</Link>}
            {p.ficha && <Link href={p.ficha} className={botonChico}>Ficha del cliente</Link>}
            <button type="button" onClick={copiar} disabled={ocupado} className={botonChico}>{copiado ? "Copiado ✓" : "Copiar mensaje"}</button>
            {p.web && <a href={p.web} target="_blank" rel="noreferrer" className={botonChico}>Su web</a>}
            {p.prueba && alBorrar && <button type="button" disabled={ocupado} onClick={async () => {
              setGuardando("Borrando la prueba"); setResultado(null);
              const r = await fetch("/estudio/clientes/prueba", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: p.id }) }).catch(() => undefined);
              const j = (await r?.json().catch(() => ({}))) as { prospectos?: VistaProspecto[]; error?: string } | undefined;
              setGuardando("");
              if (r?.ok && j?.prospectos) alBorrar(j.prospectos);
              else setResultado({ ok: false, texto: j?.error ?? "No se pudo borrar. Vuelve a intentarlo." });
            }} className={`${botonChico} text-[#a33a0b]`}>{guardando === "Borrando la prueba" ? "Borrando…" : "Borrar esta prueba"}</button>}
            {p.mapa && <a href={p.mapa} target="_blank" rel="noreferrer" className={botonChico}>Mapa</a>}
          </div>
          {/* La plantilla de su muestra (sistema/79): se cambia aquí y la muestra se ve distinta al instante. */}
          <label className="flex flex-wrap items-center gap-2 text-[13px]">
            <span className="text-suave">Plantilla de su muestra</span>
            <select value={p.plantilla} disabled={ocupado} aria-label="Plantilla"
              onChange={(e) => void cambiar({ plantilla: e.target.value }, "Cambiando la plantilla", `Su muestra ahora es «${NOMBRE_PLANTILLA[e.target.value] ?? e.target.value}».`)}
              className={selector}>
              <optgroup label="De su rubro">{p.opciones.map((v) => <option key={v} value={v}>{NOMBRE_PLANTILLA[v]}</option>)}</optgroup>
              <optgroup label="Otras">{Object.keys(NOMBRE_PLANTILLA).filter((v) => !(p.opciones as string[]).includes(v)).map((v) => <option key={v} value={v}>{NOMBRE_PLANTILLA[v]}</option>)}</optgroup>
            </select>
            {!p.plantillaElegida && <span className="text-[12px] text-suave">(salió sola; puedes cambiarla)</span>}
            <Link href="/estudio/clientes/plantillas" className="text-[12px] text-medio underline underline-offset-4">Ver las plantillas</Link>
          </label>
          {/* La propuesta (sistema/80): precio y «Aceptar». Va sola en el recordatorio; aquí para mandarla antes si preguntan el precio. */}
          {/* Sus colores (sistema/85): se respeta el color del negocio; si no se sabe, va el de su rubro. */}
          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            <label htmlFor={`color-${p.id}`} className="text-suave">Color de su marca</label>
            <input id={`color-${p.id}`} type="color" value={tinte} disabled={ocupado} onChange={(e) => setTinte(e.target.value.toUpperCase())} className="h-10 w-12 cursor-pointer rounded-lg bg-transparent" />
            <span className="font-mono text-[12px] text-medio">{tinte}</span>
            <button type="button" disabled={ocupado || tinte === p.color} onClick={() => void cambiar({ color: tinte }, "Guardando el color", `Su muestra ahora usa ${tinte}.`)} className={botonChico}>Guardar color</button>
            {p.colorOrigen === "mano" && <button type="button" disabled={ocupado} onClick={() => void cambiar({ color: null }, "Volviendo al color que sale solo", "Vuelve el color que sale solo.")} className="text-[12px] text-medio underline underline-offset-4">Usar el que sale solo</button>}
            <span className="w-full text-[12px] text-suave">{p.colorOrigen === "cliente" ? "Lo eligió el negocio en su muestra." : p.colorOrigen === "mano" ? "Puesto a mano." : p.colorOrigen === "web" ? "Lo sacamos de su web." : "No sabemos su color: la muestra va en blanco y negro y el negocio puede elegir el suyo. Si lo ves en su Instagram o su letrero, ponlo aquí."}</span>
          </div>
          {/* Cómo se le llama (sistema/83): el nombre de Google suele venir largo; aquí va el corto, y se puede corregir. */}
          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            <label htmlFor={`alias-${p.id}`} className="text-suave">Nombre en su muestra</label>
            <input id={`alias-${p.id}`} value={alias} maxLength={60} disabled={ocupado} onChange={(e) => setAlias(e.target.value)}
              className="min-h-10 min-w-0 flex-1 rounded-full bg-hueso/70 px-4 text-[14px] outline-none focus:bg-white focus:shadow-[inset_0_0_0_1px_var(--color-borde)]" />
            <button type="button" disabled={ocupado || alias.trim().length < 3 || alias.trim() === p.nombreMuestra} onClick={() => void cambiar({ alias }, "Guardando el nombre", `En su muestra y en los mensajes ahora es «${alias.trim()}».`)} className={botonChico}>Guardar nombre</button>
            {p.alias && <button type="button" disabled={ocupado} onClick={() => void cambiar({ alias: "" }, "Volviendo al nombre que sale solo", "Vuelve el nombre corto que sale solo.")} className="text-[12px] text-medio underline underline-offset-4">Usar el que sale solo</button>}
            <span className="w-full text-[12px] text-suave">Así se le nombra en la muestra, la propuesta y los mensajes. Si editaste el mensaje a mano, cámbialo ahí también.</span>
          </div>
          {/* Su precio (sistema/82): se cambia antes de mandar la propuesta; la muestra, la propuesta y el cobro lo usan. */}
          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            <label htmlFor={`precio-${p.id}`} className="text-suave">Precio de su web</label>
            <span className="inline-flex min-h-10 items-center rounded-full bg-hueso/70 pl-3 text-medio">USD
              <input id={`precio-${p.id}`} inputMode="numeric" value={monto} disabled={ocupado} onChange={(e) => setMonto(e.target.value.replace(/\D/g, "").slice(0, 4))}
                className="w-16 bg-transparent px-2 text-[14px] text-tinta outline-none" aria-describedby={`precio-ayuda-${p.id}`} />
            </span>
            <span className="text-suave">+ IVA</span>
            <button type="button" disabled={ocupado || !monto || Number(monto) === p.precio} onClick={() => void cambiar({ precio: Number(monto) }, "Guardando el precio", `Su propuesta ahora dice USD ${Number(monto)} + IVA.`)} className={botonChico}>Guardar precio</button>
            {p.precioPropio && <button type="button" disabled={ocupado} onClick={() => void cambiar({ precio: null }, "Volviendo al precio normal", `Su propuesta vuelve a USD ${p.precioOferta} + IVA.`)} className="text-[12px] text-medio underline underline-offset-4">Volver a USD {p.precioOferta}</button>}
            <span id={`precio-ayuda-${p.id}`} className="w-full text-[12px] text-suave">{p.precioPropio ? "Precio puesto a mano." : "Es el precio normal."} Cambia en su muestra, su propuesta y el mensaje de cobro.{p.acepto ? " Ojo: ya aceptó la propuesta con el precio que vio." : ""}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]" data-fotos>
            <span className="w-full text-[12px] text-suave">Fotos de su muestra</span>
            <input ref={entradaFotos} type="file" accept="image/*" multiple hidden aria-label={`Fotos para ${p.nombreMuestra}`} onChange={(e) => void ponerFotos(e.target.files)} />
            <button type="button" disabled={ocupado} onClick={() => entradaFotos.current?.click()} className={botonChico}>{p.fotos ? "Cambiar las fotos" : "Ponerle fotos"}</button>
            {p.fotos > 0 && (
              <>
                <span>{p.fotosEstudio ? "Le pusimos" : "Subió"} {p.fotos === 1 ? "1 foto" : `${p.fotos} fotos`}.</span>
                <a href={p.muestra} target="_blank" rel="noreferrer" className="underline underline-offset-4">Verlas ↗</a>
                <button type="button" disabled={ocupado} onClick={() => void cambiar({ quitarFotos: true }, "Quitando las fotos", "Su muestra vuelve a verse sin fotos.")} className="text-[12px] text-[#a33a0b] underline underline-offset-4">Quitarlas de la muestra</button>
              </>
            )}
            <span className="w-full text-[12px] text-suave">Hasta 3, de su local, su trabajo o su logo (por ejemplo de su Instagram). La primera es la principal. Solo fotos del negocio.</span>
          </div>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
            <a href={p.propuesta} target="_blank" rel="noreferrer" className="underline underline-offset-4">Su propuesta ↗</a>
            <span className="text-[12px] text-suave">{p.vistasPropuesta ? `La abrió ${p.vistasPropuesta === 1 ? "1 vez" : `${p.vistasPropuesta} veces`}` : "Todavía no la abre"}{p.seguimiento ? " · recordatorio enviado" : p.tocaSeguimiento ? " · le toca el recordatorio (en la tanda)" : ""}</span>
          </p>
          <label className="grid gap-1.5">
            <span className="text-[12px] text-suave">Mensaje{p.mensajePropio ? " · escrito a mano" : " · lo arma Imán"}</span>
            <textarea rows={6} value={mensaje} onChange={(e) => setMensaje(e.target.value)} disabled={ocupado} className="rounded-xl bg-hueso/60 p-3 text-[14px] outline-none focus:bg-white focus:shadow-[inset_0_0_0_1px_var(--color-borde)]" />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={ocupado || mensaje === p.mensaje} onClick={() => void cambiar({ mensaje }, "Guardando el mensaje", "Mensaje guardado.")} className={botonChico}>Guardar mensaje</button>
            {p.mensajePropio && <button type="button" disabled={ocupado} onClick={() => void cambiar({ mensaje: null }, "Volviendo al mensaje de Imán", "Volvió al mensaje de Imán.")} className={botonChico}>Volver al de Imán</button>}
          </div>
          <label className="grid gap-1.5">
            <span className="text-[12px] text-suave">Notas</span>
            <textarea rows={2} value={notas} onChange={(e) => setNotas(e.target.value)} disabled={ocupado} className="rounded-xl bg-hueso/60 p-3 text-[14px] outline-none focus:bg-white focus:shadow-[inset_0_0_0_1px_var(--color-borde)]" />
          </label>
          <div>
            <button type="button" disabled={ocupado || notas === p.notas} onClick={() => void cambiar({ notas }, "Guardando las notas", "Notas guardadas.")} className={botonChico}>Guardar notas</button>
          </div>
          <div className="rounded-xl bg-hueso/50 px-3 py-2 text-[13px]">
            <p className="text-[12px] text-suave">Lo que Sonda vio en su web</p>
            {p.sonda && (p.sonda.descripcion || p.sonda.secciones.length || p.sonda.redes.length) ? (
              <ul className="mt-1 grid gap-0.5">
                {p.sonda.descripcion && <li>Se describe como: «{p.sonda.descripcion}»</li>}
                {p.sonda.secciones.length > 0 && <li>Habla de: {p.sonda.secciones.join(" · ")}</li>}
                {p.sonda.redes.length > 0 && <li>Redes: {p.sonda.redes.map((r) => r.replace(/^https?:\/\/(www\.)?/, "")).join(" · ")}</li>}
              </ul>
            ) : <p className="mt-1 text-medio">{p.tipoWeb === "ok" ? "Su web no dice mucho de sí misma." : "No tiene una web propia que leer."}</p>}
          </div>
          <p className="text-[12px] text-suave">{[p.direccion, p.telefono, p.detalleWeb].filter(Boolean).join(" · ")}</p>
        </div>
      )}
    </li>
  );
}
