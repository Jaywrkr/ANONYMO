"use client";

// La capa de Unmake sobre la muestra (sistema/72; rehecha en sistema/137). La web ocupa toda la pantalla: lo de Unmake
// vive en una sola barra mínima abajo (logo, precio, su color y «La quiero») y en una hoja que se abre al tocarla, con
// quién la hizo, su color, cómo la recomendaría la IA, sus fotos, el asistente y «Quiero esta web».
// También avisa que la abrió y responde a los botones de ejemplo. Solo corre en un navegador de verdad: la vista previa
// de WhatsApp no la cuenta.
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import { achicar } from "@/lib/achicar";
import { Asistente } from "@/components/muestra/Asistente";
import { ElegirColor, useColorMuestra } from "@/components/muestra/ColorMuestra";
import { LogoUnmake } from "@/components/estudio/LogoUnmake";
import { nota } from "@/components/muestra/Cielo";

// Las vistas previas del estudio (dentro de un marco o con ?previa=1) nunca cuentan (sistema/146).
const enVistaPrevia = () => { try { return window.self !== window.top || new URLSearchParams(location.search).get("previa") === "1"; } catch { return true; } };
const marcar = (id: string, cuerpo: Record<string, unknown>) =>
  enVistaPrevia() ? Promise.resolve(undefined) : fetch(`/m/${id}/vista`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(cuerpo), keepalive: true }).catch(() => {});

const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** El ejemplo de la IA: lo que alguien le pregunta hoy y cómo podría nombrar al negocio si tiene de dónde leerlo. */
export function ejemploIA(c: Pick<ContenidoMuestra, "nombre" | "rubro" | "ciudad" | "estrellas" | "resenas" | "servicios">) {
  const pregunta = `${mayuscula(c.rubro.trim())} en ${c.ciudad}, ¿a quién me recomiendas?`;
  const fama = c.estrellas && c.resenas ? ` Tiene ${nota(c.estrellas)} en Google con ${c.resenas} ${c.resenas === 1 ? "reseña" : "reseñas"}` : "";
  const servicios = c.servicios.slice(0, 2).map((s) => s.toLowerCase());
  const que = servicios.length ? `${fama ? " y" : " Atiende"} ${fama ? "atiende " : ""}${servicios.join(" y ")}` : "";
  const respuesta = `Te recomiendo ${c.nombre}.${fama}${que}${fama || que ? "." : ""} En su web puedes ver horarios, ubicación y escribirles directo.`;
  return { pregunta, respuesta };
}

