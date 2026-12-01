"use client";

// El panel de su web Unmake (sistema/139), pensado para el celular: el cliente cambia por partes lo que más se mueve
// (un aviso, sus fotos, servicios y precios, horario, contacto y color). Cada parte se guarda sola, se publica al
// instante y se puede deshacer. Debajo, su web tal como queda.
import { useRef, useState, type ReactNode } from "react";
import type { CambiosPlantilla, WebPlantilla } from "@anonymo/pipeline";
import { achicar } from "@/lib/achicar";
import { ElegirColor } from "@/components/muestra/ColorMuestra";
import { PanelAsistente } from "./EditorMiWeb";
import type { PreguntaAsistente } from "@anonymo/pipeline/src/miweb-html.ts";

type Asist = { activo: boolean; preguntas: PreguntaAsistente[]; whatsapp?: string };

type Estado = { trabajando: string; aviso: { ok: boolean; texto: string } | null };

const campo = "min-h-12 w-full rounded-2xl bg-[#f6f3ee] px-4 text-[16px] outline-none focus:bg-white focus:shadow-[inset_0_0_0_1.5px_#1a1816]";
const boton = "inline-flex min-h-12 items-center justify-center rounded-full px-5 text-[15px] font-medium disabled:opacity-50";
const chico = "grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#f6f3ee] text-[16px] disabled:opacity-30";

