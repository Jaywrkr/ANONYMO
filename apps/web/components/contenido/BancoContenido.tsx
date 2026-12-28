"use client";

// El banco de contenido del cliente (sistema/228): sus piezas dibujadas con sus colores y su letra.
// En su panel: elige una, guarda la imagen, copia el texto y marca «Ya la publiqué».
// En el estudio (estudio = true): la misma vista, y cada pieza se corrige o se quita.
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { PielContenido, PiezaContenido, PlantillaMuestra } from "@anonymo/pipeline";
import { LETRAS } from "@/lib/letra-plantilla";
import { ALTO, ANCHO, dibujarPieza, laminasDe, letrasListas, NOMBRE_FORMA, type MarcaPieza } from "./dibujar";

export interface MarcaBanco { nombre: string; direccion: string; plantilla: PlantillaMuestra; pieles: [PielContenido, PielContenido, PielContenido] }

/** Carga la letra de su plantilla una vez y avisa cuando ya se puede dibujar con ella. */
export function useMarcaPieza(marca: MarcaBanco): { m: MarcaPieza; lista: boolean } {
  const letra = LETRAS[marca.plantilla] ?? LETRAS.sonrisa;
  const m = useMemo<MarcaPieza>(() => ({ nombre: marca.nombre, direccion: marca.direccion, pieles: marca.pieles, letra }), [marca.nombre, marca.direccion, marca.pieles, letra]);
  const [lista, setLista] = useState(false);
  useEffect(() => {
    let vivo = true;
    // Si la letra tarda o falla, igual se dibuja (con la de reserva): nunca se queda en blanco.
    const tope = setTimeout(() => vivo && setLista(true), 4000);
    void letra.cargar().then(() => letrasListas(letra)).catch(() => undefined).then(() => { if (vivo) { clearTimeout(tope); setLista(true); } });
    return () => { vivo = false; clearTimeout(tope); };
  }, [letra]);
  return { m, lista };
}

// Las fotos se cargan una sola vez por dirección y se comparten entre miniaturas, vista grande y descarga.
const FOTOS = new Map<string, Promise<HTMLImageElement | undefined>>();
function cargarFoto(src?: string): Promise<HTMLImageElement | undefined> {
  if (!src) return Promise.resolve(undefined);
  let p = FOTOS.get(src);
  if (!p) {
    p = new Promise((ok) => { const img = new Image(); img.decoding = "async"; img.onload = () => ok(img); img.onerror = () => ok(undefined); img.src = src; });
    FOTOS.set(src, p);
  }
  return p;
}

/** Una pieza dibujada. `ancho` es el tamaño real del lienzo: 540 para la miniatura, 1080 para la que se guarda. */
export function Lienzo({ pieza, m, lista, ancho = 540, lamina = 0, className = "" }: { pieza: PiezaContenido; m: MarcaPieza; lista: boolean; ancho?: number; lamina?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [dibujado, setDibujado] = useState(false);
  useEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c || !lista) return;
    let vivo = true;
    void cargarFoto(pieza.foto).then((foto) => {
      if (!vivo) return;
      c.setTransform(ancho / ANCHO, 0, 0, ancho / ANCHO, 0, 0);
      dibujarPieza(c, pieza, m, lamina, foto);
      setDibujado(true);
    });
    return () => { vivo = false; };
  }, [pieza, m, lista, ancho, lamina]);
  return <canvas ref={ref} width={ancho} height={(ancho * ALTO) / ANCHO} data-lienzo={lista && dibujado ? "listo" : "cargando"} data-con-foto={pieza.foto ? "" : undefined} aria-label={pieza.titular} role="img" style={{ background: m.pieles[pieza.piel]?.fondo }} className={`block aspect-[4/5] w-full ${className}`} />;
}

