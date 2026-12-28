"use client";

// El detalle de un negocio en «Nuevos» (sistema/143). Antes era una pila de filas con un «Guardar» cada una;
// ahora es una hoja de dos columnas: a la izquierda su muestra (cómo se ve), a la derecha lo que le mandamos.
// Lo que se escribe se guarda junto, con una sola barra abajo; lo que cambia la muestra al tocarlo (plantilla, fotos) va al instante.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ColorAcento } from "../ColorAcento";
import type { VistaProspecto } from "@/lib/clientes";

type Cambiar = (cuerpo: Record<string, unknown>, texto: string, hecho: string) => Promise<boolean>;

const linea = "shadow-[inset_0_0_0_1px_var(--color-borde)]";
const enlace = "text-[13px] text-medio underline decoration-borde underline-offset-4 transition hover:text-tinta hover:decoration-tinta disabled:opacity-50";
const titulo = "text-[12px] text-suave";
const campo = "min-h-11 md:min-h-10 w-full min-w-0 bg-transparent text-[15px] outline-none placeholder:text-suave";

export function DetalleProspecto({ p, ocupado, nombres, cambiar, ponerFotos, copiar, copiado, borrar }: {
  p: VistaProspecto;
  ocupado: boolean;
  nombres: Record<string, string>;
  cambiar: Cambiar;
  ponerFotos: (l: FileList | null) => void;
  copiar: () => void;
  copiado: boolean;
  borrar?: () => void;
}) {
  const [mensaje, setMensaje] = useState(p.mensaje);
  const [notas, setNotas] = useState(p.notas);
  const [tinte, setTinte] = useState(p.color);
  const [alias, setAlias] = useState(p.nombreMuestra);
  const [monto, setMonto] = useState(String(p.precio));
  useEffect(() => setMensaje(p.mensaje), [p.mensaje]);
  useEffect(() => setNotas(p.notas), [p.notas]);
  useEffect(() => setTinte(p.color), [p.color]);
  useEffect(() => setAlias(p.nombreMuestra), [p.nombreMuestra]);
  useEffect(() => setMonto(String(p.precio)), [p.precio]);
  const entradaFotos = useRef<HTMLInputElement>(null);

  // Lo que cambió y todavía no se guarda. Cada uno con lo que dice al guardarse solo (los mismos textos de antes).
  const nombreLimpio = alias.trim();
  const cambios: { clave: string; nombre: string; valor: unknown; hecho: string }[] = [];
  if (nombreLimpio !== p.nombreMuestra && nombreLimpio.length >= 3) cambios.push({ clave: "alias", nombre: "el nombre", valor: nombreLimpio, hecho: `En su muestra y en los mensajes ahora es «${nombreLimpio}».` });
  if (monto && Number(monto) !== p.precio) cambios.push({ clave: "precio", nombre: "el precio", valor: Number(monto), hecho: `Su propuesta ahora dice USD ${Number(monto)} + IVA.` });
  if (tinte !== p.color) cambios.push({ clave: "color", nombre: "el color", valor: tinte, hecho: `Su muestra ahora usa ${tinte}.` });
  if (mensaje !== p.mensaje) cambios.push({ clave: "mensaje", nombre: "el mensaje", valor: mensaje, hecho: "Mensaje guardado." });
  if (notas !== p.notas) cambios.push({ clave: "notas", nombre: "las notas", valor: notas, hecho: "Notas guardadas." });
  const nombreCorto = nombreLimpio !== p.nombreMuestra && nombreLimpio.length < 3;

  function descartar() {
    setMensaje(p.mensaje); setNotas(p.notas); setTinte(p.color); setAlias(p.nombreMuestra); setMonto(String(p.precio));
  }
  function guardar() {
    if (!cambios.length || ocupado) return;
    const cuerpo = Object.fromEntries(cambios.map((c) => [c.clave, c.valor]));
    const lista = cambios.map((c) => c.nombre);
    const juntos = lista.length > 1 ? `${lista.slice(0, -1).join(", ")} y ${lista.at(-1)}` : lista[0]!;
    void cambiar(cuerpo, `Guardando ${juntos}`, cambios.length === 1 ? cambios[0]!.hecho : `Guardado: ${juntos}.`);
  }

  // La vista previa se recarga cuando cambia algo que se ve en la muestra.
  const version = [p.plantilla, p.color, p.color2, p.fotos, p.nombreMuestra, p.precio].join("|");
  const otras = Object.keys(nombres).filter((v) => !(p.opciones as string[]).includes(v));
  const origenColor = p.colorOrigen === "cliente" ? "Lo eligió el negocio en su muestra." : p.colorOrigen === "mano" ? "Puesto a mano." : p.colorOrigen === "logo" ? "Lo sacamos de su logo." : p.colorOrigen === "web" ? "Lo sacamos de su web." : "No sabemos su color: va el típico de su oficio. Si lo ves en su Instagram o su letrero, ponlo.";
  const sabemos = [p.direccion, p.telefono, p.detalleWeb].filter(Boolean) as string[];

  return (
    <div data-detalle className={`mt-4 bg-carta ${linea}`}
      onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); guardar(); } }}>
      {/* Arriba: a dónde ir. Un solo botón lleno; lo demás son enlaces. */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-borde px-4 py-3">
        {p.proyecto
          ? <Link href={p.proyecto} className="inline-flex min-h-11 md:min-h-9 items-center bg-tinta px-4 text-[13px] font-medium text-white">Ver el proyecto</Link>
          : <Link href={p.pedido} className="inline-flex min-h-11 md:min-h-9 items-center bg-tinta px-4 text-[13px] font-medium text-white">Convertir en pedido</Link>}
        <Link href={`/estudio/clientes/guia?id=${encodeURIComponent(p.id)}`} data-paso-a-paso className={enlace}>Paso a paso</Link>
        {p.ficha && <Link href={p.ficha} className={enlace}>Ficha del cliente</Link>}
        <a href={p.propuesta} target="_blank" rel="noreferrer" className={enlace}>Su propuesta ↗</a>
        {p.web && <a href={p.web} target="_blank" rel="noreferrer" className={enlace}>Su web ↗</a>}
        {p.mapa && <a href={p.mapa} target="_blank" rel="noreferrer" className={enlace}>Mapa ↗</a>}
        <span className="ml-auto text-[12px] text-suave">
          {p.vistasPropuesta ? `Abrió la propuesta ${p.vistasPropuesta === 1 ? "1 vez" : `${p.vistasPropuesta} veces`}` : "Todavía no abre la propuesta"}
          {p.seguimiento ? " · recordatorio enviado" : p.tocaSeguimiento ? " · le toca el recordatorio" : ""}
        </span>
      </div>

      <div className="grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* Izquierda: su muestra, como la va a ver. */}
        <section aria-label="Su muestra" className="grid content-start gap-5 p-4 md:border-r md:border-borde">
          <div className="hidden gap-4 md:flex">
            <a href={p.muestra} target="_blank" rel="noreferrer" aria-label="Abrir su muestra" className={`relative block h-[380px] w-[195px] shrink-0 overflow-hidden bg-white ${linea}`}>
              <iframe key={version} src={`${p.muestra}?previa=1`} title={`Muestra de ${p.nombreMuestra}`} loading="lazy" tabIndex={-1}
                className="pointer-events-none absolute left-0 top-0 h-[760px] w-[390px] origin-top-left scale-50 border-0" />
            </a>
            <div className="grid min-w-0 content-start gap-1 pt-1">
              <p className="text-[15px] font-medium leading-snug">{p.nombreMuestra}</p>
              <p className="text-[13px] text-medio">{nombres[p.plantilla] ?? p.plantilla}</p>
              <p className="text-[13px] text-medio">USD {p.precio} + IVA</p>
              <a href={p.muestra} target="_blank" rel="noreferrer" className={`${enlace} mt-2`}>Abrir completa ↗</a>
              <a href={p.adelanto} target="_blank" rel="noreferrer" data-adelanto-estrategia className={`${enlace} mt-2`}>Adelanto de estrategia ↗</a>
              {p.adelantoVistas > 0 && <p data-adelanto-visto className="mt-1 text-[12.5px] text-[#17714a]">{p.quiereEstrategia ? "Pidió la estrategia completa" : `Lo abrió ${p.adelantoVistas === 1 ? "una vez" : `${p.adelantoVistas} veces`}`}</p>}
            </div>
          </div>

          {/* Plantilla (sistema/79): las de su rubro a un toque; las demás en la lista. Cambia al instante. */}
          <div className="grid gap-2">
            <div className="flex items-baseline justify-between gap-2">
              <p className={titulo}>Plantilla{p.plantillaElegida ? "" : " · salió sola"}</p>
              <Link href="/estudio/clientes/plantillas" className={`${enlace} text-[12px]`}>Ver las 16</Link>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {p.opciones.map((v) => (
                <button key={v} type="button" data-plantilla-opcion={v} aria-pressed={p.plantilla === v} disabled={ocupado || p.plantilla === v}
                  onClick={() => void cambiar({ plantilla: v }, "Cambiando la plantilla", `Su muestra ahora es «${nombres[v] ?? v}».`)}
                  className={`min-h-11 md:min-h-9 px-3 text-[13px] transition disabled:cursor-default ${p.plantilla === v ? "bg-tinta text-white" : `bg-white ${linea} hover:shadow-[inset_0_0_0_1px_rgba(26,24,22,.45)]`}`}>
                  {nombres[v] ?? v}
                </button>
              ))}
              <select value={otras.includes(p.plantilla) ? p.plantilla : ""} disabled={ocupado} aria-label="Plantilla"
                onChange={(e) => e.target.value && void cambiar({ plantilla: e.target.value }, "Cambiando la plantilla", `Su muestra ahora es «${nombres[e.target.value] ?? e.target.value}».`)}
                className={`min-h-11 md:min-h-9 bg-white px-2 text-[13px] text-medio ${linea} ${otras.includes(p.plantilla) ? "text-tinta" : ""}`}>
                <option value="" disabled>Otra plantilla…</option>
                <optgroup label="De su rubro">{p.opciones.map((v) => <option key={v} value={v}>{nombres[v]}</option>)}</optgroup>
                <optgroup label="Otras">{otras.map((v) => <option key={v} value={v}>{nombres[v]}</option>)}</optgroup>
              </select>
            </div>
          </div>

          {/* Color (sistema/85): un cuadro que se toca. Se guarda con lo demás. */}
          <div className="grid gap-2">
            <p className={titulo}>Color de su marca</p>
            <div className="flex flex-wrap items-center gap-3">
              <label className={`relative block h-11 w-11 shrink-0 cursor-pointer ${linea}`} style={{ background: tinte }} title="Cambiar el color">
                <input type="color" aria-label="Color de su marca" value={tinte} disabled={ocupado} onChange={(e) => setTinte(e.target.value.toUpperCase())} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
              </label>
              <div className="grid min-w-0 gap-0.5">
                <span className="font-mono text-[12px] text-medio">{tinte}{tinte !== p.color && <span className="text-[#a35a00]"> · sin guardar</span>}</span>
                <span className="text-[12px] text-suave">{origenColor}</span>
              </div>
              {p.colorOrigen === "mano" && tinte === p.color && <button type="button" disabled={ocupado} onClick={() => void cambiar({ color: null }, "Volviendo al color que sale solo", "Vuelve el color que sale solo.")} className={`${enlace} text-[12px]`}>Usar el que sale solo</button>}
            </div>
          </div>

          {/* Color de acento (sistema/216): se guarda al tocarlo. */}
          <div className="grid gap-2">
            <p className={titulo}>Color de acento</p>
            <ColorAcento elegido={p.color2} actual={p.acento} variaciones={p.variaciones} disabled={ocupado}
              onElegir={(v) => void cambiar({ color2: v }, "Cambiando el color de acento", v ? `Su muestra ahora tiene el acento ${v}.` : "Su acento vuelve a salir solo.")} />
          </div>

          {/* Fotos (sistema/87): las pone el estudio; no cuenta como que el negocio las subió. */}
          <div className="grid gap-2" data-fotos>
            <p className={titulo}>Fotos de su muestra</p>
            <input ref={entradaFotos} type="file" accept="image/*" multiple hidden aria-label={`Fotos para ${p.nombreMuestra}`} onChange={(e) => { ponerFotos(e.target.files); e.target.value = ""; }} />
            <div className="flex items-stretch gap-1.5">
              {[0, 1, 2].map((i) => (
                <button key={i} type="button" disabled={ocupado} onClick={() => entradaFotos.current?.click()}
                  aria-label={i === 0 ? (p.fotos ? "Cambiar las fotos" : "Ponerle fotos") : undefined} aria-hidden={i > 0 || undefined} tabIndex={i > 0 ? -1 : undefined}
                  className={`grid h-16 flex-1 place-items-center text-[12px] transition disabled:opacity-50 ${i < p.fotos ? "bg-[#e8e3dc] text-medio" : "border border-dashed border-borde bg-white text-suave hover:border-tinta hover:text-tinta"}`}>
                  {i < p.fotos ? (i === 0 ? "Principal" : `Foto ${i + 1}`) : i === p.fotos ? "+ Foto" : ""}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="text-[12px] text-suave">{p.fotos ? `${p.fotosEstudio ? "Le pusimos" : "Subió"} ${p.fotos === 1 ? "1 foto" : `${p.fotos} fotos`}.` : "Hasta 3, solo del negocio. La primera es la principal."}</span>
              {p.fotos > 0 && <button type="button" disabled={ocupado} onClick={() => void cambiar({ quitarFotos: true }, "Quitando las fotos", "Su muestra vuelve a verse sin fotos.")} className="text-[12px] text-[#a33a0b] underline underline-offset-4">Quitarlas</button>}
            </div>
          </div>
        </section>

        {/* Derecha: lo que le mandamos. */}
        <section aria-label="Lo que le mandamos" className="grid content-start border-t border-borde md:border-t-0">
          <div className="grid border-b border-borde sm:grid-cols-[minmax(0,1fr)_170px]">
            <label className="grid gap-0.5 px-4 py-3 sm:border-r sm:border-borde">
              <span className={titulo}>Nombre en su muestra</span>
              <input value={alias} maxLength={60} disabled={ocupado} onChange={(e) => setAlias(e.target.value)} aria-label="Nombre en su muestra" className={campo} />
              {p.alias && alias === p.nombreMuestra
                ? <button type="button" disabled={ocupado} onClick={() => void cambiar({ alias: "" }, "Volviendo al nombre que sale solo", "Vuelve el nombre corto que sale solo.")} className={`${enlace} justify-self-start text-[12px]`}>Usar el que sale solo</button>
                : nombreCorto && <span className="text-[12px] text-[#a33a0b]">Mínimo 3 letras.</span>}
            </label>
            <label className="grid gap-0.5 border-t border-borde px-4 py-3 sm:border-t-0">
              <span className={titulo}>Precio de su web</span>
              <span className="flex items-baseline gap-1.5">
                <span className="text-[13px] text-suave">USD</span>
                <input inputMode="numeric" value={monto} disabled={ocupado} aria-label="Precio de su web"
                  onChange={(e) => setMonto(e.target.value.replace(/\D/g, "").slice(0, 4))} className={`${campo} w-16 flex-none`} />
                <span className="text-[13px] text-suave">+ IVA</span>
              </span>
              {p.precioPropio && Number(monto) === p.precio
                ? <button type="button" disabled={ocupado} onClick={() => void cambiar({ precio: null }, "Volviendo al precio normal", `Su propuesta vuelve a USD ${p.precioOferta} + IVA.`)} className={`${enlace} justify-self-start text-[12px]`}>Volver a USD {p.precioOferta}</button>
                : p.acepto && <span className="text-[12px] text-[#a35a00]">Ya aceptó con el precio que vio.</span>}
            </label>
          </div>

          <div className="grid gap-2 border-b border-borde px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <span className={titulo}>Mensaje de WhatsApp · {p.mensajePropio ? "escrito a mano" : "lo arma Imán"}</span>
              <span className="flex items-center gap-4">
                {p.mensajePropio && mensaje === p.mensaje && <button type="button" disabled={ocupado} onClick={() => void cambiar({ mensaje: null }, "Volviendo al mensaje de Imán", "Volvió al mensaje de Imán.")} className={`${enlace} text-[12px]`}>Volver al de Imán</button>}
                <button type="button" onClick={copiar} disabled={ocupado} className={`${enlace} text-[12px]`}>{copiado ? "Copiado ✓" : "Copiar"}</button>
              </span>
            </div>
            <textarea rows={10} value={mensaje} onChange={(e) => setMensaje(e.target.value)} disabled={ocupado} aria-label="Mensaje"
              className={`w-full resize-y bg-white p-3 text-[14px] leading-relaxed outline-none ${linea} focus:shadow-[inset_0_0_0_1px_var(--color-tinta)]`} />
          </div>

          <label className="grid gap-2 px-4 py-3">
            <span className={titulo}>Notas para nosotros</span>
            <textarea rows={2} value={notas} onChange={(e) => setNotas(e.target.value)} disabled={ocupado} aria-label="Notas" placeholder="Por ejemplo: atiende sábados, prefiere que lo llamen en la tarde."
              className={`w-full resize-y bg-white p-3 text-[14px] outline-none placeholder:text-suave ${linea} focus:shadow-[inset_0_0_0_1px_var(--color-tinta)]`} />
          </label>
        </section>
      </div>

      {/* Una sola barra para guardar lo escrito. Solo aparece si hay algo sin guardar. */}
      {cambios.length > 0 && (
        <div data-sin-guardar className="sticky bottom-[calc(84px+env(safe-area-inset-bottom))] z-10 flex flex-wrap items-center gap-x-4 gap-y-2 bg-tinta px-4 py-3 text-white lg:bottom-0">
          <span className="text-[13px]">Sin guardar: {cambios.map((c) => c.nombre).join(", ")}</span>
          <span className="hidden text-[12px] text-white/50 md:inline">⌘ + Enter</span>
          <button type="button" onClick={descartar} disabled={ocupado} className="ml-auto min-h-11 md:min-h-9 px-2 text-[13px] text-white/70 underline underline-offset-4 hover:text-white">Descartar</button>
          <button type="button" onClick={guardar} disabled={ocupado} className="min-h-11 md:min-h-9 bg-white px-4 text-[13px] font-medium text-tinta disabled:opacity-60">Guardar cambios</button>
        </div>
      )}

      {/* Abajo y en silencio: lo que sabemos de él, y borrar si es una prueba. */}
      <div className="grid gap-1 border-t border-borde px-4 py-3 text-[12px] text-suave">
        <p className="text-medio">
          <span className="text-suave">Lo que Sonda vio en su web: </span>
          {p.sonda && (p.sonda.descripcion || p.sonda.secciones.length || p.sonda.redes.length)
            ? [p.sonda.descripcion && `se describe como «${p.sonda.descripcion}»`, p.sonda.secciones.length > 0 && `habla de ${p.sonda.secciones.join(", ")}`, p.sonda.redes.length > 0 && `redes: ${p.sonda.redes.map((r) => r.replace(/^https?:\/\/(www\.)?/, "")).join(", ")}`].filter(Boolean).join(" · ")
            : p.tipoWeb === "ok" ? "su web no dice mucho de sí misma." : "no tiene una web propia que leer."}
        </p>
        {sabemos.length > 0 && <p>{sabemos.join(" · ")}</p>}
        {borrar && <button type="button" disabled={ocupado} onClick={borrar} className="mt-1 justify-self-start text-[12px] text-[#a33a0b] underline underline-offset-4">Borrar esta prueba</button>}
      </div>
    </div>
  );
}