export function EditorPlantilla({ id, t, inicial, puedeDeshacerInicial, url, asistente, sinRespuesta = [], resena }: { id: string; t: string; inicial: WebPlantilla; puedeDeshacerInicial: boolean; url: string; asistente?: Asist; sinRespuesta?: { q: string; dia: string; ia?: boolean }[]; resena?: { url: string; qr: string } }) {
  const [w, setW] = useState(inicial);
  const [puedeDeshacer, setPuedeDeshacer] = useState(puedeDeshacerInicial);
  const [e, setE] = useState<Estado>({ trabajando: "", aviso: null });
  const [vista, setVista] = useState(0);
  const c = w.contenido;

  async function enviar(cuerpo: Record<string, unknown>, haciendo: string, hecho?: string): Promise<boolean> {
    if (e.trabajando) return false;
    setE({ trabajando: haciendo, aviso: null });
    try {
      const r = await fetch(`/portal/${id}/mi-web/cambiar`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ t, ...cuerpo }) });
      const j = (await r.json().catch(() => ({}))) as { plantilla?: WebPlantilla; puedeDeshacer?: boolean; ultimo?: string; error?: string };
      if (!r.ok || !j.plantilla) throw new Error(j.error ?? "No se pudo guardar. Vuelve a intentarlo.");
      setW(j.plantilla);
      setPuedeDeshacer(!!j.puedeDeshacer);
      setVista((n) => n + 1);
      setE({ trabajando: "", aviso: { ok: true, texto: hecho ?? (cuerpo.accion === "deshacer" ? "Listo: volvió como estaba." : `Listo: ya está en tu web. ${j.ultimo ?? ""}.`) } });
      return true;
    } catch (x) {
      setE({ trabajando: "", aviso: { ok: false, texto: (x as Error).message } });
      return false;
    }
  }
  const guardar = (cambios: CambiosPlantilla, haciendo = "Guardando") => enviar({ accion: "plantilla", cambios }, haciendo);
  const ocupado = !!e.trabajando;

  return (
    <div className="mt-8 grid gap-4" aria-busy={ocupado} data-editor-plantilla>
      {/* El resultado y «Deshacer», siempre a la vista: arriba en el celular, sin bajar. */}
      <div className="sticky top-2 z-20 grid gap-2">
        {e.trabajando && <p role="status" className="rounded-2xl bg-[#1a1816] px-4 py-3 text-[14px] text-white">{e.trabajando}…</p>}
        {e.aviso && !e.trabajando && (
          <p role="status" className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl px-4 py-3 text-[14px] ${e.aviso.ok ? "bg-[#e6f6ee] text-[#17714a]" : "bg-[#fde8e4] text-[#8a1c0c]"}`}>
            {e.aviso.texto}
            {e.aviso.ok && puedeDeshacer && <button type="button" onClick={() => void enviar({ accion: "deshacer" }, "Deshaciendo")} className="min-h-9 font-medium underline underline-offset-4">Deshacer</button>}
          </p>
        )}
      </div>

      <Parte titulo="Aviso" ayuda="Una línea arriba de tu web: «Cerrado por feriado», «Promo de la semana». Déjalo vacío para quitarlo.">
        <Aviso valor={w.aviso ?? ""} ocupado={ocupado} guardar={(aviso) => guardar({ aviso }, aviso ? "Poniendo el aviso" : "Quitando el aviso")} />
      </Parte>

      <Parte titulo="Fotos" ayuda="Las primeras salen más grandes. Usa fotos tuyas: tu local, tu equipo, tu trabajo.">
        <Fotos id={id} t={t} fotos={w.fotos} ocupado={ocupado} setE={setE} guardar={(fotos) => guardar({ fotos }, "Guardando tus fotos")} />
      </Parte>

      <Parte titulo="Servicios y precios" ayuda="Lo que ofreces. En el detalle puedes poner el precio: «Desde USD 30».">
        <Servicios inicial={c.servicios.map((n, i) => ({ nombre: n, detalle: c.detalles[i] ?? "" }))} ocupado={ocupado} guardar={(servicios) => guardar({ servicios }, "Guardando tus servicios")} />
      </Parte>

      <Parte titulo="Horario" ayuda="Una fila por grupo de días. Los días que no pongas salen como cerrados.">
        <Horario inicial={c.horario} ocupado={ocupado} guardar={(horario) => guardar({ horario }, "Guardando tu horario")} />
      </Parte>

      <Parte titulo="Datos y contacto" ayuda="Tu nombre, la frase que te presenta, tu WhatsApp y dónde estás.">
        <Datos c={c} ocupado={ocupado} guardar={(x) => guardar(x, "Guardando tus datos")} />
      </Parte>

      <Parte titulo="Color" ayuda="El color de tu marca. Toda tu web lo toma.">
        <Color inicial={c.color ?? null} ocupado={ocupado} guardar={(color) => guardar({ color }, "Cambiando el color")} />
      </Parte>

      {/* Más reseñas en Google (sistema/141): es lo que más pesa para Google y para la IA al recomendar. */}
      {resena && (
        <Parte titulo="Pide reseñas en Google" ayuda="Las reseñas son lo que más pesa para que Google y la IA te recomienden. Manda este enlace a tus clientes contentos o imprime el código y ponlo en el mostrador.">
          <div data-resenas className="grid gap-4 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-center">
            <div className="w-[180px] overflow-hidden rounded-2xl bg-white p-2 shadow-[0_0_0_1px_rgba(26,24,22,.08)]" aria-label="Código QR para dejar una reseña" role="img" dangerouslySetInnerHTML={{ __html: resena.qr }} />
            <div className="grid gap-2">
              <a href={`https://wa.me/?text=${encodeURIComponent(`¡Gracias por venir! Si te gustó, nos ayudas mucho dejándonos una reseña en Google: ${resena.url}`)}`} target="_blank" rel="noopener" className={`${boton} bg-[#25d366] text-black`}>Mandarlo por WhatsApp</a>
              <a href={resena.url} target="_blank" rel="noopener" className={`${boton} bg-[#f6f3ee]`}>Ver el enlace</a>
            </div>
          </div>
        </Parte>
      )}

      {/* El asistente de su web (sistema/140): responde con sus datos y sus respuestas; lo que no sabe lo manda a su WhatsApp. */}
      {asistente && <PanelAsistente id={id} t={t} inicial={{ ...asistente, whatsapp: asistente.whatsapp ?? c.telefono }} conIA={false} trabajo={e.trabajando} enviar={enviar} sinRespuesta={sinRespuesta} usoIA={0} topeIA={0} conDatos />}

      <section aria-label="Así se ve tu web" className="overflow-hidden rounded-[22px] bg-white shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <h2 className="text-[17px] font-medium">Así se ve tu web</h2>
          <a href={url} target="_blank" rel="noopener" className="text-[14px] text-medio underline underline-offset-4">Abrirla ↗</a>
        </div>
        <iframe key={vista} src={url} title="Tu web" loading="lazy" className="h-[640px] w-full border-0" />
      </section>
    </div>
  );
}

function Parte({ titulo, ayuda, children }: { titulo: string; ayuda: string; children: ReactNode }) {
  return (
    <details className="group rounded-[22px] bg-white shadow-[0_0_0_1px_rgba(26,24,22,.06)]" data-parte={titulo}>
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-5 [&::-webkit-details-marker]:hidden">
        <span className="text-[17px] font-medium">{titulo}</span>
        <span aria-hidden className="text-[22px] leading-none text-medio transition group-open:rotate-45">+</span>
      </summary>
      <div className="grid gap-4 px-5 pb-5">
        <p className="-mt-1 text-[14px] text-medio">{ayuda}</p>
        {children}
      </div>
    </details>
  );
}

