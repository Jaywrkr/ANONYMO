"use client";

// La guía con la que un negocio arma su web él mismo (sistema/243). Siete pasos, uno a la vez, con su web a la vista:
// lo que escribe se ve al instante en el celular de al lado (abajo, en el celular). Cada paso tiene un solo botón:
// «Guardar y seguir». Al final elige su plan, transfiere su primer mes y sube el comprobante; cuando se confirma, su
// web sale en línea. Nadie de Unmake toca nada antes de eso.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { ContenidoMuestra, WebPlantilla } from "@anonymo/pipeline";
import { paletaMuestra } from "@anonymo/pipeline/src/prospectos/paleta.ts";
import { hoySegun } from "@anonymo/pipeline/src/prospectos/horario.ts";
import { seguirServicios } from "@anonymo/pipeline/src/prospectos/modulos.ts";
import { achicar } from "@/lib/achicar";
import { ElegirColor } from "@/components/muestra/ColorMuestra";
import type { RespuestaVista } from "@/lib/secciones";
import type { PideAyuda } from "@anonymo/pipeline";
import { Ayuda } from "./Ayuda";

type Paso = "nombre" | "contacto" | "horario" | "servicios" | "fotos" | "color" | "plan";
interface PasoVista { id: Paso; nombre: string; titulo: string; porque: string; opcional?: true; listo: boolean }
interface PlanVista { id: string; nombre: string; hace: string; precio: string; incluye: string[]; disponible: boolean; modulo: boolean; paraTi?: string }
type Borrador = { c: ContenidoMuestra; fotos: string[] };

const copia = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const linea = "shadow-[inset_0_0_0_1px_rgba(26,24,22,.16)]";
const campo = `min-h-12 w-full min-w-0 rounded-xl bg-white px-3.5 text-[16px] outline-none ${linea} focus:shadow-[inset_0_0_0_2px_#1a1816]`;
const lleno = "inline-flex min-h-12 items-center justify-center rounded-full bg-tinta px-6 text-[15px] font-medium text-white transition disabled:opacity-50";
const borde = `inline-flex min-h-12 items-center justify-center rounded-full bg-white px-5 text-[15px] ${linea} transition hover:shadow-[inset_0_0_0_1px_#1a1816] disabled:opacity-50`;
const chico = `inline-flex min-h-11 items-center justify-center rounded-full bg-white px-4 text-[14px] ${linea} disabled:opacity-40`;
/** A qué parte de su web lleva cada paso, para que la vea cambiar. La primera que exista en su plantilla. */
const DONDE: Record<Paso, string[]> = { nombre: ["portada"], contacto: ["ubicacion", "cierre"], horario: ["ubicacion"], servicios: ["servicios", "carta"], fotos: ["galeria", "portada"], color: ["portada"], plan: ["turnos", "catalogo-pedido", "cotizador", "portada"] };

/** Cambia de lugar un servicio con su detalle (sistema/255). */
function mover(c: { servicios: string[]; detalles: string[] }, de: number, a: number) {
  if (a < 0 || a >= c.servicios.length) return;
  while (c.detalles.length < c.servicios.length) c.detalles.push("");
  const [s0] = c.servicios.splice(de, 1); c.servicios.splice(a, 0, s0!);
  const [d0] = c.detalles.splice(de, 1); c.detalles.splice(a, 0, d0!);
}