/** Las imágenes a tamaño completo, listas para guardar: una por lámina. */
async function imagenesDe(pieza: PiezaContenido, m: MarcaPieza): Promise<Blob[]> {
  await letrasListas(m.letra);
  const foto = await cargarFoto(pieza.foto);
  const out: Blob[] = [];
  for (let i = 0; i < laminasDe(pieza); i++) {
    const lienzo = document.createElement("canvas");
    lienzo.width = ANCHO; lienzo.height = ALTO;
    dibujarPieza(lienzo.getContext("2d")!, pieza, m, i, foto);
    out.push(await new Promise<Blob>((ok, mal) => lienzo.toBlob((b) => (b ? ok(b) : mal(new Error("No se pudo crear la imagen."))), "image/png")));
  }
  return out;
}
/** Achica una foto del celular antes de subirla (lado mayor 1600) y la endereza según cómo se tomó. */
async function prepararFoto(f: File): Promise<Blob> {
  const bm = await createImageBitmap(f, { imageOrientation: "from-image" });
  const e = Math.min(1, 1600 / Math.max(bm.width, bm.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(bm.width * e); lienzo.height = Math.round(bm.height * e);
  lienzo.getContext("2d")!.drawImage(bm, 0, 0, lienzo.width, lienzo.height);
  bm.close();
  return new Promise((ok, mal) => lienzo.toBlob((b) => (b ? ok(b) : mal(new Error("No se pudo leer esa foto."))), "image/jpeg", 0.86));
}
const nombreArchivo = (p: PiezaContenido) => `${p.titular.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "pieza"}.png`;

const boton = "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 text-[15px] disabled:opacity-50";

export function BancoContenido({ id, t, inicial, fotos: fotosIniciales = [], marca, estudio = false }: { id: string; t?: string; inicial: PiezaContenido[]; fotos?: string[]; marca: MarcaBanco; estudio?: boolean }) {
  const { m, lista } = useMarcaPieza(marca);
  const [piezas, setPiezas] = useState(inicial);
  useEffect(() => setPiezas(inicial), [inicial]);
  const [fotos, setFotos] = useState(fotosIniciales);
  useEffect(() => setFotos(fotosIniciales), [fotosIniciales]);
  const elegir = useRef<HTMLInputElement>(null);
  const [tema, setTema] = useState("");
  const [abierta, setAbierta] = useState("");
  const [ocupado, setOcupado] = useState("");
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  const temas = useMemo(() => [...new Set(piezas.map((p) => p.tema))], [piezas]);
  const publicadas = piezas.filter((p) => p.publicada).length;
  const visibles = piezas.filter((p) => (tema === "·publicadas" ? p.publicada : tema === "·faltan" ? !p.publicada : !tema || p.tema === tema));
  const pieza = piezas.find((p) => p.id === abierta);

  // Con una pieza abierta, la página de atrás no se mueve y Escape la cierra.
  useEffect(() => {
    if (!pieza) return;
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") setAbierta(""); };
    window.addEventListener("keydown", tecla);
    return () => { document.body.style.overflow = antes; window.removeEventListener("keydown", tecla); };
  }, [pieza]);

  async function guardarImagen(p: PiezaContenido) {
    if (ocupado) return;
    setOcupado("imagen"); setAviso(null);
    try {
      const base = nombreArchivo(p).replace(/\.png$/, "");
      const blobs = await imagenesDe(p, m);
      const archivos = blobs.map((b, i) => new File([b], blobs.length > 1 ? `${base}-${i + 1}.png` : `${base}.png`, { type: "image/png" }));
      const varias = archivos.length > 1;
      // En el celular se abre la hoja de compartir («Guardar imagen»); en la computadora se descargan.
      const tactil = window.matchMedia("(pointer: coarse)").matches;
      if (tactil && navigator.canShare?.({ files: archivos })) {
        try { await navigator.share({ files: archivos }); setAviso({ ok: true, texto: varias ? `Listo. Si elegiste «Guardar ${archivos.length} imágenes», ya están en tus fotos, en orden.` : "Listo. Si elegiste «Guardar imagen», ya está en tus fotos." }); }
        catch (e) { if ((e as Error).name !== "AbortError") throw e; }
      } else {
        for (const archivo of archivos) {
          const url = URL.createObjectURL(archivo);
          const a = Object.assign(document.createElement("a"), { href: url, download: archivo.name });
          document.body.append(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          if (varias) await new Promise((ok) => setTimeout(ok, 350));
        }
        setAviso({ ok: true, texto: varias ? `${archivos.length} imágenes descargadas, numeradas en orden.` : "Imagen descargada." });
      }
    } catch { setAviso({ ok: false, texto: "No se pudo guardar la imagen. Vuelve a intentarlo." }); }
    finally { setOcupado(""); }
  }
  const pedir = async (cuerpo: Record<string, unknown>) => {
    const r = await fetch(`/portal/${encodeURIComponent(id)}/mi-web/cambiar`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...(t ? { t } : {}), ...cuerpo }) });
    const j = (await r.json().catch(() => ({}))) as { piezas?: PiezaContenido[]; fotos?: string[]; error?: string };
    if (!r.ok || !j.piezas) throw new Error(j.error ?? "No se pudo guardar. Vuelve a intentarlo.");
    setPiezas(j.piezas);
    if (j.fotos) setFotos(j.fotos);
    return j;
  };
  async function subirFotos(lista: FileList | null) {
    if (!lista?.length || ocupado) return;
    setOcupado("fotos"); setAviso(null);
    let bien = 0, error = "";
    for (const f of [...lista].slice(0, 10)) {
      try {
        const r = await fetch(`/portal/${encodeURIComponent(id)}/mi-web/cambiar?foto=1${t ? `&t=${encodeURIComponent(t)}` : ""}`, { method: "POST", headers: { "content-type": "image/jpeg" }, body: await prepararFoto(f) });
        const j = (await r.json().catch(() => ({}))) as { nombre?: string; error?: string };
        if (!r.ok || !j.nombre) throw new Error(j.error ?? "No se pudo subir.");
        await pedir({ accion: "foto-contenido", nombre: j.nombre });
        bien++;
      } catch (e) { error = (e as Error).message; }
    }
    if (elegir.current) elegir.current.value = "";
    setAviso(bien ? { ok: true, texto: `${bien === 1 ? "Foto subida" : `${bien} fotos subidas`}: ya ${bien === 1 ? "está" : "están"} en tus portadas.${error ? ` Una no entró: ${error}` : ""}` } : { ok: false, texto: error || "No se pudo subir. Vuelve a intentarlo." });
    setOcupado("");
  }
  async function quitarFoto(foto: string) {
    if (ocupado) return;
    setOcupado("fotos"); setAviso(null);
    try { await pedir({ accion: "quitar-foto-contenido", foto }); setAviso({ ok: true, texto: "Foto quitada." }); }
    catch (e) { setAviso({ ok: false, texto: (e as Error).message }); }
    finally { setOcupado(""); }
  }
  async function copiar(p: PiezaContenido) {
    try { await navigator.clipboard.writeText(p.texto); setAviso({ ok: true, texto: "Texto copiado: pégalo al publicar." }); }
    catch { setAviso({ ok: false, texto: "No se pudo copiar. Mantén presionado el texto y cópialo." }); }
  }
  async function publicar(p: PiezaContenido, si: boolean) {
    if (ocupado) return;
    setOcupado("publicar"); setAviso(null);
    try {
      await pedir({ accion: "publicada", pieza: p.id, si });
      // Al marcarla, la pieza se cierra sola y el aviso queda arriba del banco.
      if (si) { setAbierta(""); setAviso({ ok: true, texto: "Anotada como publicada." }); }
      else setAviso({ ok: true, texto: "Le quitamos la marca." });
    } catch (e) { setAviso({ ok: false, texto: (e as Error).message }); }
    finally { setOcupado(""); }
  }

  const ficha = (clave: string, nombre: string, n: number) => (
    <button key={clave} type="button" onClick={() => setTema(clave)} aria-pressed={tema === clave} data-tema={clave || "todas"}
      className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[13.5px] transition ${tema === clave ? "bg-tinta text-white" : "bg-white text-medio shadow-[inset_0_0_0_1px_rgba(26,24,22,.1)] hover:text-tinta"}`}>
      {nombre}<span className={`tabular-nums ${tema === clave ? "text-white/60" : "text-suave"}`}>{n}</span>
    </button>
  );

  return (
    <div data-banco-contenido className="grid gap-5">
      {/* Cuánto lleva publicado: una barra, no un párrafo. */}
      {!estudio && (
        <div data-avance-contenido className="rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_rgba(26,24,22,.06)]">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-[15px] font-medium">{publicadas ? `Publicaste ${publicadas} de ${piezas.length}` : `${piezas.length} piezas listas para publicar`}</p>
            <p className="text-[13px] text-suave">Dos o tres por semana alcanza</p>
          </div>
          <div aria-hidden className="mt-3 h-2 overflow-hidden rounded-full bg-[#efeae2]"><div className="h-full rounded-full bg-tinta transition-[width] duration-500" style={{ width: `${Math.max(publicadas ? 4 : 0, (publicadas / Math.max(1, piezas.length)) * 100)}%` }} /></div>
        </div>
      )}
      {aviso && !pieza && <p role="status" className={`text-[14px] ${aviso.ok ? "text-[#17714a]" : "text-[#a33a0b]"}`}>{aviso.texto}</p>}

      {/* Su material: las fotos reales del negocio. Las portadas las llevan arriba. */}
      <div data-fotos-contenido className="rounded-[20px] bg-white p-4 shadow-[0_0_0_1px_rgba(26,24,22,.06)] md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[15px] font-medium">{estudio ? "Sus fotos" : "Tus fotos"} <span className="tabular-nums text-suave">{fotos.length || ""}</span></p>
            <p className="text-[13px] text-medio">{fotos.length ? "Van en las portadas. Mientras más reales, mejor se ve." : "Sube fotos reales del lugar, del equipo y del trabajo: las portadas salen con ellas."}</p>
          </div>
          <input ref={elegir} type="file" accept="image/jpeg,image/png,image/webp,image/heic" multiple hidden data-elegir-fotos onChange={(e) => void subirFotos(e.target.files)} />
          <button type="button" onClick={() => elegir.current?.click()} disabled={!!ocupado} data-subir-fotos className="inline-flex min-h-11 items-center rounded-full bg-tinta px-5 text-[14px] font-medium text-white disabled:opacity-50">{ocupado === "fotos" ? "Subiendo…" : "Subir fotos"}</button>
        </div>
        {fotos.length > 0 && (
          <ul className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]">
            {fotos.map((f) => (
              <li key={f} className="relative shrink-0" data-foto-contenido>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f} alt="" loading="lazy" className="h-20 w-20 rounded-[10px] object-cover" />
                <button type="button" onClick={() => void quitarFoto(f)} disabled={!!ocupado} aria-label="Quitar esta foto" data-quitar-foto className="absolute -right-1 -top-1 grid h-7 w-7 place-items-center rounded-full bg-white text-[15px] leading-none shadow-[0_0_0_1px_rgba(26,24,22,.14)] disabled:opacity-50">×</button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Sus temas: se desliza de lado en el celular, sin empujar nada hacia abajo. */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden" aria-label="Temas">
        {ficha("", "Todas", piezas.length)}
        {temas.map((x) => ficha(x, x, piezas.filter((p) => p.tema === x).length))}
        {!estudio && publicadas > 0 && ficha("·faltan", "Por publicar", piezas.length - publicadas)}
        {!estudio && publicadas > 0 && ficha("·publicadas", "Publicadas", publicadas)}
      </div>

      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4">
        {visibles.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => { setAviso(null); setAbierta(p.id); }} data-pieza={p.id} data-formato={p.formato} aria-label={`${NOMBRE_FORMA[p.formato]}: ${p.titular}`}
              className="group relative block w-full overflow-hidden rounded-[14px] text-left shadow-[0_0_0_1px_rgba(26,24,22,.08)] transition hover:shadow-[0_0_0_1px_rgba(26,24,22,.2),0_10px_30px_-18px_rgba(26,24,22,.5)]">
              <Lienzo pieza={p} m={m} lista={lista} className={p.publicada ? "opacity-55" : ""} />
              {laminasDe(p) > 1 && <span data-carrusel className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#1a1816]/80 px-2.5 py-1 text-[12px] font-medium tabular-nums text-white"><svg aria-hidden viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={1.8}><rect x="2" y="4" width="9" height="10" rx="1.5" /><path d="M5 2h7.5A1.5 1.5 0 0 1 14 3.5V11" /></svg>{laminasDe(p)}</span>}
              {p.publicada && <span data-publicada className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[12px] font-medium text-[#17714a] shadow-sm"><svg aria-hidden viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><path d="m3 8.5 3.2 3L13 4.5" /></svg>Publicada</span>}
            </button>
          </li>
        ))}
      </ul>
      {!visibles.length && <p className="text-[14.5px] text-medio">No hay piezas aquí todavía.</p>}

      {/* La pieza abierta: en el celular ocupa la pantalla; en la computadora, un panel a la derecha. */}
      {pieza && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={pieza.titular} data-pieza-abierta={pieza.id}>
          <button type="button" aria-label="Cerrar" onClick={() => setAbierta("")} className="absolute inset-0 hidden bg-[#1a1816]/40 md:block" />
          <div className="absolute inset-0 flex flex-col bg-[#fbfaf7] md:left-auto md:w-[460px] md:shadow-[-24px_0_60px_-30px_rgba(26,24,22,.5)]">
            <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-borde px-4 pt-[env(safe-area-inset-top)]">
              <p className="min-w-0 truncate text-[14px] text-medio">{pieza.tema} · {NOMBRE_FORMA[pieza.formato]}</p>
              <button type="button" onClick={() => setAbierta("")} data-cerrar-pieza className="inline-flex min-h-10 items-center rounded-full bg-white px-4 text-[13.5px] shadow-[inset_0_0_0_1px_rgba(26,24,22,.12)]">Cerrar</button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 [scrollbar-width:thin]">
              {laminasDe(pieza) > 1 ? (<>
                {/* Carrusel: las láminas se deslizan de lado, como en Instagram. */}
                <ul data-laminas className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:thin]">
                  {Array.from({ length: laminasDe(pieza) }, (_, i) => <li key={i} className="w-[78%] max-w-[300px] shrink-0 snap-center overflow-hidden rounded-[14px] shadow-[0_0_0_1px_rgba(26,24,22,.08)]"><Lienzo pieza={pieza} m={m} lista={lista} ancho={720} lamina={i} /></li>)}
                </ul>
                <p className="mt-1 text-center text-[12.5px] text-suave">Carrusel de {laminasDe(pieza)} imágenes · desliza para verlas</p>
              </>) : (
                <div className="mx-auto max-w-[300px] overflow-hidden rounded-[14px] shadow-[0_0_0_1px_rgba(26,24,22,.08)] md:max-w-[320px]"><Lienzo pieza={pieza} m={m} lista={lista} ancho={720} /></div>
              )}
              {pieza.guia && <p data-guia className="mt-4 rounded-[12px] bg-[#fff6e3] px-4 py-3 text-[13.5px] leading-relaxed text-[#6b4a05]">{pieza.guia}</p>}
              <p className="mt-5 text-[12.5px] text-suave">Texto para acompañarla</p>
              <p data-texto-pieza className="mt-1.5 whitespace-pre-line rounded-[12px] bg-white px-4 py-3.5 text-[14.5px] leading-relaxed shadow-[0_0_0_1px_rgba(26,24,22,.06)]">{pieza.texto || "Escribe aquí con tus palabras."}</p>
              {aviso && <p role="status" className={`mt-4 text-[14px] ${aviso.ok ? "text-[#17714a]" : "text-[#a33a0b]"}`}>{aviso.texto}</p>}
            </div>
            <div className="grid shrink-0 gap-2 border-t border-borde bg-[#fbfaf7] px-5 pb-[calc(16px+env(safe-area-inset-bottom))] pt-4">
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => void guardarImagen(pieza)} disabled={!!ocupado || !lista} data-guardar-imagen className={`${boton} bg-tinta font-medium text-white`}>{ocupado === "imagen" ? "Preparando…" : laminasDe(pieza) > 1 ? `Guardar ${laminasDe(pieza)} imágenes` : "Guardar imagen"}</button>
                <button type="button" onClick={() => void copiar(pieza)} disabled={!pieza.texto} data-copiar-texto className={`${boton} bg-white shadow-[inset_0_0_0_1px_rgba(26,24,22,.14)]`}>Copiar texto</button>
              </div>
              {estudio ? (
                <Link href={`/estudio/${id}/web/contenido?pieza=${pieza.id}`} data-corregir-pieza className={`${boton} bg-white shadow-[inset_0_0_0_1px_rgba(26,24,22,.14)]`}>Corregirla o quitarla</Link>
              ) : pieza.publicada ? (
                <button type="button" onClick={() => void publicar(pieza, false)} disabled={!!ocupado} data-despublicar className={`${boton} bg-white text-medio shadow-[inset_0_0_0_1px_rgba(26,24,22,.14)]`}>{ocupado === "publicar" ? "Guardando…" : "Todavía no la publiqué"}</button>
              ) : (
                <button type="button" onClick={() => void publicar(pieza, true)} disabled={!!ocupado} data-publicar className={`${boton} bg-[#17714a] font-medium text-white`}>{ocupado === "publicar" ? "Guardando…" : "Ya la publiqué"}</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
