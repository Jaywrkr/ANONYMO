"use client";

// El editor de su web (sistema/147). A la izquierda, sus secciones (subir, bajar, arrastrar, ocultar) y los campos de la
// que elegiste; a la derecha, su web en vivo en un marco, que cambia mientras escribes. Todo queda en borrador hasta
// «Publicar cambios», y «Deshacer» (o ⌘Z) vuelve un paso atrás.
// Nivel cliente (sistema/148): el mismo editor en su «Mi web», con su enlace del portal. Cambia textos, servicios y precios,
// horario, WhatsApp, preguntas, fotos y aviso, y esconde o muestra secciones (sistema/191: todas menos la portada y el
// cierre); el orden de las secciones, la plantilla y el color quedan para el estudio.
// Tocar una parte de la web abre lo que se edita de ella.
// Editor visual (sistema/190): en el celular la web queda arriba, siempre a la vista y en la parte que se edita, y los
// campos abajo («Ver entera» la muestra completa). Cada parte de la lista dice qué tiene y avisa lo que sigue de ejemplo.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { ContenidoMuestra, PlantillaMuestra, WebPlantilla } from "@anonymo/pipeline";
import { acentoDe, paletaMuestra, variacionesDe } from "@anonymo/pipeline/src/prospectos/paleta.ts";
import { ColorAcento } from "./ColorAcento";
import { Encendido, Opciones, SelectorFecha, SelectorHora, fechaBonita as fechaCorta, horaBonita } from "./editor/Selectores";
import { DIAS_SEMANA, formaRecomendada, IDEA_MODULO, IDEA_RESERVA, moduloInicial, seguirServicios, NOMBRE_MODULO, NOMBRE_RESERVA, reservaInicial, TIPOS_MODULO, type Modulos, type TipoReserva } from "@anonymo/pipeline/src/prospectos/modulos.ts";
import { CON_CASOS, EDITABLE, nombreSeccion, type RespuestaVista } from "@/lib/secciones";
import { esSeccionNota, notaNueva, seccionDeNota, TOPE_NOTAS, type Nota } from "@anonymo/pipeline/src/prospectos/notas.ts";
import { hoySegun } from "@anonymo/pipeline/src/prospectos/horario.ts";
import { seccionFija } from "@anonymo/pipeline/src/prospectos/secciones.ts";
import { bloqueEditable, esquemaDe, sigueDeEjemplo, type Esquema } from "@/components/muestra/pro/bloques";
import { titularDe } from "@/components/muestra/pro/textos";
import type { Bloque } from "@anonymo/pipeline";

type Borrador = { c: ContenidoMuestra; fotos: string[]; aviso: string };
type Seccion = { id: string; oculta: boolean; nombre?: string };
/** Cómo se llama una sección en el editor: la de listas, por su título (sistema/194). */
const nom = (s: Seccion) => s.nombre || nombreSeccion(s.id);
const linea = "shadow-[inset_0_0_0_1px_var(--color-borde)]";
const campo = `min-h-11 w-full min-w-0 bg-white px-3 text-[16px] md:min-h-10 md:text-[14px] outline-none ${linea} focus:shadow-[inset_0_0_0_1px_var(--color-tinta)]`;
const chico = `inline-flex min-h-9 items-center gap-1.5 bg-white px-3 text-[13px] ${linea} transition hover:shadow-[inset_0_0_0_1px_rgba(26,24,22,.45)] disabled:opacity-40`;
const copia = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const inicialDe = (w: WebPlantilla): Borrador => ({ c: copia(w.contenido), fotos: [...w.fotos], aviso: w.aviso ?? "" });

type Nivel = "estudio" | "cliente";