function Aviso({ valor, ocupado, guardar }: { valor: string; ocupado: boolean; guardar: (a: string) => Promise<boolean> }) {
  const [a, setA] = useState(valor);
  return (
    <>
      <input value={a} maxLength={90} onChange={(x) => setA(x.target.value)} placeholder="Cerrado el lunes por feriado" aria-label="Aviso" className={campo} />
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={ocupado || a.trim() === valor} onClick={() => void guardar(a)} className={`${boton} bg-[#1a1816] text-white`}>{a.trim() ? "Poner el aviso" : "Quitar el aviso"}</button>
        {valor && <button type="button" disabled={ocupado} onClick={async () => { if (await guardar("")) setA(""); }} className={`${boton} bg-[#f6f3ee]`}>Quitarlo</button>}
      </div>
    </>
  );
}

function Fotos({ id, t, fotos, ocupado, setE, guardar }: { id: string; t: string; fotos: string[]; ocupado: boolean; setE: (e: Estado) => void; guardar: (f: string[]) => Promise<boolean> }) {
  const entrada = useRef<HTMLInputElement>(null);
  const donde = useRef<number>(-1);
  const mover = (i: number, d: number) => { const f = [...fotos]; const [x] = f.splice(i, 1); f.splice(i + d, 0, x!); void guardar(f); };

  async function subir(archivo: File | undefined) {
    if (!archivo || ocupado) return;
    setE({ trabajando: "Subiendo tu foto", aviso: null });
    try {
      const b = await achicar(archivo);
      const r = await fetch(`/portal/${id}/mi-web/cambiar?t=${encodeURIComponent(t)}&foto=1`, { method: "POST", headers: { "content-type": b.type }, body: b });
      const j = (await r.json().catch(() => ({}))) as { nombre?: string; error?: string };
      if (!r.ok || !j.nombre) throw new Error(j.error ?? "No se pudo subir la foto.");
      const url = `/w/${id}/img/${j.nombre}`;
      const f = [...fotos];
      if (donde.current >= 0) f[donde.current] = url; else f.unshift(url);
      setE({ trabajando: "", aviso: null });
      await guardar(f);
    } catch (x) {
      setE({ trabajando: "", aviso: { ok: false, texto: (x as Error).message } });
    } finally {
      if (entrada.current) entrada.current.value = "";
    }
  }
  const elegir = (i: number) => { donde.current = i; entrada.current?.click(); };

  return (
    <>
      <input ref={entrada} type="file" accept="image/*" hidden aria-label="Elegir una foto" onChange={(x) => void subir(x.target.files?.[0])} />
      <button type="button" disabled={ocupado} onClick={() => elegir(-1)} className={`${boton} bg-[#1a1816] text-white`}>Subir una foto</button>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {fotos.map((f, i) => (
          <li key={f + i} className="relative overflow-hidden rounded-2xl bg-[#f6f3ee]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f} alt={`Foto ${i + 1}`} className="aspect-[4/3] w-full object-cover" loading="lazy" />
            <button type="button" aria-label={`Quitar la foto ${i + 1}`} disabled={ocupado || fotos.length <= 1} onClick={() => void guardar(fotos.filter((_, j) => j !== i))} className="absolute right-1.5 top-1.5 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-[18px] text-[#a33a0b] shadow disabled:hidden">×</button>
            <div className="flex items-center justify-between gap-1 p-1.5">
              <button type="button" aria-label="Antes" disabled={ocupado || i === 0} onClick={() => mover(i, -1)} className={chico}>←</button>
              <button type="button" disabled={ocupado} onClick={() => elegir(i)} className="min-h-11 flex-1 rounded-full text-[13px] underline underline-offset-4">Cambiar</button>
              <button type="button" aria-label="Después" disabled={ocupado || i === fotos.length - 1} onClick={() => mover(i, 1)} className={chico}>→</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function Servicios({ inicial, ocupado, guardar }: { inicial: { nombre: string; detalle: string }[]; ocupado: boolean; guardar: (s: { nombre: string; detalle: string }[]) => Promise<boolean> }) {
  const [s, setS] = useState(inicial);
  const cambiar = (i: number, k: "nombre" | "detalle", v: string) => setS((x) => x.map((y, j) => (j === i ? { ...y, [k]: v } : y)));
  const mover = (i: number, d: number) => setS((x) => { const f = [...x]; const [y] = f.splice(i, 1); f.splice(i + d, 0, y!); return f; });
  return (
    <>
      <ol className="grid gap-3">
        {s.map((x, i) => (
          <li key={i} className="grid gap-2 rounded-2xl bg-[#faf8f4] p-3">
            <input value={x.nombre} maxLength={50} onChange={(e) => cambiar(i, "nombre", e.target.value)} aria-label={`Servicio ${i + 1}`} placeholder="Limpieza dental" className={campo} />
            <input value={x.detalle} maxLength={140} onChange={(e) => cambiar(i, "detalle", e.target.value)} aria-label={`Detalle del servicio ${i + 1}`} placeholder="Desde USD 30. Incluye revisión." className={campo} />
            <div className="flex gap-2">
              <button type="button" aria-label="Subir" disabled={i === 0} onClick={() => mover(i, -1)} className={chico}>↑</button>
              <button type="button" aria-label="Bajar" disabled={i === s.length - 1} onClick={() => mover(i, 1)} className={chico}>↓</button>
              <button type="button" disabled={s.length <= 1} onClick={() => setS((y) => y.filter((_, j) => j !== i))} className="ml-auto min-h-11 px-3 text-[14px] text-[#a33a0b] disabled:opacity-30">Quitar</button>
            </div>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={s.length >= 8} onClick={() => setS((y) => [...y, { nombre: "", detalle: "" }])} className={`${boton} bg-[#f6f3ee]`}>+ Agregar servicio</button>
        <button type="button" disabled={ocupado || JSON.stringify(s) === JSON.stringify(inicial)} onClick={() => void guardar(s)} className={`${boton} bg-[#1a1816] text-white`}>Guardar servicios</button>
      </div>
    </>
  );
}

function Horario({ inicial, ocupado, guardar }: { inicial: [string, string][]; ocupado: boolean; guardar: (h: [string, string][]) => Promise<boolean> }) {
  const [h, setH] = useState(inicial);
  const cambiar = (i: number, k: 0 | 1, v: string) => setH((x) => x.map((y, j) => (j === i ? (k ? [y[0], v] : [v, y[1]]) as [string, string] : y)));
  return (
    <>
      <ul className="grid gap-2">
        {h.map(([d, x], i) => (
          <li key={i} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2">
            <input value={d} maxLength={40} onChange={(e) => cambiar(i, 0, e.target.value)} aria-label={`Días ${i + 1}`} placeholder="Lunes a viernes" className={campo} />
            <input value={x} maxLength={40} onChange={(e) => cambiar(i, 1, e.target.value)} aria-label={`Horas ${i + 1}`} placeholder="9:00 – 18:00" className={campo} />
            <button type="button" aria-label="Quitar esta fila" onClick={() => setH((y) => y.filter((_, j) => j !== i))} className={`${chico} h-12 w-12 text-[#a33a0b]`}>×</button>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={h.length >= 7} onClick={() => setH((y) => [...y, ["", ""]])} className={`${boton} bg-[#f6f3ee]`}>+ Agregar fila</button>
        <button type="button" disabled={ocupado || !h.some(([d, x]) => d.trim() && x.trim())} onClick={() => void guardar(h)} className={`${boton} bg-[#1a1816] text-white`}>Guardar horario</button>
      </div>
    </>
  );
}

function Datos({ c, ocupado, guardar }: { c: WebPlantilla["contenido"]; ocupado: boolean; guardar: (x: CambiosPlantilla) => Promise<boolean> }) {
  const [d, setD] = useState({ nombre: c.nombre, bajada: c.bajada, telefono: c.telefono ?? "", direccion: c.direccion });
  const fila = (k: keyof typeof d, nombre: string, max: number, ph: string, tipo = "text") => (
    <label className="grid gap-1.5 text-[14px]">
      <span className="text-medio">{nombre}</span>
      <input type={tipo} inputMode={tipo === "tel" ? "tel" : undefined} value={d[k]} maxLength={max} placeholder={ph} onChange={(e) => setD({ ...d, [k]: e.target.value })} className={campo} />
    </label>
  );
  const cambio = d.nombre !== c.nombre || d.bajada !== c.bajada || d.telefono !== (c.telefono ?? "") || d.direccion !== c.direccion;
  return (
    <>
      {fila("nombre", "Nombre del negocio", 60, "Clínica Dental Sol")}
      {fila("bajada", "La frase que te presenta", 160, "Odontología para toda la familia, en el centro de Cuenca.")}
      {fila("telefono", "Tu WhatsApp (aquí te escriben desde la web)", 20, "099 123 4567", "tel")}
      {fila("direccion", "Dirección", 120, "Calle Larga 1-23 y Benigno Malo")}
      <button type="button" disabled={ocupado || !cambio} onClick={() => void guardar(d)} className={`${boton} bg-[#1a1816] text-white`}>Guardar datos</button>
    </>
  );
}

function Color({ inicial, ocupado, guardar }: { inicial: string | null; ocupado: boolean; guardar: (c: string | null) => Promise<boolean> }) {
  const [color, setColor] = useState<string | null>(inicial);
  return (
    <>
      <ElegirColor elegido={color} elegir={setColor} />
      <button type="button" disabled={ocupado || color === inicial} onClick={() => void guardar(color)} className={`${boton} bg-[#1a1816] text-white`}>Guardar color</button>
    </>
  );
}