export function Recorrido({ id, t, inicial, pasos: pasosIniciales, plan: planInicial, planes, direccion, transferencia, esperaPago, editar, ayuda }: {
  id: string; t: string; inicial: WebPlantilla; pasos: PasoVista[]; plan: string; planes: PlanVista[];
  /** La ayuda (sistema/244), a la mano en toda la guía. */
  ayuda: { trae: Record<PideAyuda, boolean>; viene: Record<PideAyuda, string> };
  /** Dónde va a quedar: «nombre.unmake.studio». */
  direccion: string;
  transferencia?: string; esperaPago: boolean;
  /** El editor completo, para quien quiere cambiar más. */
  editar: string;
}) {
  const [pasos, setPasos] = useState(pasosIniciales);
  const [b, setB] = useState<Borrador>(() => ({ c: copia(inicial.contenido), fotos: [...inicial.fotos] }));
  const primero = pasosIniciales.find((p) => !p.listo)?.id ?? "plan";
  const [actual, setActual] = useState<Paso>(primero);
  const [plan, setPlan] = useState(planInicial);
  const [ocupado, setOcupado] = useState("");
  const [error, setError] = useState("");
  const [guardado, setGuardado] = useState("");
  const [espera, setEspera] = useState(esperaPago);
  const [secciones, setSecciones] = useState<string[]>([]);
  const marco = useRef<HTMLIFrameElement>(null);
  const arriba = useRef<HTMLDivElement>(null);
  const archivo = useRef<HTMLInputElement>(null);
  const fotosEntrada = useRef<HTMLInputElement>(null);

  const i = pasos.findIndex((p) => p.id === actual);
  const paso = pasos[i]!;
  const hechos = pasos.filter((p) => p.listo).length;
  const elPlan = planes.find((p) => p.id === plan) ?? planes[0]!;
  // Hasta dónde puede ir: los pasos confirmados y el primero que falta.
  const tope = pasos.findIndex((p) => !p.listo);
  const puedeIr = (k: number) => tope === -1 || k <= tope;
  const faltan = pasos.filter((p) => p.id !== "plan" && !p.listo);

  const cambiar = useCallback((f: (x: Borrador) => void) => { setB((v) => { const n = copia(v); f(n); return n; }); setError(""); setGuardado(""); }, []);

  // Su web al lado: se le manda el borrador cada vez que cambia. El módulo se ve solo si el plan elegido lo trae.
  const mandar = useCallback(() => {
    // Las clases y el catálogo siguen a los servicios también en la vista, antes de guardar (sistema/255).
    const c = { ...b.c, hoy: hoySegun(b.c.horario), ...(elPlan.modulo ? { modulos: seguirServicios(b.c.modulos, inicial.contenido.servicios, b.c.servicios.filter((x) => x.trim()), b.c.detalles) } : { modulos: undefined }) };
    marco.current?.contentWindow?.postMessage({ tipo: "web", c, fotos: b.fotos, creditos: inicial.creditos ?? [], aviso: inicial.aviso }, location.origin);
  }, [b, elPlan.modulo, inicial.creditos, inicial.aviso, inicial.contenido.servicios]);
  useEffect(() => { mandar(); }, [mandar]);
  useEffect(() => {
    const f = (e: MessageEvent<RespuestaVista>) => {
      if (e.origin !== location.origin || e.source !== marco.current?.contentWindow) return;
      if (e.data?.tipo === "lista-vacia") mandar();
      if (e.data?.tipo === "lista") setSecciones(e.data.secciones.map((s) => s.id));
    };
    addEventListener("message", f);
    return () => removeEventListener("message", f);
  }, [mandar]);
  // La vista previa va a la parte de su web que toca este paso.
  useEffect(() => {
    const donde = DONDE[actual].find((x) => secciones.some((s) => s === x || s.replace(/-\d+$/, "") === x));
    const real = donde ? secciones.find((s) => s === donde || s.replace(/-\d+$/, "") === donde) : undefined;
    marco.current?.contentWindow?.postMessage({ tipo: "senalar", id: real ?? null }, location.origin);
  }, [actual, secciones]);

  const ir = (p: Paso) => { setActual(p); setError(""); setGuardado(""); arriba.current?.scrollIntoView({ block: "start" }); };

  const pedir = async (cuerpo: Record<string, unknown>) => {
    const r = await fetch(`/portal/${encodeURIComponent(id)}/mi-web/cambiar`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ t, ...cuerpo }) });
    const j = (await r.json().catch(() => ({}))) as { error?: string; plantilla?: WebPlantilla; recorrido?: { pasos: PasoVista[] }; plan?: string };
    if (!r.ok || j.error) throw new Error(j.error ?? "No se pudo guardar. Vuelve a intentarlo.");
    return j;
  };

  /** Lo que manda cada paso: siempre lo suyo, aunque no lo haya tocado (así un dato de ejemplo queda confirmado). */
  const deEstePaso = (): Record<string, unknown> => {
    const c = b.c;
    if (actual === "nombre") return { nombre: c.nombre, bajada: c.bajada };
    if (actual === "contacto") return { telefono: c.telefono ?? "", direccion: c.direccion };
    if (actual === "horario") return { horario: c.horario };
    if (actual === "servicios") return { servicios: c.servicios.map((s, k) => ({ nombre: s, detalle: c.detalles[k] ?? "" })) };
    if (actual === "fotos") return { fotos: b.fotos };
    if (actual === "color") return { color: c.color ?? null };
    return {};
  };

  async function seguir() {
    if (ocupado) return;
    setOcupado("guardar"); setError("");
    try {
      const j = await pedir({ accion: "paso", paso: actual, cambios: deEstePaso() });
      if (j.plantilla) setB({ c: copia(j.plantilla.contenido), fotos: [...j.plantilla.fotos] });
      const nuevos = j.recorrido?.pasos ?? pasos;
      setPasos(nuevos);
      const sigue = nuevos[i + 1]?.id ?? "plan";
      setActual(sigue);
      setGuardado(`${paso.nombre}: guardado.`);
      arriba.current?.scrollIntoView({ block: "start" });
    } catch (e) { setError((e as Error).message); }
    finally { setOcupado(""); }
  }

  async function elegirPlan(k: string) {
    if (ocupado || k === plan) return;
    setOcupado(`plan:${k}`); setError(""); setGuardado("");
    try { const j = await pedir({ accion: "plan", plan: k }); setPlan(j.plan ?? k); }
    catch (e) { setError((e as Error).message); }
    finally { setOcupado(""); }
  }

  async function subirFotos(l: FileList | null) {
    const lista = Array.from(l ?? []).filter((f) => f.type.startsWith("image/")).slice(0, 6);
    if (!lista.length || ocupado) return;
    setError("");
    try {
      for (let k = 0; k < lista.length; k++) {
        setOcupado(`Subiendo foto ${k + 1} de ${lista.length}…`);
        const r = await fetch(`/portal/${encodeURIComponent(id)}/mi-web/cambiar?foto=1&t=${encodeURIComponent(t)}`, { method: "POST", headers: { "content-type": "image/jpeg" }, body: await achicar(lista[k]!) });
        const j = (await r.json().catch(() => ({}))) as { nombre?: string; error?: string };
        if (!r.ok || !j.nombre) throw new Error(j.error ?? "No se pudo subir la foto. Vuelve a intentarlo.");
        const url = `/w/${id}/img/${j.nombre}`;
        // Las suyas van primero; con 12, sale la última de ejemplo.
        cambiar((x) => { if (x.fotos.includes(url)) return; x.fotos.splice(k, 0, url); if (x.fotos.length > 12) { const q = x.fotos.findLastIndex((f) => !f.startsWith(`/w/${id}/img/`)); x.fotos.splice(q >= 0 ? q : 12, 1); } });
      }
    } catch (e) { setError((e as Error).message); }
    finally { setOcupado(""); if (fotosEntrada.current) fotosEntrada.current.value = ""; }
  }

  async function subirComprobante(f: File) {
    if (ocupado) return;
    setOcupado("comprobante"); setError(""); setGuardado("");
    try {
      const r = await fetch(`/portal/${encodeURIComponent(id)}/mi-web/comprobante?t=${encodeURIComponent(t)}`, { method: "POST", headers: { "content-type": f.type || "application/octet-stream" }, body: f });
      const j = (await r.json().catch(() => ({}))) as { error?: string };
      if (!r.ok) throw new Error(j.error ?? "No se pudo subir. Vuelve a intentarlo.");
      setEspera(true);
      setPasos((v) => v.map((p) => (p.id === "plan" ? { ...p, listo: true } : p)));
      arriba.current?.scrollIntoView({ block: "start" });
    } catch (e) { setError((e as Error).message); }
    finally { setOcupado(""); if (archivo.current) archivo.current.value = ""; }
  }

  const suyas = useMemo(() => b.fotos.filter((f) => f.startsWith(`/w/${id}/img/`)).length, [b.fotos, id]);
  const trabajando = !!ocupado;

  return (
    <div className="min-h-dvh bg-[#f6f3ee] text-tinta" data-recorrido data-paso={actual}>
      {/* Arriba: en qué paso va. Fijo y bajo, para que no empuje nada. */}
      <header className="sticky top-0 z-30 border-b border-borde bg-[#fbfaf7]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1120px] items-center gap-4 px-4 py-3 md:px-10">
          <p className="min-w-0 flex-1 truncate text-[15px] font-medium">{b.c.nombre || "Tu web"}</p>
          <p className="shrink-0 text-[13px] tabular-nums text-medio" data-avance>{espera ? "Lista" : `Paso ${i + 1} de ${pasos.length}`}</p>
          <Ayuda id={id} t={t} {...ayuda} guia alPaso={(x) => {
              // Va al paso si ya puede; si todavía no llega, al que le toca. «Publicar» siempre abre: ahí dice qué falta.
              const k = pasos.findIndex((p) => p.id === x);
              if (k < 0) return;
              if (espera) setEspera(false);
              ir(x === "plan" || puedeIr(k) ? (x as Paso) : pasos[tope]!.id);
            }}
            className="inline-flex min-h-10 shrink-0 items-center rounded-full bg-white px-3.5 text-[13px] shadow-[0_0_0_1px_rgba(26,24,22,.12)]" />
        </div>
        <ol aria-label="Pasos de tu guía" className="mx-auto grid max-w-[1120px] gap-1 px-4 pb-3 md:px-10" style={{ gridTemplateColumns: `repeat(${pasos.length}, minmax(0, 1fr))` }}>
          {pasos.map((p, k) => (
            <li key={p.id}>
              <button type="button" disabled={!puedeIr(k) || trabajando} onClick={() => ir(p.id)} aria-current={p.id === actual ? "step" : undefined} data-ir-paso={p.id} data-listo={p.listo ? "si" : "no"}
                className="group block w-full text-left disabled:cursor-default">
                <span aria-hidden className={`block h-1.5 rounded-full transition ${p.listo ? "bg-tinta" : p.id === actual ? "bg-tinta/45" : "bg-[#e2dcd1]"}`} />
                <span className={`mt-1.5 hidden truncate text-[12px] md:block ${p.id === actual ? "font-medium text-tinta" : p.listo ? "text-medio group-hover:text-tinta" : "text-suave"}`}>{p.nombre}</span>
              </button>
            </li>
          ))}
        </ol>
      </header>

      <div ref={arriba} className="mx-auto grid max-w-[1120px] scroll-mt-24 gap-8 px-4 py-6 md:grid-cols-[minmax(0,1fr)_300px] md:gap-12 md:px-10 md:py-10">
        <section aria-label={paso.titulo} className="min-w-0">
          {guardado && <p role="status" className="mb-4 rounded-xl bg-[#e6f6ee] px-4 py-3 text-[14px] text-[#17714a]">{guardado}</p>}

          {espera ? (
            /* Ya pagó: solo falta que se confirme la transferencia. */
            <div data-espera-pago>
              <h1 className="text-[clamp(28px,4vw,40px)] font-medium leading-[1.1] tracking-[-0.015em]">Tu web está lista.</h1>
              <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-medio">Recibimos tu comprobante. Apenas confirmemos la transferencia, tu web sale en línea en <span className="whitespace-nowrap font-medium text-tinta">{direccion}</span> y te avisamos por WhatsApp. Suele tomar menos de un día.</p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link href={editar} data-seguir-editando className={lleno}>Seguir mejorando mi web</Link>
                <button type="button" onClick={() => { setEspera(false); ir("nombre"); }} className={borde}>Repasar mis pasos</button>
              </div>
            </div>
          ) : (
            <>
              <h1 className="text-[clamp(28px,4vw,40px)] font-medium leading-[1.1] tracking-[-0.015em]">{paso.titulo}</h1>
              <p className="mt-2.5 max-w-xl text-[15px] leading-relaxed text-medio">{paso.porque}</p>

              <div className="mt-6 grid max-w-xl gap-4">
                {actual === "nombre" && (<>
                  <label className="grid gap-1.5 text-[14px] font-medium">Nombre
                    <input value={b.c.nombre} maxLength={60} autoComplete="organization" onChange={(e) => cambiar((x) => { x.c.nombre = e.target.value; })} className={campo} data-campo="nombre" />
                  </label>
                  <label className="grid gap-1.5 text-[14px] font-medium">La frase que te presenta
                    <textarea value={b.c.bajada} maxLength={160} rows={3} onChange={(e) => cambiar((x) => { x.c.bajada = e.target.value; })} className={`${campo} resize-none py-3 leading-snug`} data-campo="bajada" />
                    <span className="text-[12.5px] font-normal text-suave">Una línea: qué haces y para quién.</span>
                  </label>
                </>)}

                {actual === "contacto" && (<>
                  <label className="grid gap-1.5 text-[14px] font-medium">Tu WhatsApp
                    <input value={b.c.telefono ?? ""} maxLength={20} inputMode="tel" autoComplete="tel" placeholder="099 123 4567" onChange={(e) => cambiar((x) => { x.c.telefono = e.target.value; })} className={campo} data-campo="telefono" />
                  </label>
                  <label className="grid gap-1.5 text-[14px] font-medium">Tu dirección
                    <input value={b.c.direccion} maxLength={120} autoComplete="street-address" placeholder="Calle, número y referencia" onChange={(e) => cambiar((x) => { x.c.direccion = e.target.value; })} className={campo} data-campo="direccion" />
                    <span className="text-[12.5px] font-normal text-suave">Si atiendes a domicilio o en línea, escribe eso.</span>
                  </label>
                </>)}

                {actual === "horario" && (<>
                  {!b.c.horarioReal && <p className="rounded-xl bg-[#fff4d6] px-4 py-3 text-[14px] text-[#6b4a00]">Este horario es de ejemplo. Cámbialo por el tuyo.</p>}
                  <ul className="grid gap-2">
                    {b.c.horario.map(([d, h], k) => (
                      <li key={k} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_44px] gap-2">
                        <input value={d} maxLength={40} aria-label={`Días, fila ${k + 1}`} placeholder="Lunes a viernes" onChange={(e) => cambiar((x) => { x.c.horario[k]![0] = e.target.value; })} className={campo} data-campo={`dias-${k}`} />
                        <input value={h} maxLength={40} aria-label={`Horas, fila ${k + 1}`} placeholder="9:00 – 18:00" onChange={(e) => cambiar((x) => { x.c.horario[k]![1] = e.target.value; })} className={campo} data-campo={`horas-${k}`} />
                        <button type="button" aria-label={`Quitar la fila ${k + 1}`} onClick={() => cambiar((x) => { x.c.horario.splice(k, 1); })} className="grid h-12 w-11 place-items-center rounded-xl text-[20px] leading-none text-medio hover:bg-white">×</button>
                      </li>
                    ))}
                  </ul>
                  {b.c.horario.length < 7 && <button type="button" onClick={() => cambiar((x) => { x.c.horario.push(["", ""]); })} className={`${chico} justify-self-start`}>+ Otro día</button>}
                </>)}

                {actual === "servicios" && (<>
                  {!b.c.propia && <p className="rounded-xl bg-[#fff4d6] px-4 py-3 text-[14px] text-[#6b4a00]">Estos son de ejemplo, de negocios como el tuyo. Deja los que sí ofreces y cambia el resto.</p>}
                  <ul className="grid gap-3">
                    {b.c.servicios.map((s, k) => (
                      <li key={k} data-servicio-fila={k} className="grid grid-cols-[40px_minmax(0,1fr)_44px] gap-x-2 gap-y-1.5 rounded-2xl bg-white p-3 shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
                        {/* Subir y bajar (sistema/255): el orden de la lista es el orden en su web. */}
                        <span className="row-span-2 grid content-center gap-1">
                          <button type="button" data-subir-servicio aria-label={`Subir ${s || `el servicio ${k + 1}`}`} disabled={k === 0} onClick={() => cambiar((x) => mover(x.c, k, k - 1))} className="grid h-11 w-10 place-items-center rounded-xl text-[16px] text-medio hover:bg-[#f6f3ee] disabled:opacity-25">↑</button>
                          <button type="button" data-bajar-servicio aria-label={`Bajar ${s || `el servicio ${k + 1}`}`} disabled={k === b.c.servicios.length - 1} onClick={() => cambiar((x) => mover(x.c, k, k + 1))} className="grid h-11 w-10 place-items-center rounded-xl text-[16px] text-medio hover:bg-[#f6f3ee] disabled:opacity-25">↓</button>
                        </span>
                        <input value={s} maxLength={50} aria-label={`Servicio ${k + 1}`} placeholder="Nombre del servicio" onChange={(e) => cambiar((x) => { x.c.servicios[k] = e.target.value; })} className={`${campo} font-medium`} data-campo={`servicio-${k}`} />
                        <button type="button" aria-label={`Quitar ${s || `el servicio ${k + 1}`}`} onClick={() => cambiar((x) => { x.c.servicios.splice(k, 1); x.c.detalles.splice(k, 1); })} className="grid h-12 w-11 place-items-center rounded-xl text-[20px] leading-none text-medio hover:bg-[#f6f3ee]">×</button>
                        <input value={b.c.detalles[k] ?? ""} maxLength={140} aria-label={`Detalle o precio de ${s || `el servicio ${k + 1}`}`} placeholder="Detalle o precio (opcional)" onChange={(e) => cambiar((x) => { while (x.c.detalles.length <= k) x.c.detalles.push(""); x.c.detalles[k] = e.target.value; })} className={`${campo} col-span-2 text-[15px]`} />
                      </li>
                    ))}
                  </ul>
                  {b.c.servicios.length < 8 && <button type="button" onClick={() => cambiar((x) => { x.c.servicios.push(""); x.c.detalles.push(""); })} className={`${chico} justify-self-start`} data-otro-servicio>+ Otro servicio</button>}
                </>)}

                {actual === "fotos" && (<>
                  <input ref={fotosEntrada} type="file" accept="image/*" multiple hidden aria-label="Elegir fotos" data-subir-fotos onChange={(e) => void subirFotos(e.target.files)} />
                  <ul className="grid grid-cols-3 gap-2">
                    {b.fotos.slice(0, 9).map((f, k) => {
                      const mia = f.startsWith(`/w/${id}/img/`);
                      return (
                        <li key={f} className="relative aspect-square overflow-hidden rounded-xl bg-[#e9e4da]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={f} alt="" className="h-full w-full object-cover" loading="lazy" />
                          <span className={`absolute left-1.5 top-1.5 rounded-full px-2 py-0.5 text-[11px] ${mia ? "bg-tinta text-white" : "bg-white/90 text-medio"}`}>{k === 0 ? "Portada" : mia ? "Tuya" : "Ejemplo"}</span>
                          {b.fotos.length > 1 && <button type="button" aria-label={`Quitar la foto ${k + 1}`} onClick={() => cambiar((x) => { x.fotos.splice(k, 1); })} className="absolute right-1 top-1 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-[18px] leading-none">×</button>}
                          {/* Ordenar (sistema/255): la primera es la portada; las demás siguen ese orden en la web. */}
                          <span className="absolute inset-x-1 bottom-1 flex justify-between gap-1">
                            <button type="button" data-foto-antes aria-label={`Mover la foto ${k + 1} antes`} disabled={k === 0} onClick={() => cambiar((x) => { const [f0] = x.fotos.splice(k, 1); x.fotos.splice(k - 1, 0, f0!); })} className="grid h-9 w-9 place-items-center rounded-full bg-white/90 text-[15px] leading-none disabled:opacity-0">←</button>
                            {k > 0 && <button type="button" data-foto-portada onClick={() => cambiar((x) => { const [f0] = x.fotos.splice(k, 1); x.fotos.unshift(f0!); })} className="min-h-9 rounded-full bg-white/90 px-2.5 text-[11.5px] leading-none">Portada</button>}
                            <button type="button" data-foto-despues aria-label={`Mover la foto ${k + 1} después`} disabled={k >= Math.min(b.fotos.length, 9) - 1} onClick={() => cambiar((x) => { const [f0] = x.fotos.splice(k, 1); x.fotos.splice(k + 1, 0, f0!); })} className="grid h-9 w-9 place-items-center rounded-full bg-white/90 text-[15px] leading-none disabled:opacity-0">→</button>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <button type="button" disabled={trabajando} onClick={() => fotosEntrada.current?.click()} className={`${borde} justify-self-start`}>{ocupado.startsWith("Subiendo") ? ocupado : suyas ? "Subir más fotos" : "Subir mis fotos"}</button>
                </>)}

                {actual === "color" && (
                  <div className="rounded-2xl bg-white p-4 shadow-[0_0_0_1px_rgba(26,24,22,.06)]" data-elegir-color>
                    <ElegirColor elegido={b.c.color ?? null} elegir={(v) => cambiar((x) => { x.c.color = v ?? undefined; x.c.paleta = paletaMuestra(x.c.plantilla, x.c.tono, v ?? undefined); })} />
                  </div>
                )}

                {actual === "plan" && (
                  faltan.length ? (
                    <div className="rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)]" data-faltan-pasos>
                      <p className="text-[15px]">Antes de publicar te falta confirmar: <span className="font-medium">{faltan.map((p) => p.nombre.toLowerCase()).join(", ")}</span>.</p>
                      <button type="button" onClick={() => ir(faltan[0]!.id)} className={`${lleno} mt-4`}>Ir a {faltan[0]!.nombre.toLowerCase()}</button>
                    </div>
                  ) : (<>
                    <ul className="grid gap-2" role="radiogroup" aria-label="Tu plan">
                      {planes.map((p) => {
                        const mio = p.id === plan;
                        return (
                          <li key={p.id}>
                            <button type="button" role="radio" aria-checked={mio} disabled={!p.disponible || trabajando} onClick={() => void elegirPlan(p.id)} data-plan={p.id} data-elegido={mio ? "si" : "no"}
                              className={`grid w-full grid-cols-[22px_minmax(0,1fr)_auto] items-start gap-x-3 rounded-2xl bg-white p-4 text-left transition ${mio ? "shadow-[0_0_0_2px_#1a1816]" : "shadow-[0_0_0_1px_rgba(26,24,22,.08)] hover:shadow-[0_0_0_1px_rgba(26,24,22,.3)]"} ${p.disponible ? "" : "opacity-55"}`}>
                              <span aria-hidden className={`mt-1 grid h-[22px] w-[22px] place-items-center rounded-full ${mio ? "bg-tinta" : "shadow-[inset_0_0_0_1.5px_rgba(26,24,22,.35)]"}`}>{mio && <i className="block h-2 w-2 rounded-full bg-white" />}</span>
                              <span className="min-w-0">
                                <span className="block text-[17px] font-medium leading-tight">{p.nombre} <span className="font-normal text-medio">· tu web {p.hace}</span></span>
                                <span className="mt-1 block text-[13.5px] leading-snug text-medio">{p.disponible ? (p.paraTi ?? p.incluye.slice(0, 2).join(" · ")) : `Disponible pronto. ${p.paraTi ?? ""}`}</span>
                              </span>
                              <span className="shrink-0 text-right"><span className="block text-[17px] font-medium tabular-nums">USD {p.precio}</span><span className="block text-[11.5px] text-suave">al mes, con IVA</span></span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>

                    <div className="rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)]" data-primer-mes>
                      <p className="text-[14px] text-medio">Tu primer mes · plan {elPlan.nombre}</p>
                      <p className="mt-1 text-[34px] font-medium leading-none tabular-nums">USD {elPlan.precio}</p>
                      <p className="mt-1.5 text-[12.5px] text-suave">Con IVA, por transferencia. Después, el mismo día de cada mes.</p>
                      {transferencia ? <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#f7f4ef] p-3.5 font-mono text-[13px] leading-relaxed">{transferencia}</pre> : <p className="mt-4 text-[14px] text-medio">Escríbenos y te mandamos los datos de la cuenta.</p>}
                      <input ref={archivo} type="file" accept="image/*,application/pdf" className="sr-only" id="comprobante-primer-mes" data-subir-comprobante onChange={(e) => { const f = e.target.files?.[0]; if (f) void subirComprobante(f); }} />
                      <label htmlFor="comprobante-primer-mes" aria-disabled={trabajando} className={`${lleno} mt-4 w-full cursor-pointer sm:w-auto ${trabajando ? "pointer-events-none opacity-50" : ""}`}>{ocupado === "comprobante" ? "Subiendo…" : "Ya transferí: subir comprobante"}</label>
                      <p className="mt-3 text-[13px] leading-snug text-medio">Tu web sale en <span className="font-medium text-tinta">{direccion}</span> cuando confirmemos el pago. Sin permanencia.</p>
                    </div>
                  </>)
                )}
              </div>

              {error && <p role="alert" className="mt-4 max-w-xl rounded-xl bg-[#fde8e4] px-4 py-3 text-[14px] text-[#8a1c0c]">{error}</p>}

              {/* Un solo botón por paso. En el último, el botón es subir el comprobante. */}
              {actual !== "plan" && (
                <div className="mt-6 flex max-w-xl flex-wrap items-center gap-2">
                  <button type="button" onClick={() => void seguir()} disabled={trabajando} data-seguir className={lleno}>{ocupado === "guardar" ? "Guardando…" : paso.opcional && paso.id === "fotos" && !suyas ? "Dejar estas por ahora" : "Guardar y seguir"}</button>
                  {i > 0 && <button type="button" onClick={() => ir(pasos[i - 1]!.id)} disabled={trabajando} className={borde}>Atrás</button>}
                </div>
              )}
              {actual === "plan" && !faltan.length && (
                <div className="mt-6 flex max-w-xl flex-wrap items-center gap-2">
                  <button type="button" onClick={() => ir(pasos[i - 1]!.id)} disabled={trabajando} className={borde}>Atrás</button>
                  <Link href={editar} className={borde} data-editor-completo>Cambiar más cosas de mi web</Link>
                </div>
              )}
            </>
          )}
        </section>

        {/* Su web, en un celular: cambia mientras escribe. En la computadora queda fija a la derecha. */}
        <aside aria-label="Así va quedando tu web" className="md:sticky md:top-28 md:self-start">
          <p className="mb-3 text-[13px] text-medio md:text-center">Así va quedando</p>
          <div className="mx-auto h-[563px] w-[260px] overflow-hidden rounded-[34px] bg-[#1c1a19] p-[8px] shadow-[0_24px_60px_-28px_rgba(26,24,22,.55)] md:h-[650px] md:w-[300px]">
            <div className="relative h-full w-full overflow-hidden rounded-[27px] bg-white">
              <iframe ref={marco} src="/web/vista-previa" title="Tu web" onLoad={mandar} data-vista-recorrido className="absolute left-0 top-0 h-[874px] w-[390px] origin-top-left scale-[.626] border-0 md:scale-[.728]" />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