export function EditorWeb({ id, inicial, plantillas = [], nivel = "estudio", t, volver, puedeDeshacerInicial = false, modulos, borrador = false, abrirAlEntrar, verWeb }: {
  /** La dirección de la web en línea (sistema/255): con ella sale «Ver mi web». */
  verWeb?: string;
  /** La parte que se abre al entrar (sistema/244): llega de «Llévame ahí» en la ayuda. «general» es aviso, color y módulo. */
  abrirAlEntrar?: string[];
  /** Su web todavía no está en línea (sistema/243): el botón guarda, no publica. */
  borrador?: boolean;
  /** Solo para el cliente (sistema/242): "si" si su plan trae el módulo de su negocio; si no, el nombre del plan que lo trae. */
  modulos?: string;
  id: string; inicial: WebPlantilla; plantillas?: { id: PlantillaMuestra; nombre: string; deSuRubro: boolean }[];
  nivel?: Nivel; t?: string; volver?: { href: string; texto: string }; puedeDeshacerInicial?: boolean;
}) {
  const cliente = nivel === "cliente";
  const [puedeDeshacer, setPuedeDeshacer] = useState(puedeDeshacerInicial);
  const [panel, setPanel] = useState<"editar" | "ver">("editar");
  const [publicado, setPublicado] = useState<Borrador>(() => inicialDe(inicial));
  const [b, setB] = useState<Borrador>(() => inicialDe(inicial));
  const [atras, setAtras] = useState<Borrador[]>([]);
  const [secciones, setSecciones] = useState<Seccion[]>([]);
  const [elegida, setElegida] = useState<string | null>(null);
  // Tocar una sección la abre en el panel (sistema/156): la lista se va y queda solo lo de esa sección, con «← Volver».
  const [abierta, setAbierta] = useState(false);
  const abrir = (id: string | null) => { setElegida(id); setAbierta(true); };
  // Se abre una sola vez, cuando la vista previa ya dijo qué secciones tiene su plantilla.
  const pedida = useRef(abrirAlEntrar);
  useEffect(() => {
    const q = pedida.current;
    if (!q?.length || !secciones.length) return;
    pedida.current = undefined;
    if (q.includes("general")) { abrir(null); return; }
    const s = q.map((x) => secciones.find((y) => !y.oculta && y.id.replace(/-\d+$/, "") === x)).find(Boolean);
    if (s) abrir(s.id);
  }, [secciones]);
  const [aparato, setAparato] = useState<"celular" | "compu">("celular");
  const [ocupado, setOcupado] = useState("");
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  const marco = useRef<HTMLIFrameElement>(null);
  const [arrastrando, setArrastrando] = useState<string | null>(null);

  // Si se publicó desde otro lado (el cliente o el estudio) y aquí no hay nada sin publicar, se toma lo nuevo (sistema/156).
  const llegada = useRef(inicial);
  useEffect(() => {
    if (llegada.current === inicial) return;
    llegada.current = inicial;
    const nuevo = inicialDe(inicial);
    setPublicado((viejo) => {
      setB((actual) => (JSON.stringify(actual) === JSON.stringify(viejo) ? nuevo : actual));
      return nuevo;
    });
  }, [inicial]);

  // El borrador no se pierde al salir (sistema/255): queda en este navegador y vuelve al entrar, si lo publicado no cambió.
  const llave = `editor-borrador-${id}`;
  useEffect(() => {
    try {
      const g = JSON.parse(localStorage.getItem(llave) ?? "null") as { base: string; b: Borrador } | null;
      if (g && g.base === JSON.stringify(inicialDe(inicial)) && JSON.stringify(g.b) !== g.base) { setB(g.b); setAviso({ ok: true, texto: "Recuperamos tus cambios sin publicar." }); }
    } catch { /* sin memoria en este navegador: se sigue sin borrador guardado */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const base = JSON.stringify(publicado);
        if (JSON.stringify(b) === base) localStorage.removeItem(llave); else localStorage.setItem(llave, JSON.stringify({ base, b }));
      } catch { /* lleno o bloqueado */ }
    }, 400);
    return () => clearTimeout(t);
  }, [b, publicado, llave]);

  // Cada cambio guarda el anterior para «Deshacer».
  const cambiar = useCallback((f: (x: Borrador) => void) => {
    setB((viejo) => { const nuevo = copia(viejo); f(nuevo); setAtras((a) => [...a.slice(-49), viejo]); return nuevo; });
    setAviso(null);
  }, []);
  const deshacer = useCallback(() => setAtras((a) => { if (!a.length) return a; setB(a.at(-1)!); return a.slice(0, -1); }), []);

  // La vista previa: se le manda el borrador cada vez que cambia y responde con sus secciones.
  const mandar = useCallback(() => {
    marco.current?.contentWindow?.postMessage({ tipo: "web", c: cliente && modulos && modulos !== "si" ? { ...b.c, modulos: undefined } : b.c, fotos: b.fotos, creditos: inicial.creditos ?? [], aviso: b.aviso || undefined }, location.origin);
  }, [b, inicial.creditos]);
  useEffect(() => { mandar(); }, [mandar]);
  // Otra plantilla trae otras secciones: la lista se vacía hasta que la vista previa mande la nueva.
  const plantillaAntes = useRef(b.c.plantilla);
  useEffect(() => { if (plantillaAntes.current !== b.c.plantilla) { plantillaAntes.current = b.c.plantilla; setSecciones([]); setElegida(null); } }, [b.c.plantilla]);
  useEffect(() => {
    const f = (e: MessageEvent<RespuestaVista>) => {
      if (e.origin !== location.origin || e.source !== marco.current?.contentWindow) return;
      if (e.data?.tipo === "lista-vacia") mandar();
      if (e.data?.tipo === "lista") setSecciones(e.data.secciones);
      if (e.data?.tipo === "tocada") {
        const base = e.data.id.replace(/-\d+$/, "");
        // El cliente solo abre lo que puede cambiar; el estudio abre cualquier sección (para moverla u ocultarla).
        if (!cliente || esSeccionNota(e.data.id) || (EDITABLE[base] && (base !== "antesdespues" || CON_CASOS.has(plantillaAntes.current)))) { setElegida(e.data.id); setAbierta(true); setPanel("editar"); }
      }
    };
    addEventListener("message", f);
    return () => removeEventListener("message", f);
  }, [mandar, cliente]);
  // Al volver a ver la web (en el celular estaba escondida), se la lleva otra vez a la parte elegida.
  useEffect(() => { marco.current?.contentWindow?.postMessage({ tipo: "senalar", id: elegida }, location.origin); }, [elegida, b.c.plantilla, panel]);
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !(e.target as HTMLElement)?.matches?.("input,textarea")) { e.preventDefault(); deshacer(); }
    };
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, [deshacer]);

  // Lo que cambió respecto de lo publicado: es lo que se manda al publicar.
  const cambios = useMemo(() => {
    const a = publicado.c, n = b.c, x: Record<string, unknown> = {};
    const dif = (p: unknown, q: unknown) => JSON.stringify(p ?? null) !== JSON.stringify(q ?? null);
    if (n.nombre !== a.nombre) x.nombre = n.nombre;
    if (n.bajada !== a.bajada) x.bajada = n.bajada;
    if ((n.titular ?? "") !== (a.titular ?? "")) x.titular = n.titular ?? "";
    if ((n.telefono ?? "") !== (a.telefono ?? "")) x.telefono = n.telefono ?? "";
    if (n.direccion !== a.direccion) x.direccion = n.direccion;
    if (dif(n.horario, a.horario)) x.horario = n.horario;
    if (dif(n.servicios, a.servicios) || dif(n.detalles, a.detalles)) x.servicios = n.servicios.map((s, i) => ({ nombre: s, detalle: n.detalles[i] ?? "" }));
    if ((n.color ?? null) !== (a.color ?? null)) x.color = n.color ?? null;
    if ((n.color2 ?? null) !== (a.color2 ?? null)) x.color2 = n.color2 ?? null;
    if (dif(n.preguntas, a.preguntas)) x.preguntas = n.preguntas ?? [];
    if (n.plantilla !== a.plantilla) x.plantilla = n.plantilla;
    if (dif(n.secciones, a.secciones) || (n.plantilla !== a.plantilla && n.secciones)) x.secciones = { orden: n.secciones?.orden ?? [], ocultas: n.secciones?.ocultas ?? [] };
    if (dif(b.fotos, publicado.fotos)) x.fotos = b.fotos;
    if (b.aviso !== publicado.aviso) x.aviso = b.aviso;
    if (dif(n.modulos, a.modulos)) x.modulos = n.modulos ?? {};
    if (dif(n.antesDespues, a.antesDespues)) x.antesDespues = n.antesDespues ?? [];
    if (dif(n.notas, a.notas)) x.notas = n.notas ?? [];
    // Secciones de listas (sistema/194): manda las que cambiaron; null = volvió a la de ejemplo.
    if (dif(n.bloques, a.bloques)) x.bloques = Object.fromEntries([...new Set([...Object.keys(n.bloques ?? {}), ...Object.keys(a.bloques ?? {})])]
      .filter((k) => dif(n.bloques?.[k], a.bloques?.[k])).map((k) => [k, n.bloques?.[k] ?? null]));
    return x;
  }, [b, publicado]);
  // Lo que sigue solo a los servicios (clases, turnos, catálogo) no cuenta como otro cambio.
  const nCambios = Object.keys(cambios).length - (cambios.servicios && cambios.modulos ? 1 : 0);

  // Publicar (o volver a como estaba): va con el enlace del portal si es el cliente; el estudio entra con su sesión.
  async function mandarAlServidor(cuerpo: Record<string, unknown>, haciendo: string, hecho: (ultimo?: string) => string) {
    if (ocupado) return;
    setOcupado(haciendo); setAviso(null);
    try {
      const r = await fetch(`/portal/${encodeURIComponent(id)}/mi-web/cambiar`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...(t ? { t } : {}), ...cuerpo }) });
      const j = (await r.json().catch(() => ({}))) as { plantilla?: WebPlantilla; ultimo?: string; puedeDeshacer?: boolean; error?: string };
      if (!r.ok || !j.plantilla) throw new Error(j.error ?? "No se pudo guardar. Vuelve a intentarlo.");
      const nuevo = inicialDe(j.plantilla);
      setPublicado(nuevo); setB(nuevo); setAtras([]);
      setPuedeDeshacer(!!j.puedeDeshacer);
      setAviso({ ok: true, texto: hecho(j.ultimo) });
      setAbierta(false);
    } catch (e) { setAviso({ ok: false, texto: (e as Error).message }); }
    finally { setOcupado(""); }
  }
  const publicar = () => nCambios ? mandarAlServidor({ accion: "plantilla", cambios }, borrador ? "Guardando" : "Publicando", (u) => (borrador ? `Guardado. Se verá cuando ${cliente ? "tu" : "su"} web salga en línea. ${u ?? ""}` : `Publicado: ya está en ${cliente ? "tu" : "su"} web. ${u ?? ""}`).trim()) : undefined;
  const volverAtras = () => mandarAlServidor({ accion: "deshacer" }, "Volviendo a como estaba", () => "Listo: volvió como estaba.");

  // Ordenar: parte del orden del borrador más reciente (no de la lista que llegó del marco,
  // que puede ir un paso atrás), así dos clics seguidos no se pisan.
  const lista = useRef<Seccion[]>([]);
  lista.current = secciones;
  // Los bloques del rubro (rubro-0, rubro-1…) se ordenan juntos, como la sección «rubro» que los agrupa (sistema/194).
  const raiz = (sid: string) => (/^rubro-\d+$/.test(sid) ? "rubro" : sid);
  const ordenActual = (x: Borrador) => {
    const ids = [...new Set(lista.current.map((s) => raiz(s.id)))];
    const o = x.c.secciones?.orden ?? [];
    return [...ids].sort((a, b) => (o.indexOf(a) < 0 ? o.length + ids.indexOf(a) : o.indexOf(a)) - (o.indexOf(b) < 0 ? o.length + ids.indexOf(b) : o.indexOf(b)));
  };
  const ordenar = (sid: string, hasta: number | ((ids: string[]) => number)) => cambiar((x) => {
    const desde = raiz(sid);
    const actual = ordenActual(x);
    const destino = typeof hasta === "function" ? hasta(actual) : hasta;
    const ids = actual.filter((s) => s !== desde);
    ids.splice(destino, 0, desde);
    x.c.secciones = { orden: ids, ocultas: x.c.secciones?.ocultas ?? [] };
  });
  // Una parte propia (sistema/250): nace con un título y se abre de una para escribirla.
  const agregarParte = () => { const n = notaNueva(); cambiar((x) => { x.c.notas = [...(x.c.notas ?? []), n]; }); setElegida(seccionDeNota(n)); setAbierta(true); setPanel("editar"); };
  // El cliente ordena lo que ve (sistema/248): salta por encima de lo escondido y nunca pasa la portada ni el cierre.
  const vecina = (sid: string, d: -1 | 1) => {
    const v = lista.current.filter((s) => !s.oculta);
    let i = v.findIndex((s) => s.id === sid) + d;
    while (v[i] && raiz(v[i]!.id) === raiz(sid)) i += d;
    return v[i] && !seccionFija(v[i]!.id) ? v[i]!.id : undefined;
  };
  const moverVisible = (sid: string, d: -1 | 1) => { const otra = vecina(sid, d); if (otra) ordenar(sid, (ids) => ids.indexOf(raiz(otra))); };
  // Esconder o mostrar (sistema/191): cualquier sección menos la portada y el cierre, también el cliente.
  // Lo escondido no se edita: si estaba abierta, el panel vuelve a la lista.
  const alternar = (sid: string) => { if (seccionFija(sid)) return; if (elegida === sid) setAbierta(false); cambiar((x) => {
    const o = new Set(x.c.secciones?.ocultas ?? []);
    // Antes de sistema/194 se escondía toda la sección «rubro»: se abre en sus bloques para tocar uno solo.
    if (o.has("rubro") && raiz(sid) === "rubro") { o.delete("rubro"); for (const s of lista.current) if (raiz(s.id) === "rubro") o.add(s.id); }
    if (o.has(sid)) o.delete(sid); else o.add(sid);
    const orden = x.c.secciones?.orden ?? [];
    // Sin nada escondido ni orden propio, queda como la plantilla: así mostrar lo que se escondió no cuenta como cambio.
    x.c.secciones = orden.length || o.size ? { orden, ocultas: [...o] } : undefined;
  }); };
  // «Antes y después» se edita solo donde sale de sus casos (Sonrisa); en otra plantilla lo arma ella.
  const editableDe = (sid: string) => {
    if (esSeccionNota(sid)) return b.c.notas?.some((n) => seccionDeNota(n) === sid) ? "nota" as const : undefined;
    const t = EDITABLE[sid.replace(/-\d+$/, "")];
    if (t === "antesdespues" && !CON_CASOS.has(b.c.plantilla)) return undefined;
    // Una sección de listas se edita si su plantilla y su rubro la tienen (sistema/194).
    if (t === "bloque" && !esquemaDe(b.c, sid)) return undefined;
    return t;
  };
  const tipo = elegida ? editableDe(elegida) : undefined;

  // En el celular (sistema/255): la web ocupa la pantalla y lo que se cambia sube en una hoja desde abajo. El alto es justo
  // el que queda libre entre lo de arriba y la barra de abajo del panel, así no hay doble desplazamiento.
  const raizEditor = useRef<HTMLDivElement>(null);
  const [altoMovil, setAltoMovil] = useState<number | undefined>(undefined);
  useEffect(() => {
    const medir = () => {
      const el = raizEditor.current;
      if (!el || !matchMedia("(max-width: 767px)").matches) { setAltoMovil(undefined); return; }
      const abajo = Math.max(0, ...[...document.querySelectorAll("nav")].filter((n) => { const s = getComputedStyle(n); return s.position === "fixed" && s.display !== "none" && n.getBoundingClientRect().bottom >= innerHeight - 2; }).map((n) => n.offsetHeight));
      setAltoMovil(Math.max(420, Math.round(innerHeight - el.getBoundingClientRect().top - scrollY - abajo)));
    };
    medir();
    // Lo de arriba (la barra del panel, un aviso) puede terminar de acomodarse después: se vuelve a medir.
    const luego = [setTimeout(medir, 120), setTimeout(medir, 600)];
    const o = new ResizeObserver(medir); o.observe(document.body);
    addEventListener("resize", medir);
    return () => { removeEventListener("resize", medir); o.disconnect(); luego.forEach(clearTimeout); };
  }, []);

  // Qué mostrar de la lista: todo, un grupo, o solo lo que sigue de ejemplo.
  const [grupo, setGrupo] = useState<"todo" | Grupo>("todo");
  const [soloFalta, setSoloFalta] = useState(false);
  const filas = secciones.filter((s) => !s.oculta).map((s) => { const ed = editableDe(s.id); return { s, ed, r: ed ? resumen(ed, b, s.id) : { texto: `Se arma sola con ${cliente ? "tus" : "sus"} datos` } as ReturnType<typeof resumen> }; });
  const editables = filas.filter((f) => f.ed);
  const faltan = editables.filter((f) => f.r.falta).length;
  const listas = editables.length - faltan;
  const visibles = filas.filter((f) => (grupo === "todo" || grupoDe(f.s.id) === grupo) && (!soloFalta || !!f.r.falta));
  useEffect(() => { if (soloFalta && !faltan) setSoloFalta(false); }, [soloFalta, faltan]);
  const tituloPanel = elegida ? nom(secciones.find((s) => s.id === elegida) ?? { id: elegida, oculta: false }) : cliente ? (modulos ? "Aviso, color y módulo" : "Aviso y color") : "Toda la web";
  const hoja = "max-md:rounded-t-2xl max-md:shadow-[0_-10px_30px_-12px_rgba(26,24,22,.35)] max-md:order-2";
  const cambiosTxt = `${nCambios} ${nCambios === 1 ? "cambio" : "cambios"}`;

  return (
    <div ref={raizEditor} style={altoMovil ? { height: altoMovil } : undefined} className={`editor-web flex flex-col overflow-hidden md:min-h-[560px] ${cliente ? "md:h-full" : "md:h-[calc(100dvh-16px)]"}`}>
      {/* Arriba: volver, un solo estado, deshacer, ver la web y un solo botón. */}
      <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-borde bg-[#fbfaf7] px-3 py-2.5 md:px-5">
        {(!cliente || volver) && <Link href={volver?.href ?? `/estudio/${id}/web`} data-volver-editor className={`${chico} rounded-lg`}><span aria-hidden>←</span><span className="max-md:sr-only">{volver?.texto ?? "Su web"}</span></Link>}
        {!cliente && <p className="min-w-0 max-w-[30vw] truncate text-[15px] font-medium">{b.c.nombre}</p>}
        <p data-estado-borrador className={`flex min-w-0 items-center gap-2 text-[13px] ${nCambios ? "text-[#a35a0b]" : "text-suave"} ${cliente ? "max-md:sr-only" : ""}`}>
          <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${nCambios ? "bg-[#e8a33d]" : borrador ? "bg-[#b9b2a7]" : "bg-[#2fb47c]"}`} />
          <span className="truncate">{nCambios ? `${cambiosTxt} sin publicar` : borrador ? `Todo guardado · ${cliente ? "tu" : "su"} web aún no está en línea` : "Todo publicado"}</span>
        </p>
        <div className="ml-auto flex items-center gap-2 max-md:w-full">
          <button type="button" data-deshacer onClick={deshacer} disabled={!atras.length || !!ocupado} className={`${chico} rounded-lg`} title="Ctrl+Z" aria-label="Deshacer"><span aria-hidden>↶</span><span className="hidden lg:inline">Deshacer</span></button>
          <div role="group" aria-label="Ver en" className={`hidden overflow-hidden rounded-lg md:flex ${linea}`}>
            {(["celular", "compu"] as const).map((a) => (
              <button key={a} type="button" aria-pressed={aparato === a} onClick={() => setAparato(a)} className={`min-h-9 px-3 text-[13px] ${aparato === a ? "bg-tinta text-white" : "bg-white"}`}>{a === "celular" ? "Celular" : "Computadora"}</button>
            ))}
          </div>
          {verWeb && <a href={verWeb} target="_blank" rel="noopener" data-ver-web-editor className={`${chico} rounded-lg ${cliente && !borrador ? "max-md:hidden" : ""}`}>Ver {cliente ? "mi" : "su"} web<span aria-hidden>↗</span></a>}
          <button type="button" data-publicar-cambios onClick={() => void publicar()} disabled={!nCambios || !!ocupado} className="min-h-10 whitespace-nowrap rounded-lg bg-tinta px-4 text-[13.5px] font-medium text-white disabled:opacity-40 max-md:flex-1 md:min-h-9">{ocupado ? `${ocupado}…` : nCambios ? `${borrador ? "Guardar" : "Publicar"} ${cambiosTxt}` : borrador ? "Todo guardado" : "Todo publicado"}</button>
        </div>
        {aviso && (
          <p role="status" data-aviso-editor className={`flex w-full flex-wrap items-center gap-x-3 text-[13px] ${aviso.ok ? "text-[#17714a]" : "text-[#a33a0b]"}`}>
            {aviso.texto}
            {aviso.ok && puedeDeshacer && !nCambios && <button type="button" data-volver-como-estaba onClick={() => void volverAtras()} disabled={!!ocupado} className={`${chico} rounded-lg`}>Volver a como estaba</button>}
          </p>
        )}
      </div>

      <div className={`flex min-h-0 flex-1 flex-col md:grid ${abierta ? "md:grid-cols-[300px_minmax(0,1fr)_380px]" : "md:grid-cols-[300px_minmax(0,1fr)]"}`}>
        {/* Izquierda (abajo en el celular): la web parte por parte. */}
        <aside data-panel-campos className={`barras-finas min-h-0 overflow-y-auto bg-[#fbfaf7] p-3 md:block md:border-r md:border-borde ${hoja} ${panel === "ver" || abierta ? "max-md:hidden" : "max-md:h-[48%] max-md:shrink-0"}`}>
          <div className="mb-2 flex items-center justify-between gap-2 md:hidden">
            <p className="text-[13px] font-medium">Partes de {cliente ? "tu" : "su"} web</p>
            <button type="button" data-panel-editor="ver" onClick={() => setPanel("ver")} className={`${chico} rounded-lg`}>Ver la web entera</button>
          </div>
          {!cliente && <button type="button" onClick={() => abrir(null)} aria-pressed={abierta && elegida === null} className={`mb-3 flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-left text-[14px] ${abierta && elegida === null ? "bg-[#e6eefb] shadow-[inset_0_0_0_1.5px_#378ADD]" : `bg-white ${linea}`}`}>Toda la web: plantilla, color y aviso<span aria-hidden className="text-suave">›</span></button>}
          {/* Cuánto ya es suyo: una sola barra en lugar de una etiqueta por parte. */}
          {editables.length > 0 && (
            <div data-avance-editor className="mb-3 rounded-lg bg-white p-3 shadow-[0_0_0_1px_rgba(26,24,22,.08)]">
              <div className="flex items-baseline justify-between gap-2"><p className="text-[13px] font-medium">{faltan ? `${listas} de ${editables.length} partes con lo ${cliente ? "tuyo" : "suyo"}` : `Todo es ${cliente ? "tuyo" : "suyo"}: nada de ejemplo`}</p></div>
              <div aria-hidden className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#ece7df]"><div className="h-full rounded-full bg-[#2fb47c] transition-[width]" style={{ width: `${Math.round((listas / editables.length) * 100)}%` }} /></div>
              {faltan > 0 && <button type="button" data-solo-falta aria-pressed={soloFalta} onClick={() => setSoloFalta((x) => !x)} className={`mt-2.5 inline-flex min-h-9 items-center rounded-lg px-3 text-[12.5px] ${soloFalta ? "bg-tinta text-white" : `bg-white ${linea}`}`}>{soloFalta ? "Ver todas las partes" : `Ver solo lo que falta (${faltan})`}</button>}
            </div>
          )}
          <div role="group" aria-label="Qué partes ver" className="mb-2 flex flex-wrap gap-1">
            {([["todo", "Todo"], ["esencial", "Lo esencial"], ["rubro", `Lo de ${cliente ? "tu" : "su"} rubro`], ["extras", "Extras"]] as const).filter(([g]) => g === "todo" || filas.some((f) => grupoDe(f.s.id) === g)).map(([g, n]) => (
              <button key={g} type="button" data-grupo={g} aria-pressed={grupo === g} onClick={() => setGrupo(g)} className={`min-h-9 rounded-full px-3 text-[12.5px] ${grupo === g ? "bg-tinta text-white" : `bg-white text-medio ${linea}`}`}>{n}</button>
            ))}
          </div>
          <ul data-secciones className="grid gap-1">
            {visibles.map(({ s, ed, r }) => {
              const fija = seccionFija(s.id);
              return (
                <li key={s.id} data-seccion={s.id} draggable={!fija} onDragStart={() => setArrastrando(s.id)} onDragEnd={() => setArrastrando(null)}
                  onDragOver={(e) => { if (arrastrando && !fija) e.preventDefault(); }} onDrop={(e) => { e.preventDefault(); if (arrastrando && arrastrando !== s.id && !fija) ordenar(arrastrando, (ids) => ids.indexOf(raiz(s.id))); setArrastrando(null); }}
                  className={`flex min-w-0 items-stretch overflow-hidden rounded-lg transition ${abierta && elegida === s.id ? "bg-[#e6eefb] shadow-[inset_0_0_0_1.5px_#378ADD]" : "bg-white shadow-[0_0_0_1px_rgba(26,24,22,.06)]"} ${arrastrando === s.id ? "opacity-50" : ""}`}>
                  <button type="button" data-abrir-parte onClick={() => abrir(s.id)} aria-pressed={abierta && elegida === s.id} className="flex min-h-14 min-w-0 flex-1 items-center gap-2.5 py-2 pr-1 text-left hover:bg-[#f6f3ee]">
                    <span className="min-w-0 flex-1">
                      <span className="flex min-w-0 items-center gap-1.5 text-[14.5px]"><span className="truncate">{nom(s)}</span>{r.falta && <i data-falta title={r.falta} aria-label={r.falta} className="h-2 w-2 shrink-0 rounded-full bg-[#e8a33d]" />}</span>
                      {r.texto && <span data-resumen className="mt-0.5 block truncate text-[12px] text-medio">{r.falta ?? r.texto}</span>}
                    </span>
                    {r.fotos?.length ? <span aria-hidden className="flex shrink-0 -space-x-2">{r.fotos.slice(0, 2).map((f, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={i} src={f} alt="" className="h-8 w-8 rounded-md object-cover shadow-[0_0_0_2px_#fff]" />
                    ))}</span> : null}
                  </button>
                  {/* Subir y bajar, siempre a mano: sin entrar a un modo aparte. */}
                  {fija
                    ? <span aria-hidden className="order-first w-9 shrink-0" />
                    : <span className="order-first flex w-9 shrink-0 flex-col">
                        <button type="button" data-subir={s.id} aria-label={`Subir ${nom(s)}`} disabled={!vecina(s.id, -1)} onClick={() => moverVisible(s.id, -1)} className="grid flex-1 place-items-center text-[13px] text-suave hover:bg-[#f6f3ee] hover:text-tinta disabled:opacity-20">▲</button>
                        <button type="button" data-bajar={s.id} aria-label={`Bajar ${nom(s)}`} disabled={!vecina(s.id, 1)} onClick={() => moverVisible(s.id, 1)} className="grid flex-1 place-items-center text-[13px] text-suave hover:bg-[#f6f3ee] hover:text-tinta disabled:opacity-20">▼</button>
                      </span>}
                  {fija ? <span className="flex w-[58px] shrink-0 items-center justify-center text-[10.5px] text-suave">Siempre</span> : <Interruptor id={s.id} visible onClick={() => alternar(s.id)} />}
                </li>
              );
            })}
            {!visibles.length && <li className="rounded-lg bg-white p-3 text-[13px] text-medio">Nada por aquí. <button type="button" onClick={() => { setGrupo("todo"); setSoloFalta(false); }} className="font-medium underline underline-offset-4">Ver todas las partes</button></li>}
          </ul>
          {(b.c.notas?.length ?? 0) < TOPE_NOTAS && (
            <button type="button" data-agregar-parte onClick={agregarParte} className="mt-2 flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-[13.5px] text-medio shadow-[inset_0_0_0_1px_rgba(26,24,22,.14)] hover:bg-white"><span aria-hidden className="text-[18px] leading-none">+</span> Agregar una parte propia</button>
          )}
          {secciones.some((s) => s.oculta) && (<>
            <p className="mb-2 mt-5 text-[12px] text-suave">Escondidas: no salen en {cliente ? "tu" : "su"} web</p>
            <ul data-escondidas className="grid gap-1">
              {secciones.filter((s) => s.oculta).map((s) => (
                <li key={s.id} data-seccion-escondida={s.id} className="flex min-h-12 items-center gap-1 rounded-lg bg-white/60 pl-3">
                  <span className="min-w-0 flex-1 truncate text-[14.5px] text-medio">{nom(s)}</span>
                  <Interruptor id={s.id} visible={false} onClick={() => alternar(s.id)} />
                </li>
              ))}
            </ul>
          </>)}
          {cliente && (<>
            <p className="mb-2 mt-5 text-[12px] text-suave">De toda tu web</p>
            <button type="button" onClick={() => abrir(null)} aria-pressed={abierta && elegida === null} data-elegir-aviso className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-lg px-3 text-left text-[14.5px] transition ${abierta && elegida === null ? "bg-[#e6eefb] shadow-[inset_0_0_0_1.5px_#378ADD]" : "bg-white shadow-[0_0_0_1px_rgba(26,24,22,.06)] hover:bg-[#f6f3ee]"}`}>
              <span className="min-w-0"><span className="block">{modulos ? "Aviso, color y módulo" : "Aviso y color"}</span><span className="block truncate text-[12px] text-suave">{b.aviso || "Sin aviso"}</span></span><span aria-hidden className="text-suave">›</span>
            </button>
          </>)}
        </aside>

        {/* Centro: la web, en vivo. Tocar una parte la abre a la derecha. */}
        <div data-vista-web={cliente && panel === "editar" ? "arriba" : undefined} className="flex min-h-0 flex-1 items-start justify-center overflow-hidden bg-hueso max-md:order-1 md:overflow-auto md:p-5">
          <div className={`h-full bg-white ${aparato === "celular" ? "w-full md:w-[390px] md:max-w-full md:shadow-[0_0_0_8px_#1a1816]" : `w-full ${linea}`}`}>
            <iframe ref={marco} src="/web/vista-previa" title={cliente ? "Tu web en vivo" : "Su web en vivo"} className="h-full w-full border-0 md:min-h-[500px]" onLoad={mandar} />
          </div>
        </div>
        {panel === "ver" && !abierta && (
          <div className="order-3 flex shrink-0 items-center justify-between gap-3 border-t border-borde bg-[#fbfaf7] px-3 py-2 md:hidden">
            <p className="text-[12.5px] text-medio">Toca una parte de la web para cambiarla.</p>
            <button type="button" data-panel-editor="editar" onClick={() => setPanel("editar")} className="min-h-10 rounded-lg bg-tinta px-4 text-[13px] font-medium text-white">Ver las partes</button>
          </div>
        )}

        {/* Derecha (hoja de abajo en el celular): lo que se cambia de la parte elegida. Se cierra con «Listo» y al publicar. */}
        {abierta && (
          <section data-panel-editar aria-label={tituloPanel} className={`flex min-h-0 flex-col bg-[#fbfaf7] md:border-l md:border-borde ${hoja} max-md:h-[62%] max-md:shrink-0`}>
            <header className="flex shrink-0 items-center justify-between gap-3 border-b border-borde px-4 py-2.5">
              <p className="min-w-0 truncate text-[16px] font-medium leading-tight">{tituloPanel}</p>
              <button type="button" onClick={() => setAbierta(false)} data-volver-secciones aria-label="Cerrar" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-[18px] text-medio hover:bg-white hover:text-tinta">×</button>
            </header>
            <div data-seccion-abierta={elegida ?? "toda"} className="barras-finas aparece min-h-0 flex-1 overflow-y-auto p-4">
            {elegida === null && (cliente ? (
              <div className="grid gap-5">
                <AvisoWeb b={b} cambiar={cambiar} />
                {/* Su color (sistema/244): lo cambia él, igual que en su guía. */}
                <div data-color-cliente>
                  <p className="mb-1 text-[12px] text-suave">Tu color</p>
                  <span className="flex flex-wrap items-center gap-3">
                    <input type="color" aria-label="Tu color" value={b.c.color ?? b.c.paleta.bloque} onChange={(e) => { const v = e.target.value.toUpperCase(); cambiar((x) => { x.c.color = v; x.c.paleta = paletaMuestra(x.c.plantilla, x.c.tono, v); }); }} className="h-11 w-14 cursor-pointer bg-white p-1 shadow-[inset_0_0_0_1px_var(--color-borde)]" />
                    {b.c.color && <button type="button" data-color-ejemplo onClick={() => cambiar((x) => { x.c.color = undefined; x.c.paleta = paletaMuestra(x.c.plantilla, x.c.tono); })} className={chico}>Volver al de mi plantilla</button>}
                  </span>
                </div>
                {plantillas.filter((p) => p.deSuRubro).length > 1 && (
                  <div data-disenos className="grid gap-2">
                    <span className="text-[12px] text-suave">El diseño de tu web. Tus textos y fotos se quedan; el orden de las partes vuelve al de ese diseño.</span>
                    {plantillas.filter((p) => p.deSuRubro).map((p) => (
                      <button key={p.id} type="button" data-diseno={p.id} aria-pressed={b.c.plantilla === p.id} onClick={() => { if (b.c.plantilla !== p.id) cambiar((x) => { x.c.plantilla = p.id; x.c.paleta = paletaMuestra(x.c.plantilla, x.c.tono, x.c.color); x.c.secciones = undefined; }); }}
                        className={`flex min-h-12 items-center justify-between gap-3 px-3 text-left text-[14px] ${b.c.plantilla === p.id ? "bg-tinta text-white" : `bg-white ${linea}`}`}><span className="font-medium">{p.nombre}</span><span className="text-[12px] opacity-75">{b.c.plantilla === p.id ? "El tuyo" : "Probar"}</span></button>
                    ))}
                  </div>
                )}
                {modulos === "si" ? <ModulosWeb b={b} cambiar={cambiar} uno pedir={t && !borrador ? `/portal/${encodeURIComponent(id)}/mi-web?t=${encodeURIComponent(t)}&ver=pedir` : undefined} />
                  : modulos ? <p data-modulos-plan className="bg-white p-3 text-[13px] leading-snug text-medio shadow-[0_0_0_1px_rgba(26,24,22,.08)]"><b className="block font-medium text-tinta">Turnos, mesas, clases, catálogo o cotizador</b>El módulo de tu negocio viene en el plan {modulos}. Lo cambias en «Tu plan», en el menú de tu panel.</p> : null}
              </div>
            ) : <TodaLaWeb b={b} cambiar={cambiar} plantillas={plantillas} />)}
            {tipo === "portada" && <Portada b={b} cambiar={cambiar} />}
            {tipo === "servicios" && <Servicios b={b} cambiar={cambiar} />}
            {tipo === "ubicacion" && <Ubicacion b={b} cambiar={cambiar} />}
            {tipo === "preguntas" && <Preguntas b={b} cambiar={cambiar} />}
            {tipo === "galeria" && <Fotos id={id} t={t} b={b} cambiar={cambiar} />}
            {tipo === "turnos" && <PanelTurnos b={b} cambiar={cambiar} />}
            {tipo === "catalogo" && <PanelCatalogo b={b} cambiar={cambiar} />}
            {tipo === "cotizador" && <PanelCotizador b={b} cambiar={cambiar} />}
            {tipo === "antesdespues" && <PanelCasos id={id} t={t} b={b} cambiar={cambiar} />}
            {tipo === "nota" && elegida && <PanelNota sid={elegida} id={id} t={t} b={b} cambiar={cambiar} alQuitar={() => setElegida(null)} tu={cliente} />}
            {tipo === "bloque" && elegida && <PanelBloque sid={elegida} id={id} t={t} b={b} cambiar={cambiar} />}
            {elegida && !tipo && <p className="text-[13px] text-medio">Este bloque se arma solo con lo que sabemos del negocio. Aquí puedes moverlo u ocultarlo.</p>}
            </div>
            <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-borde px-4 py-2.5">
              <p className="text-[12px] text-suave">{nCambios ? `Queda en borrador hasta ${borrador ? "guardar" : "publicar"}.` : "Sin cambios."}</p>
              <button type="button" data-listo-panel onClick={() => setAbierta(false)} className="min-h-10 rounded-lg bg-white px-5 text-[13.5px] font-medium shadow-[inset_0_0_0_1px_var(--color-tinta)] hover:bg-tinta hover:text-white">Listo</button>
            </footer>
          </section>
        )}
      </div>
    </div>
  );
}

type Grupo = "esencial" | "rubro" | "extras";
const ESENCIAL = new Set(["portada", "servicios", "galeria", "ubicacion", "preguntas", "cierre"]);
/** En qué grupo de la lista va cada parte (sistema/255). */
const grupoDe = (sid: string): Grupo => (esSeccionNota(sid) ? "extras" : ESENCIAL.has(sid.replace(/-\d+$/, "")) ? "esencial" : "rubro");

/** Cada texto con su largo según lo que hace en la web (sistema/156): un título no lleva un párrafo.
 *  Se ve cuánto queda cuando falta poco, y no deja pasar del máximo. */
function Limite({ v, max, children }: { v: string; max: number; children: React.ReactNode }) {
  const n = (v ?? "").length, cerca = n >= max * 0.75;
  return (
    <div className="relative" data-limite={max}>
      {children}
      {cerca && <span aria-live="polite" className={`pointer-events-none absolute bottom-1.5 right-2 rounded bg-white/90 px-1 font-mono text-[11px] tabular-nums ${n >= max ? "text-[#a33a0b]" : "text-[#a35a0b]"}`}>{max - n > 0 ? `quedan ${max - n}` : "al máximo"}</span>}
    </div>
  );
}

type Prop = { b: Borrador; cambiar: (f: (x: Borrador) => void) => void };
const Etiqueta = ({ t, children }: { t: string; children: React.ReactNode }) => <label className="grid gap-1"><span className="text-[12px] text-suave">{t}</span>{children}</label>;

function TodaLaWeb({ b, cambiar, plantillas }: Prop & { plantillas: { id: PlantillaMuestra; nombre: string; deSuRubro: boolean }[] }) {
  return (
    <div className="grid gap-4">
      <Etiqueta t="Plantilla">
        <select value={b.c.plantilla} aria-label="Plantilla" className={campo} onChange={(e) => cambiar((x) => { x.c.plantilla = e.target.value as PlantillaMuestra; x.c.paleta = paletaMuestra(x.c.plantilla, x.c.tono, x.c.color); x.c.secciones = undefined; })}>
          <optgroup label="De su rubro">{plantillas.filter((p) => p.deSuRubro).map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}</optgroup>
          <optgroup label="Otras">{plantillas.filter((p) => !p.deSuRubro).map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}</optgroup>
        </select>
      </Etiqueta>
      <Etiqueta t="Color de su marca">
        <span className="flex items-center gap-3">
          <input type="color" aria-label="Color de su marca" value={b.c.color ?? b.c.paleta.bloque} onChange={(e) => { const v = e.target.value.toUpperCase(); cambiar((x) => { x.c.color = v; x.c.paleta = paletaMuestra(x.c.plantilla, x.c.tono, v); }); }} className={`h-10 w-14 cursor-pointer bg-white ${linea}`} />
          {b.c.color && <button type="button" onClick={() => cambiar((x) => { x.c.color = undefined; x.c.paleta = paletaMuestra(x.c.plantilla, x.c.tono); })} className="text-[13px] text-medio underline underline-offset-4">Usar el de la plantilla</button>}
        </span>
      </Etiqueta>
      {/* Color de acento (sistema/216): opcional; sin elegir sale del principal. */}
      <Etiqueta t="Color de acento">
        <ColorAcento elegido={b.c.color2} actual={acentoDe(b.c.paleta, b.c.color2).vivo} variaciones={variacionesDe(b.c.paleta)}
          onElegir={(v) => cambiar((x) => { x.c.color2 = v ?? undefined; })} />
      </Etiqueta>
      <Etiqueta t="Aviso arriba de la web (vacío para quitarlo)">
        <Limite v={b.aviso} max={70}><input value={b.aviso} maxLength={70} placeholder="Cerrado por feriado" onChange={(e) => { const v = e.target.value; cambiar((x) => { x.aviso = v; }); }} className={campo} /></Limite>
      </Etiqueta>
      <ModulosWeb b={b} cambiar={cambiar} />
    </div>
  );
}

// Los módulos (sistema/150): se activan aquí y aparecen como una sección más, antes de «Ubicación». El estudio puede
// encender varios; el cliente también (sistema/250); solo las formas de reservar se reemplazan entre sí.
/** Lo que se puede encender (sistema/246): las reservas vienen en tres formas (cita, mesa, clase) y son el mismo módulo. */
const OPCIONES_MODULO: { id: string; m: keyof Modulos; reserva?: TipoReserva; nombre: string; idea: string }[] = [
  ...(["cita", "mesa", "clase", "estadia"] as const).map((r) => ({ id: r === "cita" ? "turnos" : r, m: "turnos" as const, reserva: r, nombre: NOMBRE_RESERVA[r], idea: IDEA_RESERVA[r] })),
  ...TIPOS_MODULO.filter((m) => m !== "turnos").map((m) => ({ id: m, m, nombre: NOMBRE_MODULO[m], idea: IDEA_MODULO[m] })),
];
function ModulosWeb({ b, cambiar, uno = false, pedir }: Prop & { uno?: boolean; pedir?: string }) {
  const recomendado = formaRecomendada(b.c.rubro ?? "");
  const cuantos = Object.keys(b.c.modulos ?? {}).length;
  return (
    <div data-modulos className="grid gap-2">
      <span className="text-[12px] leading-snug text-suave">{uno ? (cuantos > 1 ? `Tu web tiene ${cuantos} módulos. Puedes cambiar uno por otro.` : "Tu plan trae un módulo: elige cuál. Lo cambias por otro cuando quieras.") : "Módulos"}</span>
      {OPCIONES_MODULO.map((o) => {
        const actual = b.c.modulos?.[o.m];
        const activo = !!actual && (!o.reserva || (b.c.modulos?.turnos?.tipo ?? "cita") === o.reserva);
        return (
          <label key={o.id} className={`flex cursor-pointer items-start gap-3 bg-white p-3 ${activo ? "shadow-[inset_0_0_0_1.5px_var(--color-tinta)]" : linea}`}>
            <input type={uno && cuantos <= 1 ? "radio" : "checkbox"} name="modulo-web" data-modulo-activo={o.id} checked={activo} className="mt-1 h-4 w-4 accent-[var(--color-tinta)]"
              onClick={() => { if (uno && cuantos <= 1 && activo) cambiar((x) => { x.c.modulos = undefined; }); }}
              onChange={() => cambiar((x) => {
                const antes: Modulos = x.c.modulos ?? {};
                // El plan trae uno (sistema/255): elegir otro reemplaza al que había. Quien ya tiene dos los conserva y cambia uno por otro.
                const nuevo: Modulos = uno && cuantos <= 1 && !activo ? {} : { ...antes };
                if (activo) delete nuevo[o.m];
                else {
                  if (uno && cuantos > 1 && !antes[o.m]) { const sale = Object.keys(antes).find((k) => k !== "turnos" || !o.reserva); if (sale) delete (nuevo as Record<string, unknown>)[sale]; }
                  // Otra forma de reserva reemplaza a la que había: son el mismo módulo.
                  if (o.reserva) nuevo.turnos = { ...reservaInicial(o.reserva, x.c), bloquear: true };
                  else (nuevo as Record<string, unknown>)[o.m] = moduloInicial(o.m, x.c);
                }
                x.c.modulos = Object.keys(nuevo).length ? nuevo : undefined;
              })} />
            <span><span className="flex flex-wrap items-center gap-2 text-[14px] font-medium">{o.nombre}{o.id === recomendado && <span data-recomendado={o.id} className="rounded-full bg-[#e3f3ea] px-2 py-0.5 text-[11.5px] font-medium text-[#17714a]">Va con {uno ? "tu" : "su"} rubro</span>}</span><span className="block text-[12px] leading-snug text-medio">{o.idea}</span></span>
          </label>
        );
      })}
      {uno && <p data-segundo-modulo className="flex flex-wrap items-center justify-between gap-2 bg-white p-3 text-[12.5px] leading-snug text-medio shadow-[0_0_0_1px_rgba(26,24,22,.08)]"><span>¿Necesitas dos a la vez? Es un extra al mes.</span>{pedir && <a href={pedir} data-pedir-modulo className={`${chico} rounded-lg`}>Pedir un módulo más</a>}</p>}
    </div>
  );
}

// ——— Paneles de los módulos (sistema/150). Los usan el estudio y el cliente: cambian lo de adentro, no lo activan. ———

const quitarBtn = "inline-flex min-h-9 items-center justify-self-start rounded-full px-3 text-[12.5px] text-[#a33a0b] shadow-[inset_0_0_0_1px_rgba(163,58,11,.3)] transition hover:bg-[#fbeee8]";

const TINTES = ["#1a1816", "#2f6f55", "#a3552a", "#3b5a86", "#7a4a7d", "#8a6d1f"];
type Turnos = NonNullable<Modulos["turnos"]>;

function PanelClases({ t, poner, piezas }: { t: Turnos; poner: (f: (x: Turnos) => void) => void; piezas: { adelante: React.ReactNode; cerrado: React.ReactNode; bloquear: React.ReactNode } }) {
  const [activa, setActiva] = useState(0);
  const i = Math.min(activa, t.servicios.length - 1);
  const s = t.servicios[i]!;
  const horasDe = (x: Turnos["servicios"][number]) => [...new Set((x.horas ?? []).map(([, h]) => h))].sort();
  const horas = horasDe(s);
  const todas = [...new Set(t.servicios.flatMap(horasDe))].sort();
  const alternar = (d: number, h: string) => poner((y) => { const hs = y.servicios[i]!.horas ?? []; const va = hs.some(([x, z]) => x === d && z === h); y.servicios[i]!.horas = va ? hs.filter(([x, z]) => !(x === d && z === h)) : [...hs, [d, h]]; });
  const numero = (v: number, min: number, max: number, paso: number, etiqueta: string, alCambiar: (n: number) => void, dato?: string) =>
    <input type="number" inputMode="numeric" min={min} max={max} step={paso} value={v} aria-label={etiqueta} data-campo-reserva={dato} onChange={(e) => alCambiar(Math.min(max, Math.max(min, Number(e.target.value) || min)))} className={`${campo} tabular-nums`} />;
  return (
    <div className="grid gap-4" data-panel-reserva="clase">
      {t.ejemplo && <p className="bg-[#fff4e5] p-3 text-[13px] text-[#8a4b00]">Estas clases y horarios son de ejemplo: pon los tuyos.</p>}
      {/* Las clases: se elige una y la semana la muestra resaltada. */}
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Tus clases">
        {t.servicios.map((x, k) => (
          <button key={k} type="button" role="tab" aria-selected={k === i} data-clase-tab={k} onClick={() => setActiva(k)} className={`inline-flex min-h-10 items-center gap-2 px-3 text-[13.5px] ${k === i ? "bg-tinta text-white" : `bg-white ${linea}`}`}>
            <i aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: k === i ? "#fff" : TINTES[k % TINTES.length] }} />{x.nombre || `Clase ${k + 1}`}
          </button>
        ))}
        {t.servicios.length < 12 && <button type="button" data-otra-clase onClick={() => { poner((y) => { y.servicios.push({ nombre: "Nueva clase", minutos: 60, cupos: 10, horas: [[0, "18:00"]] }); }); setActiva(t.servicios.length); }} className={`${chico} min-h-10`}>+ Clase</button>}
      </div>

      {/* La semana de un vistazo: días arriba, horas a la izquierda. Tocar un cuadro pone o quita la clase elegida. */}
      <div data-semana className={`overflow-x-auto bg-white p-2 ${linea}`}>
        <table className="w-full min-w-[300px] border-separate border-spacing-0.5 text-center">
          <thead><tr><th className="w-10" />{DIAS_SEMANA.map((n) => <th key={n} scope="col" className="pb-1 text-[11px] font-normal text-suave">{n.slice(0, 2)}</th>)}</tr></thead>
          <tbody>
            {todas.map((h) => (
              <tr key={h}>
                <th scope="row" className="pr-1 text-right text-[11.5px] font-normal tabular-nums text-medio">{horaBonita(h)}</th>
                {DIAS_SEMANA.map((n, d) => {
                  const ahi = t.servicios.map((x, k) => ((x.horas ?? []).some(([a, z]) => a === d && z === h) ? k : -1)).filter((k) => k >= 0);
                  const mia = ahi.includes(i);
                  return (
                    <td key={d} className="p-0">
                      <button type="button" aria-pressed={mia} aria-label={`${s.nombre}: ${n} a las ${horaBonita(h)}`} data-celda-semana={`${d}-${h}`} onClick={() => alternar(d, h)}
                        className={`flex h-9 w-full items-center justify-center gap-0.5 ${mia ? "bg-[#e9efe9] shadow-[inset_0_0_0_1.5px_#1a1816]" : "bg-[#f6f3ee] hover:bg-[#ebe6de]"}`}>
                        {ahi.map((k) => <i key={k} aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: TINTES[k % TINTES.length] }} />)}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-1.5 text-[11.5px] text-suave">Cada punto es una clase. Toca un cuadro para poner o quitar «{s.nombre}» ahí.</p>
      </div>

      {/* La clase elegida: nombre, cupos y duración en una fila; sus horas, cada una con sus siete días. */}
      <div data-clase={i} className={`grid gap-3 bg-white p-3 ${linea}`}>
        <div className="grid grid-cols-[minmax(0,1fr)_72px_72px] gap-2">
          <Etiqueta t="Clase"><input value={s.nombre} maxLength={40} aria-label={`Nombre de la clase ${i + 1}`} onChange={(e) => { const v = e.target.value; poner((y) => { y.servicios[i]!.nombre = v; }); }} className={`${campo} font-medium`} /></Etiqueta>
          <Etiqueta t="Cupos">{numero(s.cupos ?? 1, 1, 200, 1, `Cupos de ${s.nombre}`, (n) => poner((y) => { y.servicios[i]!.cupos = n; }), `cupos-${i}`)}</Etiqueta>
          <Etiqueta t="Minutos">{numero(s.minutos, 15, 300, 5, `Minutos de ${s.nombre}`, (n) => poner((y) => { y.servicios[i]!.minutos = n; }))}</Etiqueta>
        </div>
        {horas.map((h) => (
          <div key={h} className="flex items-center gap-1" data-hora-clase={h}>
            <SelectorHora valor={h} etiqueta={`Hora de ${s.nombre}`} alCambiar={(v) => poner((y) => { y.servicios[i]!.horas = (y.servicios[i]!.horas ?? []).map(([d, x]) => [d, x === h ? v : x] as [number, string]); })} />
            <div className="grid flex-1 grid-cols-7 gap-0.5">
              {DIAS_SEMANA.map((nombre, d) => {
                const va = (s.horas ?? []).some(([x, y]) => x === d && y === h);
                return <button key={d} type="button" aria-pressed={va} aria-label={`${nombre} a las ${h}`} data-dia-clase={d} onClick={() => alternar(d, h)} className={`h-10 text-[12.5px] ${va ? "bg-tinta text-white" : `bg-white text-medio ${linea}`}`}>{nombre.slice(0, 2)}</button>;
              })}
            </div>
          </div>
        ))}
        {(s.sueltas ?? []).map(([f, h], k) => (
          <div key={`${f} ${h}`} className="flex flex-wrap items-center gap-1.5" data-clase-suelta={f}>
            <span className="text-[12px] text-suave">Solo el</span>
            <SelectorFecha valor={f} etiqueta={`Fecha de la clase suelta de ${s.nombre}`} alElegir={(clave) => poner((y) => { y.servicios[i]!.sueltas![k] = [clave, h]; })} />
            <SelectorHora valor={h} etiqueta={`Hora de la clase suelta de ${s.nombre}`} alCambiar={(v) => poner((y) => { y.servicios[i]!.sueltas![k] = [f, v]; })} />
            <button type="button" aria-label="Quitar esta clase suelta" onClick={() => poner((y) => { y.servicios[i]!.sueltas!.splice(k, 1); if (!y.servicios[i]!.sueltas!.length) delete y.servicios[i]!.sueltas; })} className={quitarBtn}>Quitar</button>
          </div>
        ))}
        <div className="flex flex-wrap gap-1.5">
          {horas.length < 4 && <button type="button" data-otra-hora onClick={() => poner((y) => { const hs = y.servicios[i]!.horas ?? []; const libre = ["18:00", "19:00", "09:00", "08:00", "17:00"].find((x) => !hs.some(([, z]) => z === x)) ?? "12:00"; y.servicios[i]!.horas = [...hs, [0, libre]]; })} className={chico}>+ Otra hora</button>}
          {(s.sueltas?.length ?? 0) < 6 && <button type="button" data-clase-de-un-dia onClick={() => poner((y) => { const d = new Date(); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7)); const clave = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; const ya = y.servicios[i]!.sueltas ?? []; y.servicios[i]!.sueltas = [...ya, [clave, ya.some(([f, h]) => f === clave && h === "10:00") ? "11:00" : "10:00"]]; })} className={chico}>+ Clase de un solo día</button>}
          {t.servicios.length > 1 && <button type="button" onClick={() => { poner((y) => { y.servicios.splice(i, 1); }); setActiva(Math.max(0, i - 1)); }} className={quitarBtn}>Quitar esta clase</button>}
        </div>
      </div>
      {piezas.adelante}
      {piezas.cerrado}
      {piezas.bloquear}
    </div>
  );
}

function PanelTurnos({ b, cambiar }: Prop) {
  const t = b.c.modulos?.turnos;
  if (!t) return null;
  const poner = (f: (x: NonNullable<Modulos["turnos"]>) => void) => cambiar((x) => { if (x.c.modulos?.turnos) { f(x.c.modulos.turnos); delete x.c.modulos.turnos.ejemplo; } });
  const tipo = t.tipo ?? "cita";
  const numero = (v: number, min: number, max: number, paso: number, etiqueta: string, alCambiar: (n: number) => void, dato?: string) =>
    <input type="number" min={min} max={max} step={paso} value={v} aria-label={etiqueta} data-campo-reserva={dato} onChange={(e) => alCambiar(Math.min(max, Math.max(min, Number(e.target.value) || min)))} className={campo} />;
  // Guardar y contar las reservas (sistema/255): nace encendido. Apagarlo deja la web solo con WhatsApp.
  const bloquear = (
    <Encendido on={t.bloquear !== false} alCambiar={(v) => poner((y) => { y.bloquear = v; })} dato={{ "data-bloquear-turnos": "" }}
      titulo={tipo === "estadia" ? "Guardar las reservas y contar las habitaciones" : tipo === "mesa" ? "Guardar las reservas y contar las mesas" : tipo === "clase" ? "Guardar las reservas y contar los cupos" : "Guardar los turnos pedidos"}>
      {t.bloquear !== false ? "Cada reserva queda en tu panel con su nombre, y lo que se llena deja de ofrecerse." : "Apagado: tu web solo arma el mensaje de WhatsApp y no lleva la cuenta."}
    </Encendido>
  );
  // Días que no atiende (sistema/247): feriados, vacaciones. Ese día su web no ofrece nada.
  const cerrado = (
    <div data-dias-cerrados className={`grid gap-2 bg-white p-3 ${linea}`}>
      <span className="text-[14px] font-medium">Días que no atiendes</span>
      <span className="text-[12px] leading-snug text-medio">Feriados o vacaciones: ese día tu web no ofrece nada.</span>
      <div className="flex flex-wrap items-center gap-1.5">
        {(t.cerrado ?? []).map((f) => <button key={f} type="button" data-dia-cerrado={f} aria-label={`Quitar ${fechaCorta(f)}`} onClick={() => poner((y) => { y.cerrado = (y.cerrado ?? []).filter((x) => x !== f); if (!y.cerrado.length) delete y.cerrado; })} className={`${chico} gap-2`}>{fechaCorta(f)} <span aria-hidden>×</span></button>)}
        {(t.cerrado?.length ?? 0) < 40 && <SelectorFecha etiqueta="Agregar un día que no atiendes" dato={{ "data-agregar-cerrado": "" }} alElegir={(clave) => poner((y) => { y.cerrado = [...new Set([...(y.cerrado ?? []), clave])]; })} />}
      </div>
    </div>
  );
  const adelante = <div className="grid gap-1.5"><span className="text-[12px] text-suave">Se puede pedir con</span><Opciones etiqueta="Con cuánta anticipación" dato="dias" valor={t.dias} opciones={[3, 7, 14, 21].map((m) => [m, `${m} días`] as [number, string])} alCambiar={(v) => poner((y) => { y.dias = v; })} /></div>;
  const cada = <div className="grid gap-1.5"><span className="text-[12px] text-suave">{tipo === "mesa" ? "Una reserva cada" : "Un turno cada"}</span><Opciones etiqueta="Cada cuánto" dato="cada" valor={t.cada} opciones={[15, 20, 30, 45, 60].map((m) => [m, `${m} min`] as [number, string])} alCambiar={(v) => poner((y) => { y.cada = v; })} /></div>;

  // Por noches (sistema/251): cada tipo de habitación, cuántas hay, para cuántos es y su precio por noche.
  if (tipo === "estadia") {
    return (
      <div className="grid gap-4" data-panel-reserva="estadia">
        <p className="text-[13px] text-medio">Tus habitaciones o cabañas, por tipo. Quien reserva elige cuál, su llegada, su salida y cuántos son.</p>
        {t.ejemplo && <p className="bg-[#fff4e5] p-3 text-[13px] text-[#8a4b00]">Estas habitaciones son de ejemplo: pon las tuyas.</p>}
        {t.servicios.map((s, i) => (
          <div key={i} data-habitacion-editor={i} className={`grid gap-2 bg-white p-3 ${linea}`}>
            <input value={s.nombre} maxLength={50} aria-label={`Nombre de la habitación ${i + 1}`} onChange={(e) => { const v = e.target.value; poner((y) => { y.servicios[i]!.nombre = v; }); }} className={campo} />
            <div className="grid grid-cols-3 gap-2">
              <Etiqueta t="Cuántas hay">{numero(s.cupos ?? 1, 1, 200, 1, `Cuántas hay de ${s.nombre}`, (n) => poner((y) => { y.servicios[i]!.cupos = n; }), `cuantas-${i}`)}</Etiqueta>
              <Etiqueta t="Para cuántos">{numero(s.capacidad ?? 2, 1, 30, 1, `Para cuántos es ${s.nombre}`, (n) => poner((y) => { y.servicios[i]!.capacidad = n; }), `capacidad-${i}`)}</Etiqueta>
              <Etiqueta t="USD por noche"><input type="number" min={0} max={100000} step={1} value={s.precio ?? ""} placeholder="—" aria-label={`Precio por noche de ${s.nombre}`} data-campo-reserva={`precio-${i}`} onChange={(e) => { const n = Math.max(0, Number(e.target.value) || 0); poner((y) => { if (n) y.servicios[i]!.precio = n; else delete y.servicios[i]!.precio; }); }} className={campo} /></Etiqueta>
            </div>
            {t.servicios.length > 1 && <button type="button" onClick={() => poner((y) => { y.servicios.splice(i, 1); })} className={quitarBtn}>Quitar</button>}
          </div>
        ))}
        {t.servicios.length < 12 && <button type="button" data-otra-habitacion onClick={() => poner((y) => { y.servicios.push({ nombre: "Otra habitación", minutos: 1440, cupos: 1, capacidad: 2 }); })} className={`${chico} justify-self-start`}>+ Agregar otro tipo</button>}
<div className="grid gap-1.5"><span className="text-[12px] text-suave">Se puede reservar con hasta</span><Opciones etiqueta="Con cuánta anticipación se puede reservar" dato="anticipacion" valor={t.dias} opciones={[[30, "1 mes"], [60, "2 meses"], [90, "3 meses"], [180, "6 meses"], [365, "1 año"]]} alCambiar={(v) => poner((y) => { y.dias = v; })} /></div>
        {cerrado}
        {bloquear}
      </div>
    );
  }

  // Mesa (sistema/246): cuántas mesas hay, hasta cuántos por reserva y cuánto dura una mesa.
  if (tipo === "mesa") {
    const s = t.servicios[0]!;
    return (
      <div className="grid gap-4" data-panel-reserva="mesa">
        <p className="text-[13px] text-medio">Las horas salen de tu horario (en «Ubicación y horario»). Quien reserva elige cuántos son, el día y la hora.</p>
        <div className="grid grid-cols-2 gap-3">
          {!t.mesas?.length && <Etiqueta t="Mesas a la misma hora">{numero(s.cupos ?? 1, 1, 200, 1, "Mesas a la misma hora", (n) => poner((y) => { y.servicios[0]!.cupos = n; }), "mesas")}</Etiqueta>}
          <Etiqueta t={t.mesas?.length ? "Hasta cuántos (tu mesa más grande)" : "Hasta cuántos por reserva"}>{numero(t.personas ?? 8, 1, 40, 1, "Hasta cuántas personas por reserva", (n) => poner((y) => { y.personas = n; }), "personas")}</Etiqueta>
          <Etiqueta t="Una mesa dura (min)">{numero(s.minutos, 30, 300, 15, "Cuánto dura una mesa, en minutos", (n) => poner((y) => { y.servicios[0]!.minutos = n; }))}</Etiqueta>
          {cada}
          {adelante}
        </div>
        <div className={`grid gap-2 bg-white p-3 ${linea}`} data-mesas-por-tamano>
          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" data-mesas-distintas checked={!!t.mesas?.length} className="mt-1 h-4 w-4" onChange={(e) => { const v = e.target.checked; poner((y) => { if (v) { const n = Math.max(1, y.servicios[0]!.cupos ?? 1); y.mesas = Array.from({ length: n }, (_, i) => (i < Math.ceil(n / 2) ? 2 : 4)); y.personas = Math.max(...y.mesas); } else delete y.mesas; }); }} />
            <span><span className="block text-[14px] font-medium">Mis mesas son de distinto tamaño</span><span className="block text-[12px] leading-snug text-medio">A cada reserva le toca la mesa más chica en la que entra: dos personas no ocupan la mesa de ocho.</span></span>
          </label>
          {!!t.mesas?.length && (
            <div className="grid grid-cols-4 gap-2">
              {[2, 4, 6, 8].map((tam) => {
                const cuantas = t.mesas!.filter((m) => m === tam).length;
                return <Etiqueta key={tam} t={`Para ${tam}`}><input type="number" min={0} max={40} value={cuantas} aria-label={`Cuántas mesas para ${tam}`} data-mesas-de={tam} onChange={(e) => { const n = Math.min(40, Math.max(0, Math.round(Number(e.target.value) || 0))); poner((y) => { const otras = (y.mesas ?? []).filter((m) => m !== tam); const nuevas = [...otras, ...Array.from({ length: n }, () => tam)].sort((a, b) => a - b); if (!nuevas.length) return; y.mesas = nuevas; y.servicios[0]!.cupos = nuevas.length; y.personas = Math.max(...nuevas); }); }} className={campo} /></Etiqueta>;
              })}
            </div>
          )}
        </div>
        {cerrado}
        {bloquear}
      </div>
    );
  }

  // Clase (sistema/246; rehecho en sistema/255): la semana entera en una cuadrícula, y una clase a la vez con sus datos en
  // una fila. Tocar un cuadro de la semana pone o quita ahí la clase elegida.
  if (tipo === "clase") return <PanelClases t={t} poner={poner} piezas={{ adelante, cerrado, bloquear }} />;

  return (
    <div className="grid gap-4">
      <p className="text-[13px] text-medio">Las horas salen de su horario (en «Ubicación y horario»). Hoy no se ofrecen horas que ya pasaron.</p>
      {bloquear}
      {t.servicios.map((s, i) => (
        <div key={i} className={`grid grid-cols-[1fr_88px] gap-2 bg-white p-3 ${linea}`}>
          <Limite v={s.nombre} max={40}><input value={s.nombre} maxLength={40} aria-label={`Servicio del turno ${i + 1}`} onChange={(e) => { const v = e.target.value; poner((y) => { y.servicios[i]!.nombre = v; }); }} className={campo} /></Limite>
          <label className="flex items-center gap-1"><input type="number" min={5} max={480} step={5} value={s.minutos} aria-label={`Minutos ${i + 1}`} onChange={(e) => { const v = Number(e.target.value) || 30; poner((y) => { y.servicios[i]!.minutos = v; }); }} className={campo} /><span className="text-[12px] text-suave">min</span></label>
          {t.servicios.length > 1 && <button type="button" onClick={() => poner((y) => { y.servicios.splice(i, 1); })} className={quitarBtn}>Quitar</button>}
        </div>
      ))}
      {t.servicios.length < 12 && <button type="button" onClick={() => poner((y) => { y.servicios.push({ nombre: "Nuevo servicio", minutos: 30 }); })} className={chico}>+ Agregar servicio</button>}
      <div className="grid grid-cols-2 gap-3">{cada}{adelante}</div>
      <div data-equipo className={`grid gap-2 bg-white p-3 ${linea}`}>
        <span className="text-[14px] font-medium">Quiénes atienden</span>
        <span className="text-[12px] leading-snug text-medio">Si son varios, pon sus nombres: en tu web se elige con quién, y cada uno tiene su propia agenda. Con uno solo, déjalo vacío.</span>
        {(t.equipo ?? []).map((p, i) => (
          <div key={i} className="flex items-center gap-2">
            <input value={p} maxLength={30} aria-label={`Persona ${i + 1}`} data-persona={i} onChange={(e) => { const v = e.target.value; poner((y) => { y.equipo![i] = v; }); }} className={campo} />
            <button type="button" aria-label={`Quitar a ${p || "esta persona"}`} onClick={() => poner((y) => { y.equipo!.splice(i, 1); if (!y.equipo!.length) delete y.equipo; })} className={quitarBtn}>Quitar</button>
          </div>
        ))}
        {(t.equipo?.length ?? 0) < 12 && <button type="button" data-otra-persona onClick={() => poner((y) => { y.equipo = [...(y.equipo ?? []), ""]; })} className={`${chico} justify-self-start`}>+ Agregar persona</button>}
        {(t.equipo?.filter((p) => p.trim()).length ?? 0) > 1 && !t.bloquear && <span className="text-[12px] leading-snug text-[#a33a0b]">Enciende «contar» arriba para que la agenda de cada uno se llene sola.</span>}
      </div>
      {cerrado}
    </div>
  );
}

/** Una parte propia (sistema/250): la escribe el negocio. Título, texto, y si quiere una foto, un botón y hasta cuándo sale. */
function PanelNota({ sid, id, t, b, cambiar, alQuitar, tu }: Prop & { sid: string; id: string; t?: string; alQuitar: () => void; tu: boolean }) {
  const i = (b.c.notas ?? []).findIndex((n) => seccionDeNota(n) === sid);
  const n = b.c.notas?.[i];
  const [subiendo, setSubiendo] = useState(false);
  const [fallo, setFallo] = useState("");
  if (!n) return null;
  const poner = (f: (x: Nota) => void) => cambiar((x) => { const y = x.c.notas?.[i]; if (y) f(y); });
  async function foto(f?: File) {
    if (!f) return;
    setSubiendo(true); setFallo("");
    try { const url = await subirFoto(id, t, f); poner((x) => { x.foto = url; }); }
    catch (e) { setFallo((e as Error).message); }
    finally { setSubiendo(false); }
  }
  const tipoBoton = n.boton ? n.boton.tipo : "";
  return (
    <div className="grid gap-3" data-panel-nota={n.id}>
      <Etiqueta t="Título"><input value={n.titulo} maxLength={70} data-nota-titulo onChange={(e) => { const v = e.target.value; poner((x) => { x.titulo = v; }); }} className={campo} /></Etiqueta>
      <Etiqueta t="Texto"><textarea value={n.texto} maxLength={900} rows={5} data-nota-texto onChange={(e) => { const v = e.target.value; poner((x) => { x.texto = v; }); }} className={`${campo} min-h-[120px] py-2 leading-relaxed`} placeholder="Cuenta lo que quieras: una promoción, una novedad, cómo trabajas." /></Etiqueta>
      <div className={`grid gap-2 bg-white p-3 ${linea}`}>
        <span className="text-[14px] font-medium">Foto (opcional)</span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {n.foto && <img src={n.foto} alt="" className="aspect-[4/3] w-full max-w-[220px] object-cover" />}
        <div className="flex flex-wrap gap-2">
          <label className={`${chico} cursor-pointer`}>{subiendo ? "Subiendo…" : n.foto ? "Cambiar la foto" : "Subir una foto"}<input type="file" accept="image/*" data-nota-foto className="sr-only" disabled={subiendo} onChange={(e) => { void foto(e.target.files?.[0]); e.target.value = ""; }} /></label>
          {n.foto && <button type="button" onClick={() => poner((x) => { delete x.foto; })} className={quitarBtn}>Quitar la foto</button>}
        </div>
        {fallo && <span role="alert" className="text-[12.5px] text-[#a33a0b]">{fallo}</span>}
      </div>
      <div className={`grid gap-2 bg-white p-3 ${linea}`}>
        <span className="text-[14px] font-medium">Botón (opcional)</span>
        <div className="flex flex-wrap gap-1.5" data-nota-boton>
          {([["", "Sin botón"], ["whatsapp", `A ${tu ? "tu" : "su"} WhatsApp`], ["enlace", "A una dirección"]] as const).map(([v, nombre]) => (
            <button key={v} type="button" aria-pressed={tipoBoton === v} data-tipo-boton={v} onClick={() => poner((x) => { if (!v) delete x.boton; else x.boton = { texto: x.boton?.texto || (v === "whatsapp" ? "Escríbenos" : "Ver más"), tipo: v, ...(x.boton?.tipo === v && x.boton.valor ? { valor: x.boton.valor } : {}) }; })} className={tipoBoton === v ? "inline-flex min-h-9 items-center rounded-lg bg-tinta px-3 text-[13px] font-medium text-white" : chico}>{nombre}</button>
          ))}
        </div>
        {n.boton && <Etiqueta t="Qué dice el botón"><input value={n.boton.texto} maxLength={32} onChange={(e) => { const v = e.target.value; poner((x) => { x.boton!.texto = v; }); }} className={campo} /></Etiqueta>}
        {n.boton?.tipo === "whatsapp" && <Etiqueta t="Mensaje que llega ya escrito (opcional)"><input value={n.boton.valor ?? ""} maxLength={300} onChange={(e) => { const v = e.target.value; poner((x) => { if (v) x.boton!.valor = v; else delete x.boton!.valor; }); }} className={campo} placeholder={`Hola, vi «${n.titulo}» en su web y quiero saber más.`} /></Etiqueta>}
        {n.boton?.tipo === "enlace" && <Etiqueta t="Dirección (empieza con https://)"><input value={n.boton.valor ?? ""} maxLength={300} inputMode="url" data-nota-enlace onChange={(e) => { const v = e.target.value; poner((x) => { x.boton!.valor = v; }); }} className={campo} placeholder="https://" /></Etiqueta>}
      </div>
      <div className={`grid gap-2 bg-white p-3 ${linea}`}>
        <span className="text-[14px] font-medium">Mostrar hasta (opcional)</span>
        <span className="text-[12px] leading-snug text-medio">Para una promoción con fecha: pasado ese día deja de salir sola.</span>
        <div className="flex flex-wrap items-center gap-2">
          <input type="date" aria-label="Mostrar hasta" data-nota-hasta value={n.hasta ? n.hasta.split("-").map((x, k) => (k ? x.padStart(2, "0") : x)).join("-") : ""} onChange={(e) => { const v = e.target.value; poner((x) => { if (/^\d{4}-\d\d-\d\d$/.test(v)) x.hasta = v.split("-").map(Number).join("-"); else delete x.hasta; }); }} className={`${campo} w-[170px]`} />
          {n.hasta && <button type="button" onClick={() => poner((x) => { delete x.hasta; })} className={chico}>Sin fecha</button>}
        </div>
      </div>
      <button type="button" data-quitar-nota onClick={() => { cambiar((x) => { x.c.notas = (x.c.notas ?? []).filter((y) => y.id !== n.id); if (!x.c.notas.length) delete x.c.notas; if (x.c.secciones) { const f = (l?: string[]) => (l ?? []).filter((s) => s !== sid); const s2 = { orden: f(x.c.secciones.orden), ocultas: f(x.c.secciones.ocultas) }; x.c.secciones = s2.orden.length || s2.ocultas.length ? s2 : undefined; } }); alQuitar(); }} className={quitarBtn}>Quitar esta parte</button>
    </div>
  );
}

function PanelCatalogo({ b, cambiar }: Prop) {
  const k = b.c.modulos?.catalogo;
  if (!k) return null;
  // Al tocar un precio, deja de decir «precios de ejemplo».
  const poner = (f: (x: NonNullable<Modulos["catalogo"]>) => void) => cambiar((x) => { if (x.c.modulos?.catalogo) { f(x.c.modulos.catalogo); delete x.c.modulos.catalogo.ejemplo; } });
  return (
    <div className="grid gap-3">
      <Etiqueta t="Título"><Limite v={k.titulo} max={40}><input value={k.titulo} maxLength={40} onChange={(e) => { const v = e.target.value; poner((y) => { y.titulo = v; }); }} className={campo} aria-label="Título del catálogo" /></Limite></Etiqueta>
      <p className="text-[13px] text-medio">Precio en dólares. Con 0 dice «Consultar». El grupo los junta en la lista («Bebidas», «Postres»).</p>
      {k.items.map((s, i) => (
        <div key={i} data-producto-editor className={`grid grid-cols-[1fr_96px] gap-2 bg-white p-3 ${linea}`}>
          <Limite v={s.nombre} max={45}><input value={s.nombre} maxLength={45} aria-label={`Producto ${i + 1}`} onChange={(e) => { const v = e.target.value; poner((y) => { y.items[i]!.nombre = v; }); }} className={campo} /></Limite>
          <input type="number" min={0} step={0.05} value={s.precio} aria-label={`Precio del producto ${i + 1}`} onChange={(e) => { const v = Math.max(0, Number(e.target.value) || 0); poner((y) => { y.items[i]!.precio = v; }); }} className={campo} />
          <Limite v={s.detalle ?? ""} max={100}><input value={s.detalle ?? ""} maxLength={100} placeholder="Detalle (opcional)" aria-label={`Detalle del producto ${i + 1}`} onChange={(e) => { const v = e.target.value; poner((y) => { y.items[i]!.detalle = v; }); }} className={campo} /></Limite>
          <Limite v={s.grupo ?? ""} max={30}><input value={s.grupo ?? ""} maxLength={30} placeholder="Grupo" aria-label={`Grupo del producto ${i + 1}`} onChange={(e) => { const v = e.target.value; poner((y) => { y.items[i]!.grupo = v; }); }} className={campo} /></Limite>
          {k.items.length > 1 && <button type="button" onClick={() => poner((y) => { y.items.splice(i, 1); })} className={quitarBtn}>Quitar</button>}
        </div>
      ))}
      {k.items.length < 60 && <button type="button" data-agregar-producto onClick={() => poner((y) => { y.items.push({ nombre: "Nuevo producto", precio: 0 }); })} className={chico}>+ Agregar producto</button>}
    </div>
  );
}

function PanelCotizador({ b, cambiar }: Prop) {
  const k = b.c.modulos?.cotizador;
  if (!k) return null;
  const poner = (f: (x: NonNullable<Modulos["cotizador"]>) => void) => cambiar((x) => { if (x.c.modulos?.cotizador) { f(x.c.modulos.cotizador); delete x.c.modulos.cotizador.ejemplo; } });
  return (
    <div className="grid gap-3">
      <Etiqueta t="Título"><Limite v={k.titulo} max={40}><input value={k.titulo} maxLength={40} onChange={(e) => { const v = e.target.value; poner((y) => { y.titulo = v; }); }} className={campo} aria-label="Título del cotizador" /></Limite></Etiqueta>
      <div className="grid grid-cols-2 gap-3">
        <Etiqueta t="Precio base (USD)"><input type="number" min={0} value={k.base} onChange={(e) => { const v = Math.max(0, Number(e.target.value) || 0); poner((y) => { y.base = v; }); }} className={campo} aria-label="Precio base" /></Etiqueta>
        <Etiqueta t="Puede variar (±%)"><input type="number" min={0} max={60} value={k.margen} onChange={(e) => { const v = Math.min(60, Math.max(0, Number(e.target.value) || 0)); poner((y) => { y.margen = v; }); }} className={campo} aria-label="Margen" /></Etiqueta>
      </div>
      <p className="text-[13px] text-medio">El cliente ve un rango: la base más lo que elige, más y menos el margen.</p>
      {k.preguntas.map((p, i) => (
        <div key={i} className={`grid gap-2 bg-white p-3 ${linea}`}>
          <Limite v={p.texto} max={80}><input value={p.texto} maxLength={80} aria-label={`Pregunta del cotizador ${i + 1}`} onChange={(e) => { const v = e.target.value; poner((y) => { y.preguntas[i]!.texto = v; }); }} className={campo} /></Limite>
          {p.opciones.map((o, j) => (
            <div key={j} className="grid grid-cols-[1fr_96px_auto] gap-2">
              <Limite v={o.nombre} max={45}><input value={o.nombre} maxLength={45} aria-label={`Opción ${j + 1} de la pregunta ${i + 1}`} onChange={(e) => { const v = e.target.value; poner((y) => { y.preguntas[i]!.opciones[j]!.nombre = v; }); }} className={campo} /></Limite>
              <input type="number" min={0} value={o.precio} aria-label={`Precio de la opción ${j + 1} de la pregunta ${i + 1}`} onChange={(e) => { const v = Math.max(0, Number(e.target.value) || 0); poner((y) => { y.preguntas[i]!.opciones[j]!.precio = v; }); }} className={campo} />
              <button type="button" aria-label="Quitar opción" disabled={p.opciones.length < 2} onClick={() => poner((y) => { y.preguntas[i]!.opciones.splice(j, 1); })} className="w-8 text-suave disabled:opacity-30">×</button>
            </div>
          ))}
          {p.opciones.length < 8 && <button type="button" onClick={() => poner((y) => { y.preguntas[i]!.opciones.push({ nombre: "Otra opción", precio: 0 }); })} className={`${chico} justify-self-start`}>+ Opción</button>}
          {k.preguntas.length > 1 && <button type="button" onClick={() => poner((y) => { y.preguntas.splice(i, 1); })} className={quitarBtn}>Quitar pregunta</button>}
        </div>
      ))}
      {k.preguntas.length < 6 && <button type="button" onClick={() => poner((y) => { y.preguntas.push({ texto: "¿Otra pregunta?", opciones: [{ nombre: "Sí", precio: 0 }, { nombre: "No", precio: 0 }] }); })} className={chico}>+ Agregar pregunta</button>}
    </div>
  );
}

function AvisoWeb({ b, cambiar }: Prop) {
  return (
    <Etiqueta t="Una línea arriba de tu web: «Cerrado por feriado», «Promo de la semana». Vacío para quitarlo.">
      <Limite v={b.aviso} max={70}><input value={b.aviso} maxLength={70} placeholder="Cerrado por feriado" aria-label="Aviso" onChange={(e) => { const v = e.target.value; cambiar((x) => { x.aviso = v; }); }} className={campo} /></Limite>
    </Etiqueta>
  );
}

function Portada({ b, cambiar }: Prop) {
  return (
    <div className="grid gap-4">
      <Etiqueta t="Nombre · como está en tu letrero"><Limite v={b.c.nombre} max={45}><input value={b.c.nombre} maxLength={45} onChange={(e) => { const v = e.target.value; cambiar((x) => { x.c.nombre = v; }); }} className={campo} aria-label="Nombre" /></Limite></Etiqueta>
      <Etiqueta t="Titular · lo primero que se lee, en grande"><Limite v={b.c.titular ?? ""} max={70}><input value={b.c.titular ?? ""} maxLength={70} placeholder={titularDe(b.c)} onChange={(e) => { const v = e.target.value; cambiar((x) => { x.c.titular = v || undefined; }); }} className={campo} aria-label="Titular" /></Limite></Etiqueta>
      <Etiqueta t="Frase principal · una o dos frases cortas"><Limite v={b.c.bajada} max={120}><textarea value={b.c.bajada} maxLength={120} rows={3} onChange={(e) => { const v = e.target.value; cambiar((x) => { x.c.bajada = v; }); }} className={`${campo} py-2`} aria-label="Frase principal" /></Limite></Etiqueta>
    </div>
  );
}

function Servicios({ b, cambiar }: Prop) {
  // Lo que sale de los servicios (clases, turnos, catálogo) los sigue al cambiarlos (sistema/255).
  const poner = (f: (x: Borrador) => void) => cambiar((x) => { const antes = [...x.c.servicios]; f(x); x.c.modulos = seguirServicios(x.c.modulos, antes, x.c.servicios, x.c.detalles); });
  const mover = (i: number, d: -1 | 1) => poner((x) => { for (const l of [x.c.servicios, x.c.detalles]) { while (l.length < x.c.servicios.length) l.push(""); [l[i], l[i + d]] = [l[i + d]!, l[i]!]; } });
  const n = b.c.servicios.length;
  return (
    <div className="grid gap-2">
      {b.c.servicios.map((s, i) => (
        <div key={i} data-servicio-editor={i} className={`flex items-stretch gap-1 bg-white ${linea}`}>
          <span className="flex w-9 shrink-0 flex-col">
            <button type="button" data-subir-servicio={i} aria-label={`Subir ${s}`} disabled={i === 0} onClick={() => mover(i, -1)} className="grid flex-1 place-items-center text-[13px] text-suave hover:bg-[#f6f3ee] hover:text-tinta disabled:opacity-20">▲</button>
            <button type="button" data-bajar-servicio={i} aria-label={`Bajar ${s}`} disabled={i === n - 1} onClick={() => mover(i, 1)} className="grid flex-1 place-items-center text-[13px] text-suave hover:bg-[#f6f3ee] hover:text-tinta disabled:opacity-20">▼</button>
          </span>
          <div className="grid min-w-0 flex-1 gap-1.5 py-2.5 pr-2.5">
            <Limite v={s} max={40}><input value={s} maxLength={40} aria-label={`Servicio ${i + 1}`} onChange={(e) => { const v = e.target.value; poner((x) => { x.c.servicios[i] = v; }); }} className={`${campo} font-medium`} /></Limite>
            <Limite v={b.c.detalles[i] ?? ""} max={80}><input value={b.c.detalles[i] ?? ""} maxLength={80} placeholder="Qué incluye o desde cuánto" aria-label={`Detalle del servicio ${i + 1}`} onChange={(e) => { const v = e.target.value; poner((x) => { x.c.detalles[i] = v; }); }} className={campo} /></Limite>
          </div>
          {n > 1 && <button type="button" aria-label={`Quitar ${s}`} title="Quitar" onClick={() => poner((x) => { x.c.servicios.splice(i, 1); x.c.detalles.splice(i, 1); })} className="grid w-10 shrink-0 place-items-center text-[18px] text-[#a33a0b] hover:bg-[#fbeee8]">×</button>}
        </div>
      ))}
      {n < 8 && <button type="button" data-agregar-servicio onClick={() => poner((x) => { x.c.servicios.push("Nuevo servicio"); x.c.detalles.push(""); })} className={`${chico} justify-self-start`}>+ Agregar servicio</button>}
    </div>
  );
}

function Ubicacion({ b, cambiar }: Prop) {
  return (
    <div className="grid gap-4">
      <Etiqueta t="Dirección"><Limite v={b.c.direccion} max={100}><input value={b.c.direccion} maxLength={100} onChange={(e) => { const v = e.target.value; cambiar((x) => { x.c.direccion = v; }); }} className={campo} /></Limite></Etiqueta>
      <Etiqueta t="WhatsApp"><input value={b.c.telefono ?? ""} maxLength={20} inputMode="tel" onChange={(e) => { const v = e.target.value; cambiar((x) => { x.c.telefono = v; }); }} className={campo} /></Etiqueta>
      <div className="grid gap-2">
        <span className="text-[12px] text-suave">Horario</span>
        {b.c.horario.map(([d, h], i) => (
          <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2">
            <Limite v={d} max={30}><input value={d} maxLength={30} aria-label={`Días ${i + 1}`} onChange={(e) => { const v = e.target.value; cambiar((x) => { x.c.horario[i]![0] = v; }); }} className={campo} /></Limite>
            <Limite v={h} max={30}><input value={h} maxLength={30} aria-label={`Horas ${i + 1}`} onChange={(e) => { const v = e.target.value; cambiar((x) => { x.c.horario[i]![1] = v; }); }} className={campo} /></Limite>
            <button type="button" aria-label="Quitar fila" onClick={() => cambiar((x) => { x.c.horario.splice(i, 1); })} className="w-8 text-suave">×</button>
          </div>
        ))}
        {b.c.horario.length < 7 && <button type="button" onClick={() => cambiar((x) => { x.c.horario.push(["Sábado", "9:00 – 13:00"]); })} className={`${chico} justify-self-start`}>+ Agregar fila</button>}
      </div>
    </div>
  );
}

function Preguntas({ b, cambiar }: Prop) {
  const lista = b.c.preguntas ?? [];
  return (
    <div className="grid gap-3">
      {!lista.length && <p className="text-[13px] text-medio">Ahora salen preguntas de ejemplo de su rubro. Agrega las suyas para reemplazarlas.</p>}
      {lista.map(([p, r], i) => (
        <div key={i} className={`grid gap-2 bg-white p-3 ${linea}`}>
          <span className="text-[12px] text-suave">Pregunta {i + 1}</span>
          <Limite v={p} max={100}><input value={p} maxLength={100} aria-label={`Pregunta ${i + 1}`} onChange={(e) => { const v = e.target.value; cambiar((x) => { x.c.preguntas![i]![0] = v; }); }} className={campo} /></Limite>
          <Limite v={r} max={280}><textarea value={r} maxLength={280} rows={3} aria-label={`Respuesta ${i + 1}`} onChange={(e) => { const v = e.target.value; cambiar((x) => { x.c.preguntas![i]![1] = v; }); }} className={`${campo} py-2`} /></Limite>
          <button type="button" onClick={() => cambiar((x) => { x.c.preguntas!.splice(i, 1); })} className={quitarBtn}>Quitar esta pregunta</button>
        </div>
      ))}
      {lista.length < 8 && <button type="button" onClick={() => cambiar((x) => { (x.c.preguntas ??= []).push(["¿Nueva pregunta?", "La respuesta."]); })} className={chico}>+ Agregar pregunta</button>}
    </div>
  );
}

function Fotos({ id, t, b, cambiar }: Prop & { id: string; t?: string }) {
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState("");
  const entrada = useRef<HTMLInputElement>(null);
  async function subir(l: FileList | null) {
    const f = l?.[0];
    if (!f) return;
    setSubiendo(true); setError("");
    try {
      const r = await fetch(`/portal/${encodeURIComponent(id)}/mi-web/cambiar?foto=1${t ? `&t=${encodeURIComponent(t)}` : ""}`, { method: "POST", headers: { "content-type": f.type }, body: f });
      const j = (await r.json().catch(() => ({}))) as { nombre?: string; error?: string };
      if (!r.ok || !j.nombre) throw new Error(j.error ?? "No se pudo subir la foto.");
      const nombre = j.nombre;
      // Con 12 fotos, la suya entra en lugar de la última de ejemplo (sistema/215).
      cambiar((x) => { x.fotos.unshift(`/w/${id}/img/${nombre}`); if (x.fotos.length > 12) { const i = x.fotos.findLastIndex(deEjemplo); x.fotos.splice(i >= 0 ? i : 12, 1); } });
    } catch (e) { setError((e as Error).message); }
    finally { setSubiendo(false); if (entrada.current) entrada.current.value = ""; }
  }
  return (
    <div className="grid gap-3">
      <p className="text-[13px] text-medio">La primera es la de la portada. Usa fotos de tu negocio: el lugar, tu equipo, tu trabajo.</p>
      <div className="grid grid-cols-3 gap-2">
        {b.fotos.map((f, i) => (
          <div key={f + i} className={`relative aspect-square overflow-hidden bg-hueso ${linea}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f} alt="" className="h-full w-full object-cover" />
            <span className="absolute left-1 top-1 rounded bg-white/90 px-1.5 py-0.5 text-[11px] font-medium" data-foto-lugar>{i === 0 ? "Portada" : `${i + 1}`}</span>
            {!/\/img\/mw-|\/fotos\//.test(f) && <span className="absolute right-1 top-1 rounded bg-[#fdf0dc] px-1.5 py-0.5 text-[10px] text-[#8a4a06]">Ejemplo</span>}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/55 text-[14px] text-white">
              <button type="button" aria-label="Antes" disabled={i === 0} onClick={() => cambiar((x) => { [x.fotos[i - 1], x.fotos[i]] = [x.fotos[i]!, x.fotos[i - 1]!]; })} className="h-10 w-10 disabled:opacity-30">←</button>
              {i > 0 && <button type="button" data-foto-portada aria-label="Poner de portada" title="Poner de portada" onClick={() => cambiar((x) => { x.fotos.unshift(x.fotos.splice(i, 1)[0]!); })} className="h-10 flex-1 text-[11px]">Portada</button>}
              <button type="button" aria-label="Quitar foto" onClick={() => cambiar((x) => { x.fotos.splice(i, 1); })} className="h-10 w-10">×</button>
              <button type="button" aria-label="Después" disabled={i === b.fotos.length - 1} onClick={() => cambiar((x) => { [x.fotos[i + 1], x.fotos[i]] = [x.fotos[i]!, x.fotos[i + 1]!]; })} className="h-10 w-10 disabled:opacity-30">→</button>
            </div>
          </div>
        ))}
      </div>
      <input ref={entrada} type="file" accept="image/*" hidden onChange={(e) => void subir(e.target.files)} />
      <button type="button" disabled={subiendo || (b.fotos.length >= 12 && !b.fotos.some(deEjemplo))} onClick={() => entrada.current?.click()} className={chico}>{subiendo ? "Subiendo…" : "+ Subir una foto"}</button>
      {b.fotos.length >= 12 && !b.fotos.some(deEjemplo) && <p className="text-[13px] text-medio">Ya tienes 12 fotos: quita una para subir otra.</p>}
      {error && <p className="text-[13px] text-[#a33a0b]">{error}</p>}
    </div>
  );
}

/** Si la foto es de ejemplo (no la subió el negocio). */
const deEjemplo = (f: string) => !/\/img\/mw-|\/fotos\//.test(f);

/** Lo que tiene cada parte, para la lista (sistema/190): una línea, unas fotos y si algo sigue de ejemplo. */
function resumen(tipo: NonNullable<(typeof EDITABLE)[string]>, b: Borrador, sid = ""): { texto?: string; falta?: string; fotos?: string[] } {
  const c = b.c, n = (x: number, uno: string, varios: string) => `${x} ${x === 1 ? uno : varios}`;
  switch (tipo) {
    case "portada": return { texto: c.bajada || c.nombre, fotos: b.fotos.slice(0, 1) };
    case "servicios": return { texto: c.servicios.slice(0, 3).join(" · "), falta: c.propia ? undefined : "De ejemplo" };
    case "ubicacion": {
      const hoy = hoySegun(c.horario);
      return { texto: [c.direccion, hoy && `Hoy ${hoy}`].filter(Boolean).join(" · "), falta: !c.telefono ? "Falta WhatsApp" : !c.horarioReal ? "Horario de ejemplo" : undefined };
    }
    case "preguntas": return c.preguntas?.length ? { texto: n(c.preguntas.length, "pregunta", "preguntas") } : { texto: "Salen las de tu rubro", falta: "De ejemplo" };
    case "galeria": return { texto: n(b.fotos.length, "foto", "fotos"), fotos: b.fotos, falta: b.fotos.length && b.fotos.every(deEjemplo) ? "De ejemplo" : undefined };
    case "nota": { const nt = c.notas?.find((x) => seccionDeNota(x) === sid); return nt ? { texto: nt.texto.slice(0, 60) || (nt.foto ? "Con foto" : undefined), falta: !nt.texto && !nt.foto ? "Está vacía" : undefined } : {}; }
    case "turnos": {
      const t = c.modulos?.turnos;
      if (!t) return {};
      if (t.tipo === "estadia") return { texto: `${n(t.servicios.length, "tipo de habitación", "tipos de habitación")} · ${n(t.servicios.reduce((s, x) => s + (x.cupos ?? 1), 0), "en total", "en total")}`, falta: t.ejemplo ? "Habitaciones de ejemplo" : undefined };
      if (t.tipo === "mesa") return { texto: `${n(t.mesas?.length ?? t.servicios[0]?.cupos ?? 1, "mesa", "mesas")} · hasta ${t.personas ?? 8} personas` };
      if (t.tipo === "clase") return { texto: `${n(t.servicios.length, "clase", "clases")} · ${n(t.servicios.reduce((s, x) => s + (x.horas?.length ?? 0), 0), "horario", "horarios")} a la semana`, falta: t.ejemplo ? "Horarios de ejemplo" : undefined };
      return { texto: `${n(t.servicios.length, "servicio", "servicios")} · un turno cada ${t.cada} min` };
    }
    case "catalogo": { const k = c.modulos?.catalogo; return { texto: k ? n(k.items.length, "producto", "productos") : undefined, falta: k?.ejemplo ? "Precios de ejemplo" : undefined }; }
    case "cotizador": { const k = c.modulos?.cotizador; return { texto: k ? n(k.preguntas.length, "pregunta", "preguntas") : undefined, falta: k?.ejemplo ? "Precios de ejemplo" : undefined }; }
    case "bloque": {
      const bl = bloqueEditable(c, sid);
      return { texto: bl.filas.length ? bl.filas.slice(0, 3).map((f) => f[0]).filter(Boolean).join(" · ") : bl.titulo, falta: sigueDeEjemplo(c, sid) ? "De ejemplo" : undefined };
    }
    case "antesdespues": return c.antesDespues?.length ? { texto: n(c.antesDespues.length, "caso", "casos"), fotos: c.antesDespues.map((x) => x[1]) } : { texto: "Sube tus casos reales", falta: "Ilustración" };
  }
}

/** Sube una foto de su negocio y devuelve su dirección (/w/<id>/img/mw-…). */
async function subirFoto(id: string, t: string | undefined, f: File) {
  const r = await fetch(`/portal/${encodeURIComponent(id)}/mi-web/cambiar?foto=1${t ? `&t=${encodeURIComponent(t)}` : ""}`, { method: "POST", headers: { "content-type": f.type }, body: f });
  const j = (await r.json().catch(() => ({}))) as { nombre?: string; error?: string };
  if (!r.ok || !j.nombre) throw new Error(j.error ?? "No se pudo subir la foto.");
  return `/w/${id}/img/${j.nombre}`;
}

/** Sus casos de antes y después (sistema/190): cada caso, su foto de antes y su foto de después. */
function PanelCasos({ id, t, b, cambiar }: Prop & { id: string; t?: string }) {
  const casos = b.c.antesDespues ?? [];
  // Un caso a medias (falta una foto) vive aquí hasta completarse: al servidor solo van pares completos.
  const [medio, setMedio] = useState<[string, string]>(["", ""]);
  const [subiendo, setSubiendo] = useState<"" | "antes" | "despues">("");
  const [error, setError] = useState("");
  async function subir(cual: 0 | 1, l: FileList | null) {
    const f = l?.[0]; if (!f) return;
    setSubiendo(cual ? "despues" : "antes"); setError("");
    try {
      const url = await subirFoto(id, t, f);
      const nuevo: [string, string] = cual ? [medio[0], url] : [url, medio[1]];
      if (nuevo[0] && nuevo[1]) { cambiar((x) => { (x.c.antesDespues ??= []).push(nuevo); }); setMedio(["", ""]); } else setMedio(nuevo);
    } catch (e) { setError((e as Error).message); }
    finally { setSubiendo(""); }
  }
  const Hueco = ({ cual }: { cual: 0 | 1 }) => (
    <label className={`relative grid aspect-[4/3] cursor-pointer place-items-center overflow-hidden rounded-lg bg-white text-center text-[13px] ${linea}`}>
      {medio[cual]
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={medio[cual]} alt="" className="absolute inset-0 h-full w-full object-cover" />
        : <span className="px-2 text-medio">{subiendo === (cual ? "despues" : "antes") ? "Subiendo…" : <>+ Foto de <b className="font-medium text-tinta">{cual ? "después" : "antes"}</b></>}</span>}
      <input type="file" accept="image/*" className="sr-only" data-subir-caso={cual ? "despues" : "antes"} disabled={!!subiendo} onChange={(e) => { void subir(cual, e.target.files); e.target.value = ""; }} />
    </label>
  );
  return (
    <div className="grid gap-4">
      <p className="text-[13px] text-medio">Sube la foto de antes y la de después de un mismo paciente, con su permiso. Mientras no haya casos, tu web muestra una ilustración.</p>
      {casos.map(([a, d], i) => (
        <div key={a + d} data-caso-editor className={`grid gap-2 bg-white p-3 ${linea}`}>
          <span className="text-[12px] text-suave">Caso {i + 1}</span>
          <div className="grid grid-cols-2 gap-2">{[a, d].map((f, j) => (
            <div key={f} className="relative aspect-[4/3] overflow-hidden rounded-lg bg-hueso">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f} alt="" className="h-full w-full object-cover" />
              <span className="absolute left-1 top-1 rounded bg-white/90 px-1.5 py-0.5 text-[11px] font-medium">{j ? "Después" : "Antes"}</span>
            </div>
          ))}</div>
          <button type="button" onClick={() => cambiar((x) => { x.c.antesDespues!.splice(i, 1); })} className={quitarBtn}>Quitar este caso</button>
        </div>
      ))}
      {casos.length < 4 && (
        <div className="grid gap-2">
          <span className="text-[12px] text-suave">{casos.length ? "Otro caso" : "Tu primer caso"}</span>
          <div className="grid grid-cols-2 gap-2"><Hueco cual={0} /><Hueco cual={1} /></div>
        </div>
      )}
      {error && <p role="alert" className="text-[13px] text-[#a33a0b]">{error}</p>}
    </div>
  );
}

/** Mostrar o esconder una sección (sistema/191): un interruptor con su nombre, no un enlace suelto. */
function Interruptor({ id, visible, onClick }: { id: string; visible: boolean; onClick: () => void }) {
  return (
    <button type="button" data-ocultar={id} role="switch" aria-checked={visible} onClick={onClick}
      aria-label={visible ? `Esconder ${nombreSeccion(id)}` : `Mostrar ${nombreSeccion(id)}`}
      className="flex w-[58px] shrink-0 flex-col items-center justify-center gap-1 rounded-lg text-[10.5px] text-medio hover:bg-[#f6f3ee]">
      <span aria-hidden className={`relative h-5 w-9 rounded-full transition-colors ${visible ? "bg-[#2fb47c]" : "bg-[#d9d4cc]"}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-[left] ${visible ? "left-[18px]" : "left-0.5"}`} />
      </span>
      {visible ? "Se ve" : "Escondida"}
    </button>
  );
}

/** Una sección de listas, sea cual sea (sistema/194): título, bajada si lleva y sus filas, con lo que pide cada una. Sirve
 *  para los precios, el horario de clases, los estilos, los temas de Refugio, las ocasiones de Mantel… sin un panel por cada una. */
function PanelBloque({ sid, id, t, b, cambiar }: Prop & { sid: string; id: string; t?: string }) {
  const esq = esquemaDe(b.c, sid) as Esquema;
  const bl = bloqueEditable(b.c, sid);
  const ejemplo = !b.c.bloques?.[sid];
  // Cualquier cambio guarda el bloque entero como suyo y quita la nota «de ejemplo».
  const poner = (f: (x: Bloque) => void) => cambiar((x) => {
    const nuevo: Bloque = JSON.parse(JSON.stringify(bloqueEditable(x.c, sid)));
    f(nuevo);
    delete nuevo.nota;
    x.c.bloques = { ...(x.c.bloques ?? {}), [sid]: nuevo };
  });
  const volver = () => cambiar((x) => {
    if (!x.c.bloques) return;
    const { [sid]: _, ...resto } = x.c.bloques;
    x.c.bloques = Object.keys(resto).length ? resto : undefined;
  });
  const nombreFila = esq.fila || "Fila";
  // Los campos de foto (sistema/204: «Quién atiende»): se sube y queda su dirección en la fila.
  const [subiendo, setSubiendo] = useState("");
  const [errorFoto, setErrorFoto] = useState("");
  async function subirEn(i: number, j: number, l: FileList | null) {
    const f = l?.[0]; if (!f) return;
    setSubiendo(`${i}-${j}`); setErrorFoto("");
    try { const url = await subirFoto(id, t, f); poner((x) => { const r = x.filas[i]!; while (r.length < esq.campos.length) r.push(""); r[j] = url; }); }
    catch (e) { setErrorFoto((e as Error).message); }
    finally { setSubiendo(""); }
  }
  return (
    <div className="grid gap-4" data-panel-bloque={sid}>
      {ejemplo && bl.nota && <p data-aviso-ejemplo className="bg-[#fdf0dc] px-3 py-2 text-[13px] text-[#8a4a06]">Esto es de ejemplo: cámbialo por lo tuyo. La nota «{bl.nota}» se quita sola.</p>}
      {esq.ayuda && <p className="text-[13px] text-medio">{esq.ayuda}</p>}
      <Etiqueta t="Título de la sección"><Limite v={bl.titulo} max={60}><input value={bl.titulo} maxLength={60} aria-label="Título de la sección" onChange={(e) => { const v = e.target.value; poner((x) => { x.titulo = v; }); }} className={campo} /></Limite></Etiqueta>
      {esq.intro && <Etiqueta t="Bajada (opcional)"><Limite v={bl.intro ?? ""} max={200}><textarea value={bl.intro ?? ""} maxLength={200} rows={2} onChange={(e) => { const v = e.target.value; poner((x) => { x.intro = v; }); }} className={`${campo} py-2`} /></Limite></Etiqueta>}
      {bl.filas.map((f, i) => (
        <div key={i} data-fila-bloque className={`grid gap-2 bg-white p-3 ${linea}`}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] text-suave">{nombreFila} {i + 1}{bl.destacado === i ? " · destacado" : ""}</span>
            <span className="flex gap-1">
              <button type="button" aria-label={`Subir ${nombreFila.toLowerCase()} ${i + 1}`} disabled={i === 0} onClick={() => poner((x) => { [x.filas[i - 1], x.filas[i]] = [x.filas[i]!, x.filas[i - 1]!]; if (x.destacado === i) x.destacado = i - 1; else if (x.destacado === i - 1) x.destacado = i; })} className="h-9 w-9 text-suave disabled:opacity-30">↑</button>
              <button type="button" aria-label={`Bajar ${nombreFila.toLowerCase()} ${i + 1}`} disabled={i === bl.filas.length - 1} onClick={() => poner((x) => { [x.filas[i + 1], x.filas[i]] = [x.filas[i]!, x.filas[i + 1]!]; if (x.destacado === i) x.destacado = i + 1; else if (x.destacado === i + 1) x.destacado = i; })} className="h-9 w-9 text-suave disabled:opacity-30">↓</button>
            </span>
          </div>
          {esq.campos.map((cp, j) => (
            <Etiqueta key={j} t={cp.etiqueta}>
              {cp.foto ? (
                <div className="flex items-center gap-3">
                  <label data-subir-foto-bloque className={`relative grid h-20 w-16 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-lg bg-white text-center text-[12px] text-medio ${linea}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {f[j] ? <img src={f[j]} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <span className="px-1">{subiendo === `${i}-${j}` ? "Subiendo…" : "+ Foto"}</span>}
                    <input type="file" accept="image/*" className="sr-only" aria-label={`${cp.etiqueta} · ${nombreFila.toLowerCase()} ${i + 1}`} disabled={!!subiendo} onChange={(e) => { void subirEn(i, j, e.target.files); e.target.value = ""; }} />
                  </label>
                  {f[j] ? <button type="button" onClick={() => poner((x) => { x.filas[i]![j] = ""; })} className={quitarBtn}>Quitar foto</button> : <span className="text-[12px] text-suave">Sin foto va su inicial.</span>}
                </div>
              ) : (
              <Limite v={f[j] ?? ""} max={cp.max}>
                {cp.largo
                  ? <textarea value={f[j] ?? ""} maxLength={cp.max} rows={2} placeholder={cp.ejemplo} aria-label={`${cp.etiqueta} · ${nombreFila.toLowerCase()} ${i + 1}`} onChange={(e) => { const v = e.target.value; poner((x) => { const r = x.filas[i]!; while (r.length < esq.campos.length) r.push(""); r[j] = v; }); }} className={`${campo} py-2`} />
                  : <input value={f[j] ?? ""} maxLength={cp.max} placeholder={cp.ejemplo} aria-label={`${cp.etiqueta} · ${nombreFila.toLowerCase()} ${i + 1}`} onChange={(e) => { const v = e.target.value; poner((x) => { const r = x.filas[i]!; while (r.length < esq.campos.length) r.push(""); r[j] = v; }); }} className={campo} />}
              </Limite>
              )}
            </Etiqueta>
          ))}
          <div className="flex flex-wrap gap-2">
            {esq.destacable && <button type="button" aria-pressed={bl.destacado === i} onClick={() => poner((x) => { x.destacado = x.destacado === i ? undefined : i; })} className={chico}>{bl.destacado === i ? "Quitar el destaque" : "Destacar este"}</button>}
            {bl.filas.length > 1 && <button type="button" onClick={() => poner((x) => { x.filas.splice(i, 1); if (x.destacado === i) x.destacado = undefined; else if (x.destacado !== undefined && x.destacado > i) x.destacado -= 1; })} className={quitarBtn}>Quitar {nombreFila.toLowerCase()}</button>}
          </div>
        </div>
      ))}
      {esq.max > 0 && bl.filas.length < esq.max && <button type="button" data-agregar-fila onClick={() => poner((x) => { x.filas.push(esq.campos.map(() => "")); })} className={chico}>+ Agregar {nombreFila.toLowerCase()}</button>}
      {errorFoto && <p role="alert" className="text-[13px] text-[#a33a0b]">{errorFoto}</p>}
      {!ejemplo && <button type="button" data-volver-ejemplo onClick={volver} className={`${chico} justify-self-start`}>Volver al ejemplo</button>}
    </div>
  );
}