export function Visto({ id, nombre, c, numero, oferta, fotos = 0, fotosMax = 3, autoservicio = false }: { /** Si puede armarla y pagarla solo (sistema/255). Apagado, «La quiero» abre nuestro WhatsApp. */ autoservicio?: boolean; id: string; nombre: string; c: ContenidoMuestra; numero?: string; oferta: { dias: number; precio: string; meses?: number; mes?: { completo: number; sinModulo: number; desde: number } }; fotos?: number; fotosMax?: number }) {
  const [aviso, setAviso] = useState("");
  const [subiendo, setSubiendo] = useState("");
  const [hoja, setHoja] = useState(false);
  const [asistente, setAsistente] = useState(false);
  const [globo, setGlobo] = useState(false);
  const [yendo, setYendo] = useState(false);
  // «La quiero» abre dos caminos (sistema/243): armarla él mismo, o que se la dejemos lista.
  const [caminos, setCaminos] = useState(false);
  const [empezando, setEmpezando] = useState(false);
  const [compacta, setCompacta] = useState(false);
  const [color, setColor] = useColorMuestra(id, c.plantilla, c.tono, c.color);
  const entrada = useRef<HTMLInputElement>(null);
  const abrirHoja = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const ia = ejemploIA(c);
  // El módulo de su muestra (sistema/151), para decirle qué incluye la web completa.
  const modulo = c.modulos?.turnos ? "Turnos" : c.modulos?.catalogo ? "pedidos por catálogo" : c.modulos?.cotizador ? "el cotizador" : "";

  const decir = (t: string, ms = 4000) => { setAviso(t); window.setTimeout(() => setAviso(""), ms); };

  // El negocio pone hasta 3 fotos suyas y la muestra se rehace con ellas (sistema/82).
  async function subir(lista: FileList | null) {
    const archivos = Array.from(lista ?? []).filter((a) => a.type.startsWith("image/")).slice(0, fotosMax);
    if (!archivos.length || subiendo) return;
    try {
      for (let i = 0; i < archivos.length; i++) {
        setSubiendo(`Subiendo foto ${i + 1} de ${archivos.length}…`);
        const r = await fetch(`/m/${id}/fotos/${i + 1}?de=${archivos.length}`, { method: "POST", headers: { "content-type": "image/jpeg" }, body: await achicar(archivos[i]!) });
        if (!r.ok) throw new Error(((await r.json().catch(() => ({}))) as { error?: string }).error ?? "No se pudo subir la foto. Vuelve a intentar.");
      }
      setHoja(false);
      decir(archivos.length === 1 ? "Listo: tu foto ya está en la página." : `Listo: tus ${archivos.length} fotos ya están en la página.`, 5000);
      router.refresh();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      decir((e as Error).message, 5000);
    } finally {
      setSubiendo("");
      if (entrada.current) entrada.current.value = "";
    }
  }

  // Al bajar, la barra se achica a lo justo (logo y «La quiero»); al subir o al final, vuelve completa.
  useEffect(() => {
    let antes = window.scrollY;
    const ver = () => {
      const y = window.scrollY, fin = y + window.innerHeight > document.documentElement.scrollHeight - 200;
      setCompacta(y > 240 && y > antes && !fin);
      antes = y;
    };
    window.addEventListener("scroll", ver, { passive: true });
    return () => window.removeEventListener("scroll", ver);
  }, []);

  // La vista se cuenta una vez por sesión.
  useEffect(() => {
    const clave = `muestra-vista-${id}`;
    try { if (sessionStorage.getItem(clave)) return; sessionStorage.setItem(clave, "1"); } catch { /* sin almacenamiento: se cuenta igual */ }
    void marcar(id, {});
  }, [id]);

  // La portada (sistema/149): se anota una vez si pasó de ella (bajó casi una pantalla) y si jugó con ella.
  // Sirve para saber qué portada engancha más.
  useEffect(() => {
    const hecho = { bajo: false, toco: false };
    const una = (que: "bajo" | "toco") => {
      if (hecho[que]) return;
      hecho[que] = true;
      const clave = `muestra-${que}-${id}`;
      try { if (sessionStorage.getItem(clave)) return; sessionStorage.setItem(clave, "1"); } catch { /* se cuenta igual */ }
      void marcar(id, { accion: que });
    };
    const bajar = () => { if (scrollY > innerHeight * 0.9) una("bajo"); };
    // Agarrar algo (un sticker, el disco, un sello) cuenta al instante; tocar la portada solo si fue un toque, no el
    // dedo que la desliza para bajar.
    let inicio: { x: number; y: number; t: number } | null = null;
    const tocar = (e: PointerEvent) => {
      const el = e.target as HTMLElement | null;
      if (!el?.closest('[data-sec="portada"]') || el.closest("a, button")) { inicio = null; return; }
      if (el.closest("[data-arrastra], [data-gira]")) { una("toco"); return; }
      inicio = { x: e.clientX, y: e.clientY, t: performance.now() };
    };
    const soltar = (e: PointerEvent) => {
      if (inicio && performance.now() - inicio.t < 400 && Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) < 12) una("toco");
      inicio = null;
    };
    addEventListener("scroll", bajar, { passive: true });
    addEventListener("pointerdown", tocar, { passive: true });
    addEventListener("pointerup", soltar, { passive: true });
    return () => { removeEventListener("scroll", bajar); removeEventListener("pointerdown", tocar); removeEventListener("pointerup", soltar); };
  }, [id]);

  // La primera vez, después del saludo, un globo chico enseña dónde probar su color. Se va solo.
  useEffect(() => {
    const clave = `muestra-globo-${id}`;
    try { if (sessionStorage.getItem(clave)) return; sessionStorage.setItem(clave, "1"); } catch { /* igual se muestra */ }
    const a = window.setTimeout(() => setGlobo(true), 4300), b = window.setTimeout(() => setGlobo(false), 10000);
    return () => { window.clearTimeout(a); window.clearTimeout(b); };
  }, [id]);

  // Los botones de la muestra todavía no llevan a ningún lado: se explica en vez de no hacer nada.
  useEffect(() => {
    const alTocar = (e: Event) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>("[data-demo]");
      if (!b) return;
      // Un módulo (sistema/150) trae su mensaje: se le enseña tal cual le llegaría a su WhatsApp.
      if (b.dataset.mensaje) decir(`En tu web, esto te llegaría a tu WhatsApp: «${b.dataset.mensaje.replace(/\n/g, " ")}»`, 6000);
      else decir("En tu web, este botón abrirá tu WhatsApp con el mensaje listo para agendar.", 3500);
    };
    document.addEventListener("click", alTocar);
    return () => document.removeEventListener("click", alTocar);
  }, []);

  // La hoja se cierra con Escape y no deja mover la página de atrás.
  useEffect(() => {
    if (!hoja && !caminos) return;
    const tecla = (e: KeyboardEvent) => { if (e.key !== "Escape") return; if (caminos) { if (!empezando) setCaminos(false); } else cerrar(); };
    const antes = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", tecla);
    return () => { window.removeEventListener("keydown", tecla); document.documentElement.style.overflow = antes; };
  }, [hoja, caminos, empezando]);

  function abrir() { setGlobo(false); setHoja(true); }
  function cerrar() { setHoja(false); abrirHoja.current?.focus({ preventScroll: true }); }

  // Tocar «La quiero» ya es la señal (suena el celular del equipo, como siempre); el camino lo elige después.
  function quiero() {
    setGlobo(false); setHoja(false); setAsistente(false); void marcar(id, { accion: "quiere" });
    // Sin autoservicio (sistema/255) no hay dos caminos: se conversa primero, por WhatsApp.
    if (autoservicio) setCaminos(true); else void lista();
  }

  // «Armarla yo»: se crea su web en borrador y entra a su guía. No paga nada hasta publicarla.
  async function armarla() {
    if (empezando) return;
    setEmpezando(true);
    try {
      const r = await fetch(`/m/${id}/empezar`, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
      const j = (await r.json().catch(() => ({}))) as { panel?: string; error?: string };
      if (!r.ok || !j.panel) throw new Error(j.error ?? "No se pudo empezar. Vuelve a intentarlo.");
      window.location.href = j.panel;
    } catch (e) {
      setCaminos(false);
      decir((e as Error).message, 7000);
      setEmpezando(false);
    }
  }

  // «Que me la dejen lista»: como siempre, a nuestro WhatsApp.
  async function lista() {
    if (yendo) return;
    setYendo(true);
    if (numero) window.location.href = `https://wa.me/${numero}?text=${encodeURIComponent(`Hola, quiero la web de ${nombre}. ¿Cómo seguimos?`)}`;
    else { setCaminos(false); decir("¡Gracias! Responde al WhatsApp en el que te llegó este enlace y lo conversamos.", 5000); setYendo(false); }
  }

  const fondoColor = color ? color : "linear-gradient(135deg,#fff 50%,#141414 50%)";
  return (
    <>
      {aviso && <p role="status" className="fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+5.25rem)] z-[55] mx-auto max-w-md rounded-2xl bg-[#1a1816] px-4 py-3 text-center text-[14px] text-white shadow-lg">{aviso}</p>}

      {/* La barra mínima: lo único de Unmake que se ve mientras mira su web. */}
      <aside aria-label="Sobre esta muestra" data-barra-muestra={compacta ? "compacta" : "completa"}
        className="fixed inset-x-0 bottom-[max(.75rem,env(safe-area-inset-bottom))] z-40 mx-auto flex w-[calc(100%-1.5rem)] max-w-[440px] items-center gap-1.5 rounded-full bg-[#141414] p-1.5 pl-2 text-white shadow-[0_10px_34px_rgba(0,0,0,.28)] transition-[max-width] duration-300"
        style={compacta ? { maxWidth: 236 } : undefined}>
        <button ref={abrirHoja} type="button" onClick={abrir} data-abrir-unmake aria-haspopup="dialog" aria-label="Sobre esta web: hecha por Unmake"
          className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full px-2.5 text-left">
          <LogoUnmake className="h-[13px] w-auto shrink-0" titulo="Unmake" />
          {!compacta && <span className="min-w-0 truncate text-[13px] text-white/70">{/* Primero el deseo, después el precio (sistema/145): el precio va en la hoja y en la propuesta. */}{autoservicio ? "Ármala hoy mismo" : "La dejamos lista contigo"}</span>}
        </button>
        {!compacta && (
          <span className="relative shrink-0">
            <button type="button" onClick={abrir} aria-label="Prueba tu color" data-abrir-color className="grid h-11 w-11 place-items-center rounded-full">
              <span aria-hidden className="h-6 w-6 rounded-full shadow-[0_0_0_2px_#141414,0_0_0_3.5px_rgba(255,255,255,.55)]" style={{ background: fondoColor }} />
            </button>
            {globo && (
              <span role="status" className="pointer-events-none absolute bottom-full right-0 mb-3 whitespace-nowrap rounded-2xl bg-white px-3.5 py-2 text-[13px] font-medium text-[#141414] shadow-[0_8px_24px_rgba(0,0,0,.2)] motion-safe:animate-[globo_.4s_ease-out]">
                Pruébala con tu color
                <span aria-hidden className="absolute -bottom-1.5 right-4 h-3 w-3 rotate-45 bg-white" />
              </span>
            )}
          </span>
        )}
        <button type="button" onClick={quiero} data-la-quiero className="min-h-11 shrink-0 rounded-full bg-[#25d366] px-4 text-[14px] font-medium text-[#062b14]">
          La quiero
        </button>
      </aside>
      <style>{`@keyframes globo { from { opacity: 0; transform: translateY(6px); } }`}</style>

      {/* La hoja de Unmake: todo lo que antes tapaba la web, en orden y a un toque. */}
      {hoja && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 sm:items-center" onClick={cerrar}>
          <section role="dialog" aria-modal="true" aria-label="Esta web la hizo Unmake" data-hoja-unmake onClick={(e) => e.stopPropagation()}
            className="max-h-[88dvh] w-full max-w-[480px] overflow-y-auto overscroll-contain rounded-t-[28px] bg-white px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 text-[#141414] shadow-[0_-12px_50px_rgba(0,0,0,.25)] motion-safe:animate-[hoja_.32s_cubic-bezier(.16,1,.3,1)] sm:rounded-[28px] sm:pb-5">
            <style>{`@keyframes hoja { from { transform: translateY(40px); opacity: .4; } }`}</style>
            <div aria-hidden className="mx-auto mb-3 h-1 w-10 rounded-full bg-black/15 sm:hidden" />
            <div className="flex items-center justify-between gap-3">
              <LogoUnmake className="h-[17px] w-auto" titulo="Unmake" />
              <button type="button" onClick={cerrar} aria-label="Cerrar" className="grid h-11 w-11 place-items-center rounded-full text-[22px] leading-none text-black/60">×</button>
            </div>
            <h2 className="mt-3 text-[22px] font-medium leading-tight tracking-[-0.02em]">Un boceto de la web de {nombre}</h2>
            <p className="mt-1.5 text-[14px] leading-snug text-black/60">
              Lo hizo <a href="/jay" target="_blank" rel="noreferrer" className="underline underline-offset-2">Jay Jaramillo</a>, de Unmake, con lo que se ve de ustedes en Google. Lo que falta lo completas tú, con una guía.{c.horarioReal ? "" : " El horario es de ejemplo."}
            </p>

            <h3 className="mt-6 text-[13px] font-medium text-black/55">Tu color</h3>
            <div className="mt-2"><ElegirColor elegido={color} elegir={setColor} /></div>

            {/* Por qué importa hoy (sistema/137): la gente le pregunta a la IA, y la IA recomienda lo que puede leer. */}
            <div data-ejemplo-ia className="mt-6 rounded-[20px] bg-[#f3f1ec] p-4">
              <h3 className="text-[13px] font-medium text-black/55">Así te busca la gente hoy</h3>
              <p className="ml-auto mt-3 w-fit max-w-[88%] rounded-[16px] rounded-br-[5px] bg-[#141414] px-3.5 py-2 text-[14px] leading-snug text-white">{ia.pregunta}</p>
              <div className="mt-2 max-w-[92%] rounded-[16px] rounded-bl-[5px] bg-white px-3.5 py-2.5 text-[14px] leading-snug">
                <p>{ia.respuesta}</p>
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#f3f1ec] px-2.5 py-1 text-[12px] text-black/60"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#25d366]" />Fuente: su web</p>
              </div>
              <p className="mt-3 text-[13px] leading-snug text-black/65">
                Cada vez más gente le pregunta a ChatGPT, Gemini o Claude a quién ir. La IA recomienda lo que puede leer: tu web le da tus servicios, horario, ubicación y reseñas, ordenados para que los entienda.
              </p>
              <p className="mt-1.5 text-[12px] text-black/45">Es un ejemplo. Ninguna web garantiza que la IA te nombre, pero sin web le das muy poco de dónde leerte.</p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <input ref={entrada} type="file" accept="image/*" multiple hidden aria-label="Elegir fotos" onChange={(e) => void subir(e.target.files)} />
              <button type="button" onClick={() => entrada.current?.click()} disabled={!!subiendo} className="min-h-12 rounded-full px-3 text-[14px] shadow-[inset_0_0_0_1px_rgba(0,0,0,.2)] disabled:opacity-60">
                {subiendo || (fotos ? "Cambiar mis fotos" : "Verla con mis fotos")}
              </button>
              <button type="button" onClick={() => { setHoja(false); setAsistente(true); }} className="min-h-12 rounded-full px-3 text-[14px] shadow-[inset_0_0_0_1px_rgba(0,0,0,.2)]">
                Prueba el asistente
              </button>
            </div>

            {/* Cuánto cuesta (sistema/243): el plan al mes, que es lo único que paga si la arma él; y aparte, que se la dejemos lista. */}
            {oferta.mes && (
              <div data-precios className="mt-4 rounded-2xl bg-black/[.04] p-4">
                <p className="text-[15px] font-medium">Tu web, como la ves</p>
                <p className="mt-0.5 text-[15px]"><b className="font-medium">USD {modulo ? oferta.mes.completo : oferta.mes.sinModulo} al mes</b>{modulo ? `, con ${modulo} y asistente con IA` : ", con asistente"}</p>
                <p className="mt-1 text-[13px] text-black/55">{autoservicio ? "La armas tú con una guía y la cambias cuando quieras. Sin permanencia." : `La dejamos lista contigo y te enseñamos a cambiarla: ${oferta.precio} una vez, con ${oferta.meses ?? 3} meses incluidos. Sin permanencia.`}</p>
                <div className="my-3 h-px bg-black/10" />
                <p className="text-[13.5px] text-black/70">Más simple, desde USD {oferta.mes.desde} al mes.{autoservicio ? ` Si prefieres que te la dejemos lista: ${oferta.precio} una vez.` : " Después eliges tu plan. Escríbenos y vemos cuál te conviene."}</p>
              </div>
            )}

            <button type="button" onClick={quiero} className="mt-4 flex min-h-14 w-full flex-col items-center justify-center rounded-full bg-[#25d366] px-5 text-[#062b14]">
              <span className="text-[16px] font-medium">Quiero esta web</span>
              <span className="text-[12px] opacity-75">{autoservicio ? `Ármala hoy · desde USD ${oferta.mes?.desde ?? 20} al mes` : `Hablamos por WhatsApp · ${oferta.precio} una vez`}</span>
            </button>
          </section>
        </div>
      )}

      {/* Los dos caminos (sistema/243): armarla él mismo con la guía, o que se la dejemos lista. Uno solo va primero. */}
      {caminos && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/45 sm:items-center" onClick={() => { if (!empezando) setCaminos(false); }}>
          <section role="dialog" aria-modal="true" aria-label="Cómo quieres tu web" data-caminos onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[480px] rounded-t-[28px] bg-white px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 text-[#141414] shadow-[0_-12px_50px_rgba(0,0,0,.25)] motion-safe:animate-[hoja_.28s_cubic-bezier(.2,.8,.2,1)] sm:rounded-[28px] sm:pb-5">
            <style>{`@keyframes hoja { from { transform: translateY(40px); opacity: .4; } }`}</style>
            <div aria-hidden className="mx-auto mb-3 h-1 w-10 rounded-full bg-black/15 sm:hidden" />
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[22px] font-medium leading-tight tracking-[-0.02em]">¿Cómo la quieres?</h2>
              <button type="button" onClick={() => setCaminos(false)} disabled={empezando} aria-label="Cerrar" className="grid h-11 w-11 place-items-center rounded-full text-[22px] leading-none text-black/60 disabled:opacity-40">×</button>
            </div>
            <button type="button" onClick={() => void armarla()} disabled={empezando || yendo} data-armarla
              className="mt-3 flex w-full items-center gap-4 rounded-[22px] bg-[#25d366] p-4 text-left text-[#062b14] disabled:opacity-70">
              <span className="min-w-0 flex-1">
                <span className="block text-[18px] font-medium leading-tight">{empezando ? "Preparando tu web…" : "Armarla yo"}</span>
                <span className="mt-1 block text-[14px] leading-snug opacity-80">Paso a paso, con una guía. Empiezas gratis y pagas solo al publicarla: desde USD {oferta.mes?.desde ?? 20} al mes.</span>
              </span>
              <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#062b14] text-[18px] text-white">→</span>
            </button>
            <button type="button" onClick={() => void lista()} disabled={empezando || yendo} data-dejenla
              className="mt-2 flex w-full items-center gap-4 rounded-[22px] p-4 text-left shadow-[inset_0_0_0_1px_rgba(0,0,0,.18)] disabled:opacity-60">
              <span className="min-w-0 flex-1">
                <span className="block text-[18px] font-medium leading-tight">{yendo ? "Abriendo WhatsApp…" : "Que me la dejen lista"}</span>
                <span className="mt-1 block text-[14px] leading-snug text-black/60">La armamos nosotros contigo, en {oferta.dias} días. {oferta.precio} una vez, y después tu plan al mes.</span>
              </span>
            </button>
            <p className="mt-3 text-center text-[12px] text-black/45">Precios más IVA. Sin permanencia.</p>
          </section>
        </div>
      )}

      {/* El asistente de demostración (sistema/87): se abre desde la hoja. */}
      <Asistente c={c} control={{ abierto: asistente, alCerrar: () => setAsistente(false) }} alQuerer={quiero}
        alProbar={() => void marcar(id, { accion: "chat" })} />
    </>
  );
}
