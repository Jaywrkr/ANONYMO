"use client";

// El marco del estudio (sistema/32): como Arc, la barra vive sobre un fondo de color y el contenido flota en una tarjeta.
// Cada proyecto es un espacio: al entrar, el marco toma su color. Ctrl/⌘ K lleva a la caja de Atlas desde cualquier lado.
import { LogoUnmake } from "@/components/estudio/LogoUnmake";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { caraSvg } from "@/lib/caras";
import { MARCO_TODO } from "@/lib/espacio";
import { salir } from "@/app/entrar/acciones";
import { Version } from "./Version";
import { Paleta } from "./Paleta";

const ATAJOS: [string, string][] = [["Ctrl K", "Ir a cualquier lado (y buscar)"], ["[", "Plegar o abrir la barra"], ["N", "Nuevo pedido"], ["A", "Hablar con Atlas"], ["I", "Inicio"], ["B", "Biblioteca"], ["O", "La oficina"], ["?", "Ver estos atajos"], ["Esc", "Cerrar"]];

function Ayuda({ cerrar }: { cerrar: () => void }) {
  return (
    <div role="dialog" aria-modal="true" aria-label="Atajos de teclado" className="fixed inset-0 z-[75] grid place-items-center bg-tinta/25 p-4 backdrop-blur-[3px]" onClick={cerrar}>
      <div className="aparece w-[min(380px,100%)] rounded-[22px] bg-carta p-6 shadow-[0_30px_80px_-20px_rgba(20,15,10,.45)]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={caraSvg("vector")} alt="" width={36} height={39} className="flota" />
          <p className="font-serif text-[28px] leading-none">Atajos</p>
          <button type="button" onClick={cerrar} className="ml-auto h-10 w-10 rounded-full bg-[#f1ede6] text-lg" aria-label="Cerrar">×</button>
        </div>
        <p className="mt-2 text-[13px] text-medio">Vector dice: «Bonito y rápido, o no sale».</p>
        <ul className="mt-4 grid gap-1.5">
          {ATAJOS.map(([k, t]) => (
            <li key={k} className="flex items-center justify-between gap-3 text-[14px]">
              <span>{t}</span>
              <kbd className="min-w-8 rounded-md bg-white px-2 py-1 text-center font-mono text-[12px] shadow-[0_0_0_1px_rgba(26,24,22,.1),0_1px_0_rgba(26,24,22,.15)]">{k}</kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export interface EspacioBarra {
  id: string;
  nombre: string;
  punto: string;
  marco: string;
  /** Agentes que están en algo ahora (trabajando o esperando revisión). */
  caras: string[];
  /** "toca": espera una decisión · "vivo": el equipo trabaja · "": nada urgente. */
  senal: "toca" | "vivo" | "parado" | "listo" | "";
}

export interface AvisoCampana { href: string; titulo: string; detalle: string; punto: string }

interface Props {
  yo: "jay" | "luna";
  avisos: AvisoCampana[];
  conSalir: boolean;
  espacios: EspacioBarra[];
  tetoca: number;
  papelera: number;
  children: React.ReactNode;
}

/** Botón de la barra de abajo: icono y nombre, marcado si estás ahí. */
const abajo = (activo: boolean) => `flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] ${activo ? "font-medium text-tinta" : "text-tinta/60"}`;

const fila = (activo: boolean) =>
  `flex min-h-11 items-center gap-2.5 rounded-[10px] px-2.5 text-[13.5px] lg:min-h-9 transition ${activo ? "bg-white/80 font-medium shadow-[0_1px_2px_rgba(26,24,22,.06),inset_0_0_0_1px_rgba(255,255,255,.9)]" : "hover:bg-white/40"}`;

function Icono({ d }: { d: string }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
}

const I = {
  todo: "M4 5h7v7H4zM13 5h7v4h-7zM13 11h7v8h-7zM4 14h7v5H4z",
  toca: "M12 3v10M12 17v.5M5 21h14",
  oficina: "M3 10.5 12 4l9 6.5V20H3zM9 20v-6h6v6",
  nuevo: "M12 5v14M5 12h14",
  metricas: "M4 19V9M10 19V5M16 19v-7M21 19H3",
  papelera: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  web: "M7 17 17 7M9 7h8v8",
  buscar: "M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14zM20 20l-3.5-3.5",
  biblioteca: "M4 4h4v16H4zM10 4h4v16h-4zM16 5l4 1-3 14-4-1z",
  video: "M3 6h12v12H3zM15 10l6-3v10l-6-3",
  contenido: "M4 6h16v14H4zM4 10h16M9 3v4M15 3v4",
  ventas: "M4 7h16v12H4zM4 11h16M8 15h3",
  oferta: "M4 5h10l6 6-9 9-7-7zM9 9.5h.01",
  casos: "M4 5h16v14H4zM4 15l4.5-4.5 3.5 3.5 3-3 5 5",
  dinero: "M12 3v18M16 7.5h-5.5a2.5 2.5 0 0 0 0 5h3a2.5 2.5 0 0 1 0 5H8",
  produccion: "M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
  semana: "M5 6h14M5 12h14M5 18h9M3 6h.01M3 12h.01M3 18h.01",
  clientes: "M6 4v8a6 6 0 0 0 12 0V4M6 8h4M14 8h4",
  taller: "M14 7a4 4 0 0 0-5.3 5.3L4 17l3 3 4.7-4.7A4 4 0 0 0 17 10l-2.5 2.5-3-3z",
  ajustes: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  plegar: "M4 4h16v16H4zM9 4v16M15 9l-3 3 3 3",
  desplegar: "M4 4h16v16H4zM9 4v16M13 9l3 3-3 3",
};

/** Clientes: la cartera, los nuevos de Imán y cada ficha (sistema/70). */
const enAjustes = (ruta: string) => TALLER.some((t) => ruta.startsWith(t));
const enClientes = (ruta: string) => ruta.startsWith("/estudio/clientes") || ruta.startsWith("/estudio/cliente/");

/** Lo de cada día, agrupado por lo que hace la empresa (sistema/240). El mismo orden en la barra, la barra plegada y el celular. */
const MENU: { nombre: string; items: { nombre: string; href: string; icono: keyof typeof I; activo: (r: string) => boolean }[] }[] = [
  { nombre: "Vender", items: [
    { nombre: "Clientes", href: "/estudio/clientes/hoy", icono: "clientes", activo: enClientes },
    { nombre: "Ventas", href: "/estudio/ventas", icono: "ventas", activo: (r) => r.startsWith("/estudio/ventas") },
  ] },
  { nombre: "Hacer", items: [
    { nombre: "Producción", href: "/estudio/produccion", icono: "produccion", activo: (r) => r.startsWith("/estudio/produccion") },
    { nombre: "Contenido", href: "/estudio/contenido", icono: "contenido", activo: (r) => r.startsWith("/estudio/contenido") },
  ] },
  { nombre: "Empresa", items: [
    { nombre: "Dinero", href: "/estudio/dinero", icono: "dinero", activo: (r) => r.startsWith("/estudio/dinero") },
    { nombre: "Oferta", href: "/estudio/oferta", icono: "oferta", activo: (r) => r.startsWith("/estudio/oferta") },
    { nombre: "Casos", href: "/estudio/casos", icono: "casos", activo: (r) => r.startsWith("/estudio/casos") },
  ] },
];

/** Páginas de Configuración (sistema/175, antes «Taller»): herramientas para mejorar la casa, no para el trabajo de cada día. */
const TALLER = ["/estudio/configuracion", "/estudio/estado", "/estudio/gasto", "/estudio/criterio", "/estudio/banco", "/estudio/conexiones", "/estudio/analitica", "/estudio/biblioteca", "/estudio/oficina", "/estudio/papelera"];

/** Pide permiso para avisar con notificaciones del navegador (una vez). */
function PermisoAvisos() {
  const [permiso, setPermiso] = useState<string>("granted");
  useEffect(() => { if (typeof Notification !== "undefined") setPermiso(Notification.permission); }, []);
  if (permiso !== "default") return null;
  return (
    <button type="button" onClick={async () => setPermiso(await Notification.requestPermission())}
      className="flex w-full items-center gap-2 border-b border-borde bg-[#fff6ee] px-4 py-2.5 text-left text-[13px] text-[#8a3a0c] transition hover:bg-[#ffeedd]">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4" /></svg> Avísame aunque esté en otra pestaña
    </button>
  );
}

/** La campana: lo que espera una decisión, sin sacarte de donde estás. */
function Campana({ avisos, alIr }: { avisos: AvisoCampana[]; alIr?: () => void }) {
  const [abierta, setAbierta] = useState(false);
  const ruta = usePathname();
  useEffect(() => setAbierta(false), [ruta]);
  return (
    <div className="relative">
      <button type="button" onClick={() => setAbierta((x) => !x)} aria-expanded={abierta} aria-label={`Pendientes: ${avisos.length}`}
        className={`relative flex h-11 w-11 items-center justify-center rounded-full transition lg:h-9 lg:w-9 ${abierta ? "bg-white" : "hover:bg-white/50"}`}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={avisos.length ? "campana" : ""}><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4" /></svg>
        {avisos.length > 0 && <span className="absolute right-0.5 top-0.5 flex h-[18px] lg:-right-0.5 lg:-top-0.5 min-w-[18px] items-center justify-center rounded-full bg-urgente px-1 text-[10px] font-medium text-white">{avisos.length}</span>}
      </button>
      {abierta && (
        <>
          <button type="button" aria-label="Cerrar" className="fixed inset-0 z-40 cursor-default" onClick={() => setAbierta(false)} />
          <div className="aparece absolute right-0 top-11 z-50 w-[min(340px,calc(100vw-32px))] lg:left-0 lg:right-auto overflow-hidden rounded-[18px] bg-carta shadow-[0_0_0_1px_rgba(26,24,22,.07),0_24px_60px_-18px_rgba(20,15,10,.45)]">
            <p className="border-b border-borde px-4 py-3 text-[13px] font-medium">Pendientes {avisos.length ? `· ${avisos.length}` : ""}</p>
            <PermisoAvisos />
            {avisos.length === 0 ? <p className="px-4 py-5 text-[14px] text-medio">Nada pendiente. Estás al día.</p> : (
              <ul className="max-h-[60vh] overflow-y-auto">
                {avisos.map((a, i) => (
                  <li key={i}>
                    <Link href={a.href} onClick={() => { setAbierta(false); alIr?.(); }} className="flex gap-3 px-4 py-3 transition hover:bg-white">
                      <i className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: a.punto }} />
                      <span className="min-w-0"><span className="block truncate text-[14px] font-medium">{a.titulo}</span><span className="line-clamp-2 text-[12px] text-medio">{a.detalle}</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function Barra({ yo, conSalir, espacios, tetoca, papelera, activo, ruta, alIr, alAyuda, avisos, alPlegar }: Omit<Props, "children"> & { activo?: EspacioBarra; ruta: string; alIr?: () => void; alAyuda?: () => void; alPlegar?: () => void }) {
  const enInicio = ruta === "/estudio";
  return (
    <nav aria-label="Estudio" className="flex h-full flex-col gap-5 text-tinta lg:gap-3.5">
      <div className="flex items-center gap-2 pl-2.5 pt-0.5">
        <Link href="/estudio" onClick={alIr} aria-label="Unmake, inicio del estudio" className="block"><LogoUnmake className="h-[26px] w-auto" /></Link>
        <span className="text-[11px] text-tinta/50">estudio</span>
        <span className="ml-auto"><Campana avisos={avisos} alIr={alIr} /></span>
        {alPlegar && <button type="button" onClick={alPlegar} data-plegar-barra aria-label="Plegar la barra" title="Plegar la barra  [" className="hidden h-9 w-9 items-center justify-center rounded-full text-tinta/60 transition hover:bg-white/50 hover:text-tinta lg:inline-flex"><Icono d={I.plegar} /></button>}
      </div>

      <Link href="/estudio/nuevo" onClick={alIr} className="flex min-h-11 items-center justify-center gap-2 rounded-[12px] bg-tinta px-3 text-[14px] font-medium text-white shadow-[0_8px_20px_-10px_rgba(20,15,10,.6)] transition hover:bg-black">
        <Icono d={I.nuevo} /> Nuevo pedido <kbd className="ml-1 font-mono text-[10px] text-white/50">N</kbd>
      </Link>

      <div className="grid gap-0.5">
        <Link href="/estudio" onClick={alIr} className={fila(enInicio)} aria-current={enInicio ? "page" : undefined}>
          <Icono d={I.todo} /> Inicio
          {tetoca > 0 && <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-urgente px-1.5 text-[11px] font-medium text-white" title="Cosas que esperan tu decisión">{tetoca}</span>}
        </Link>
        <Link href="/estudio/semana" onClick={alIr} className={fila(ruta.startsWith("/estudio/semana"))} aria-current={ruta.startsWith("/estudio/semana") ? "page" : undefined}><Icono d={I.semana} /> Semana</Link>
      </div>
      {/* El menú por lo que hace la empresa (sistema/240): conseguir y vender, producir, y llevar la empresa. */}
      {MENU.map((g) => (
        <div key={g.nombre} className="grid gap-0.5" data-grupo-menu={g.nombre}>
          <p className="px-2.5 text-[11px] leading-5 text-tinta/50">{g.nombre}</p>
          {g.items.map((it) => { const on = it.activo(ruta); return <Link key={it.href} href={it.href} onClick={alIr} className={fila(on)} aria-current={on ? "page" : undefined}><Icono d={I[it.icono]} /> {it.nombre}</Link>; })}
        </div>
      ))}

      <div className="grid min-h-0 gap-0.5">
        <p className="px-2.5 pb-1 text-[11px] text-tinta/50">Proyectos · {espacios.length}</p>
        <div className="grid max-h-[46vh] min-w-0 grid-cols-[minmax(0,1fr)] gap-0.5 overflow-y-auto overflow-x-hidden pr-0.5">
          {espacios.length === 0 && <p className="px-2.5 text-[13px] text-tinta/55">Cada proyecto aparece aquí con su color. Empieza con «Nuevo pedido».</p>}
          {espacios.map((e) => (
            <Link key={e.id} href={`/estudio/${e.id}`} onClick={alIr} className={`${fila(activo?.id === e.id)} min-w-0`} aria-current={activo?.id === e.id ? "page" : undefined}>
              <i aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: e.punto }} />
              <span className="min-w-0 flex-1 truncate">{e.nombre}</span>
              {e.caras.length > 0 && (
                <span className="flex shrink-0" aria-hidden>
                  {e.caras.slice(0, 3).map((c, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={c} src={caraSvg(c)} alt="" width={17} height={18} className={i ? "-ml-[5px]" : ""} />
                  ))}
                </span>
              )}
              {e.senal === "toca" && <i className="h-2 w-2 shrink-0 rounded-full bg-urgente" title="Espera una decisión" />}
              {e.senal === "vivo" && <i className="late h-2 w-2 shrink-0 rounded-full bg-vivo" title="El equipo está trabajando" />}
              <span className="sr-only">{e.senal === "toca" ? "Espera tu decisión" : e.senal === "vivo" ? "El equipo está trabajando" : ""}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-auto grid gap-0.5">
        {/* La versión y los atajos van en la barra (sistema/75): flotando tapaban el contenido. */}
        <span className="flex items-center gap-2 px-2.5 text-[11px] text-medio"><Version/>{alAyuda && <button type="button" onClick={alAyuda} className="hidden h-5 w-5 items-center justify-center rounded-full font-mono text-[10px] text-tinta/60 shadow-[0_0_0_1px_rgba(26,24,22,.12)] hover:text-tinta lg:inline-flex" aria-label="Atajos de teclado">?</button>}</span>
        <Link href="/estudio?vista=completa" onClick={alIr} className={`${fila(false)} lg:hidden`}>Vista completa del estudio</Link>
        {/* Configuración (sistema/175): todo lo que no es del día a día, en una sola pantalla. Atlas flota abajo a la derecha. */}
        <Link href="/estudio/configuracion" onClick={alIr} data-ir-configuracion className={fila(enAjustes(ruta))} aria-current={enAjustes(ruta) ? "page" : undefined}><Icono d={I.ajustes} /> Configuración {papelera > 0 && <span className="ml-auto font-mono text-[11px] text-tinta/45" title="En la papelera">{papelera}</span>}</Link>
        <a href="/" target="_blank" rel="noreferrer" className={fila(false)}><Icono d={I.web} /> Ver la web</a>
        <div className="mt-2 flex items-center gap-2 px-2.5">
          <span className="flex">
            <span className={`flex h-7 w-7 items-center justify-center rounded-full text-[12px] shadow-[0_0_0_2px_rgba(255,255,255,.8)] ${yo === "jay" ? "bg-tinta text-white" : "bg-white text-tinta"}`}>J</span>
            <span className={`-ml-2 flex h-7 w-7 items-center justify-center rounded-full text-[12px] shadow-[0_0_0_2px_rgba(255,255,255,.8)] ${yo === "luna" ? "bg-[#ff6fb1] text-tinta" : "bg-white text-tinta"}`}>L</span>
          </span>
          <span className="text-[13px]">{yo === "luna" ? "Luna" : "Jay"}</span>
          {conSalir && (
            <form action={salir} className="ml-auto">
              <button className="min-h-11 md:min-h-9 rounded-full px-3 text-[12px] text-tinta/60 transition hover:bg-white/50 hover:text-tinta">Salir</button>
            </form>
          )}
        </div>
      </div>
    </nav>
  );
}

/** La barra plegada (sistema/156): solo íconos, el mismo orden. Lo que espera tu decisión sigue a la vista. */
function BarraMini({ espacios, tetoca, activo, ruta, avisos, alDesplegar }: Omit<Props, "children"> & { activo?: EspacioBarra; ruta: string; alDesplegar: () => void }) {
  const ic = (on: boolean) => `relative flex h-10 w-10 items-center justify-center rounded-[10px] transition ${on ? "bg-white/80 shadow-[0_1px_2px_rgba(26,24,22,.06)]" : "hover:bg-white/40"}`;
  return (
    <nav aria-label="Estudio" className="flex h-full flex-col items-center gap-3 text-tinta">
      <button type="button" onClick={alDesplegar} data-desplegar-barra aria-label="Abrir la barra" title="Abrir la barra  [" className="flex h-10 w-10 items-center justify-center rounded-full text-tinta/70 hover:bg-white/50 hover:text-tinta"><Icono d={I.desplegar} /></button>
      <Campana avisos={avisos} />
      <Link href="/estudio/nuevo" aria-label="Nuevo pedido" title="Nuevo pedido  N" className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-tinta text-white"><Icono d={I.nuevo} /></Link>
      <div className="grid gap-1">
        <Link href="/estudio" aria-label="Inicio" title="Inicio" className={ic(ruta === "/estudio")}><Icono d={I.todo} />{tetoca > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-urgente px-1 text-[10px] text-white">{tetoca}</span>}</Link>
        <Link href="/estudio/semana" aria-label="Semana" title="Semana" className={ic(ruta.startsWith("/estudio/semana"))}><Icono d={I.semana} /></Link>
        {MENU.flatMap((g) => g.items).map((it) => <Link key={it.href} href={it.href} aria-label={it.nombre} title={it.nombre} className={ic(it.activo(ruta))}><Icono d={I[it.icono]} /></Link>)}
        <Link href="/estudio/configuracion" aria-label="Configuración" title="Configuración" className={ic(enAjustes(ruta))}><Icono d={I.ajustes} /></Link>
      </div>
      <span aria-hidden className="h-px w-6 bg-tinta/15" />
      <div className="grid min-h-0 gap-1 overflow-y-auto">
        {espacios.map((e) => (
          <Link key={e.id} href={`/estudio/${e.id}`} aria-label={e.nombre} title={e.nombre} className={ic(activo?.id === e.id)}>
            <span className="grid h-6 w-6 place-items-center rounded-[6px] text-[10px] font-medium text-white" style={{ background: e.punto }}>{e.nombre.slice(0, 1).toUpperCase()}</span>
            {e.senal === "toca" && <i className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-urgente" />}
          </Link>
        ))}
      </div>
    </nav>
  );
}

export function Marco({ children, ...props }: Props) {
  const ruta = usePathname() ?? "/estudio";
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  // Plegada o no (sistema/156): se recuerda en este navegador. Tecla «[» para alternar.
  const [plegada, setPlegada] = useState(false);
  useEffect(() => { try { setPlegada(localStorage.getItem("estudio:barra") === "plegada"); } catch {} }, []);
  const alternarBarra = () => setPlegada((x) => { try { localStorage.setItem("estudio:barra", x ? "abierta" : "plegada"); } catch {} return !x; });
  const idRuta = ruta.split("/")[2];
  const activo = props.espacios.find((e) => e.id === idRuta);

  // Atajos: Ctrl/⌘ K busca; sin estar escribiendo: N nuevo pedido, I inicio, B biblioteca, O oficina, ? la ayuda.
  const [ayuda, setAyuda] = useState(false);
  const [paleta, setPaleta] = useState(false);
  useEffect(() => {
    const ir: Record<string, string> = { n: "/estudio/nuevo", i: "/estudio", b: "/estudio/biblioteca", o: "/estudio/oficina" };
    const f = (e: KeyboardEvent) => {
      const escribiendo = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement)?.tagName) || (e.target as HTMLElement)?.isContentEditable;
      // Ctrl K abre la paleta (sistema/77): ir a cualquier lado escribiendo; si nada coincide, busca en la biblioteca.
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaleta((x) => !x);
        return;
      }
      if (escribiendo || e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]")) return;
      if (e.key === "Escape") { setAyuda(false); setAbierto(false); return; }
      if (e.key === "?") { setAyuda((x) => !x); return; }
      if (e.key === "[") { alternarBarra(); return; }
      // Atlas vive en la barra (sistema/76): la tecla A lo abre desde cualquier página. Si la pantalla ya usa la A
      // (en Revisar, A aprueba), gana la pantalla: se espera a que termine el evento y se mira si lo tomó (sistema/160).
      if (e.key.toLowerCase() === "a") { setTimeout(() => { if (e.defaultPrevented) return; setAyuda(false); window.dispatchEvent(new CustomEvent("anonymo:atlas", { detail: {} })); }, 0); return; }
      const destino = ir[e.key.toLowerCase()];
      if (destino) { setAyuda(false); router.push(destino); }
    };
    const abrirPaleta = () => setPaleta(true);
    addEventListener("keydown", f);
    addEventListener("anonymo:paleta", abrirPaleta);
    return () => { removeEventListener("keydown", f); removeEventListener("anonymo:paleta", abrirPaleta); };
  }, [router]);

  useEffect(() => setAbierto(false), [ruta]);

  return (
    <div className="estudio-marco flex min-h-dvh gap-2 p-2" style={{ background: activo?.marco ?? MARCO_TODO }}>
      <aside data-barra={plegada ? "plegada" : "abierta"} className={`sticky top-2 hidden h-[calc(100dvh-16px)] shrink-0 py-2 transition-[width] duration-200 lg:block ${plegada ? "w-[56px]" : "w-[236px]"}`}>
        {plegada
          ? <BarraMini {...props} activo={activo} ruta={ruta} alDesplegar={alternarBarra} />
          : <Barra {...props} activo={activo} ruta={ruta} alAyuda={() => setAyuda(true)} alPlegar={alternarBarra} />}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {/* En pantallas chicas la barra se vuelve una línea arriba con un menú. */}
        <div className="flex items-center gap-3 px-2 pt-1 lg:hidden">
          <Link href="/estudio" aria-label="Unmake, inicio del estudio" className="block"><LogoUnmake className="h-[24px] w-auto" /></Link>
          {activo && <span className="flex min-w-0 items-center gap-1.5 text-[13px]"><i className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: activo.punto }} /><span className="truncate">{activo.nombre}</span></span>}
          <span className="ml-auto"><Campana avisos={props.avisos} /></span>
          <button type="button" onClick={() => setAbierto(true)} aria-expanded={abierto} aria-controls="menu-estudio" aria-label="Menú" className="inline-flex h-11 w-11 items-center justify-center rounded-full text-tinta/80 hover:bg-white/60">
            {/* Sin número aquí (sistema/88). Un ícono, no un botón con texto (sistema/116): arriba solo va lo que identifica dónde estás. */}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><path d="M4 7h16M4 12h16M4 17h10" /></svg>
          </button>
        </div>
        {abierto && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menú del estudio">
            <button type="button" aria-label="Cerrar menú" onClick={() => setAbierto(false)} className="absolute inset-0 bg-tinta/30 backdrop-blur-sm" />
            <div id="menu-estudio" className="absolute inset-y-2 left-2 w-[min(300px,calc(100%-16px))] overflow-y-auto rounded-[18px] p-3" style={{ background: activo?.marco ?? MARCO_TODO }}>
              <Barra {...props} activo={activo} ruta={ruta} alIr={() => setAbierto(false)} />
            </div>
          </div>
        )}

        {ayuda && <Ayuda cerrar={() => setAyuda(false)} />}
        {paleta && <Paleta proyectos={props.espacios.map((e) => ({ id: e.id, nombre: e.nombre }))} cerrar={() => setPaleta(false)} />}
        {/* Barra de abajo en celular (sistema/68, 175): lo de cada día y un pedido nuevo al centro. Atlas flota encima, a la derecha. */}
        <nav aria-label="Accesos móviles" className="fixed inset-x-2 bottom-2 z-40 grid grid-cols-5 rounded-2xl border border-borde bg-carta/95 p-1 pb-[max(4px,env(safe-area-inset-bottom))] shadow-lg backdrop-blur lg:hidden">
          <Link href="/estudio" aria-current={ruta === "/estudio" ? "page" : undefined} className={abajo(ruta === "/estudio")}>
            <span className="relative"><Icono d={I.todo} />{props.tetoca > 0 && <span className="absolute -right-2.5 -top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-urgente px-1 text-[10px] text-white">{props.tetoca}</span>}</span>Inicio
          </Link>
          <Link href="/estudio/clientes/hoy" aria-current={enClientes(ruta) ? "page" : undefined} className={abajo(enClientes(ruta))}><Icono d={I.clientes} />Clientes</Link>
          <Link href="/estudio/nuevo" aria-label="Nuevo pedido" className="flex min-h-12 items-center justify-center"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-tinta text-white"><Icono d={I.nuevo} /></span></Link>
          <Link href="/estudio/ventas" aria-current={ruta.startsWith("/estudio/ventas") ? "page" : undefined} className={abajo(ruta.startsWith("/estudio/ventas"))}><Icono d={I.ventas} />Ventas</Link>
          <button type="button" onClick={() => setAbierto(true)} data-abrir-menu-abajo aria-label="Todo el menú" className={abajo(false)}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden><path d="M4 7h16M4 12h16M4 17h10" /></svg>Menú</button>
        </nav>
        <main id="principal" className="mb-20 min-h-[calc(100dvh-16px)] min-w-0 flex-1 lg:mb-0 rounded-[18px] bg-carta shadow-[0_0_0_1px_rgba(26,24,22,.05),0_24px_60px_-24px_rgba(60,40,20,.25)]">
          {children}
        </main>
      </div>
    </div>
  );
}
