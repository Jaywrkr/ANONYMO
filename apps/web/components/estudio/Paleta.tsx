"use client";

// Ctrl K / ⌘ K (sistema/77): escribir para ir a cualquier pantalla, proyecto o acción. Si nada coincide, busca en la biblioteca.
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { sinTildes as normal } from "@anonymo/pipeline/src/formato.ts";

export interface Destino { grupo: "Acciones" | "Pantallas" | "Proyectos"; titulo: string; detalle?: string; href?: string; evento?: string }


const FIJOS: Destino[] = [
  { grupo: "Acciones", titulo: "Nuevo pedido", detalle: "Cuéntale a Atlas", href: "/estudio/nuevo" },
  { grupo: "Acciones", titulo: "Empezar la tanda de hoy", detalle: "WhatsApp a negocios nuevos", href: "/estudio/clientes/hoy?paso=enviar" },
  { grupo: "Acciones", titulo: "Buscar más negocios", detalle: "Imán en Google Maps", href: "/estudio/clientes/nuevos" },
  { grupo: "Acciones", titulo: "Armar un mes de contenido", detalle: "Faro, en series", href: "/estudio/contenido" },
  { grupo: "Acciones", titulo: "Hablar con Atlas", evento: "anonymo:atlas" },
  { grupo: "Acciones", titulo: "Vender un servicio", detalle: "Propuesta con precio y enlace", href: "/estudio/ventas/nueva" },
  { grupo: "Pantallas", titulo: "Inicio", href: "/estudio" },
  { grupo: "Pantallas", titulo: "Semana", detalle: "Lo que toca, de Jay y de Luna", href: "/estudio/semana" },
  { grupo: "Pantallas", titulo: "Ventas", detalle: "Propuestas, pasos y cobro", href: "/estudio/ventas" },
  { grupo: "Pantallas", titulo: "Producción", detalle: "Sesiones, videos y eventos", href: "/estudio/produccion" },
  { grupo: "Pantallas", titulo: "Dinero", detalle: "Lo que entró y lo que falta", href: "/estudio/dinero" },
  { grupo: "Pantallas", titulo: "Oferta", detalle: "Servicios y precios", href: "/estudio/oferta" },
  { grupo: "Pantallas", titulo: "Casos", detalle: "De proyecto a caso publicado", href: "/estudio/casos" },
  { grupo: "Pantallas", titulo: "Clientes · Hoy", detalle: "Lo que te toca, en orden", href: "/estudio/clientes/hoy" },
  { grupo: "Pantallas", titulo: "Cartera de clientes", detalle: "Cada cliente con lo suyo", href: "/estudio/clientes" },
  { grupo: "Pantallas", titulo: "Clientes nuevos", detalle: "Imán", href: "/estudio/clientes/nuevos" },
  { grupo: "Pantallas", titulo: "Contenido", detalle: "El calendario del mes", href: "/estudio/contenido" },
  { grupo: "Pantallas", titulo: "Biblioteca", href: "/estudio/biblioteca" },
  { grupo: "Pantallas", titulo: "La oficina", href: "/estudio/oficina" },
  { grupo: "Pantallas", titulo: "Papelera", href: "/estudio/papelera" },
  { grupo: "Pantallas", titulo: "Configuración", detalle: "Estado, gasto, conexiones…", href: "/estudio/configuracion" },
  { grupo: "Pantallas", titulo: "Estado del sistema", detalle: "Copia de seguridad y errores", href: "/estudio/estado" },
  { grupo: "Pantallas", titulo: "Gasto en IA", href: "/estudio/gasto" },
];

export function Paleta({ proyectos, cerrar }: { proyectos: { id: string; nombre: string }[]; cerrar: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const campo = useRef<HTMLInputElement>(null);
  useEffect(() => campo.current?.focus(), []);

  const lista = useMemo(() => {
    const todos: Destino[] = [...FIJOS, ...proyectos.map((p) => ({ grupo: "Proyectos" as const, titulo: p.nombre, href: `/estudio/${p.id}` }))];
    const n = normal(q.trim());
    const hay = n ? todos.filter((d) => normal(`${d.titulo} ${d.detalle ?? ""}`).includes(n)) : todos;
    // Siempre queda la salida de buscar dentro de lo que hizo el estudio.
    return n ? [...hay, { grupo: "Acciones" as const, titulo: `Buscar «${q.trim()}» en la biblioteca`, href: `/estudio/biblioteca?q=${encodeURIComponent(q.trim())}` }] : hay;
  }, [q, proyectos]);
  useEffect(() => setI(0), [q]);

  function ir(d?: Destino) {
    if (!d) return;
    cerrar();
    if (d.evento) window.dispatchEvent(new CustomEvent(d.evento, { detail: {} }));
    else if (d.href) router.push(d.href);
  }

  return (
    <div className="fixed inset-0 z-[60] grid place-items-start bg-black/30 px-4 pt-[12vh] backdrop-blur-[2px]" onMouseDown={(e) => { if (e.target === e.currentTarget) cerrar(); }}>
      <div role="dialog" aria-modal="true" aria-label="Ir a" className="mx-auto w-full max-w-lg overflow-hidden rounded-2xl bg-carta shadow-2xl"
        onKeyDown={(e) => {
          if (e.key === "Escape") { e.preventDefault(); cerrar(); }
          else if (e.key === "ArrowDown") { e.preventDefault(); setI((x) => Math.min(lista.length - 1, x + 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setI((x) => Math.max(0, x - 1)); }
          else if (e.key === "Enter") { e.preventDefault(); ir(lista[i]); }
        }}>
        <input ref={campo} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ir a una pantalla, un proyecto o una acción…" aria-label="Ir a"
          role="combobox" aria-expanded="true" aria-controls="paleta-lista" aria-activedescendant={lista[i] ? `paleta-${i}` : undefined}
          className="w-full border-b border-borde bg-transparent px-5 py-4 text-[16px] outline-none" />
        <ul id="paleta-lista" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
          {lista.map((d, n) => (
            <li key={`${d.grupo}-${d.titulo}`} id={`paleta-${n}`} role="option" aria-selected={n === i}
              onMouseEnter={() => setI(n)} onClick={() => ir(d)}
              className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] ${n === i ? "bg-white shadow-[0_0_0_1px_rgba(26,24,22,.08)]" : ""}`}>
              <span className="w-20 shrink-0 text-[11px] text-suave">{d.grupo}</span>
              <span className="min-w-0 flex-1 truncate">{d.titulo}{d.detalle && <span className="text-suave"> · {d.detalle}</span>}</span>
              {n === i && <kbd className="font-mono text-[11px] text-suave">↵</kbd>}
            </li>
          ))}
        </ul>
        <p className="border-t border-borde px-5 py-2 text-[11px] text-suave">↑ ↓ para elegir · Enter para ir · Esc para cerrar</p>
      </div>
    </div>
  );
}
