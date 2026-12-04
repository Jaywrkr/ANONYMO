// Atlas en la portada de Unmake (web/197). Un botón con la luz de la marca abre la conversación; Atlas responde desde /api/atlas
// y cierra con un botón a WhatsApp. La conversación vive solo en esta pestaña (no se guarda en ningún lado).
// Todas las clases empiezan con «atl-»: la portada tiene sus propias clases cortas (.pn, .ls…) y no deben cruzarse.
(() => {
  if (window.__atlasWeb) return;
  window.__atlasWeb = true;
  const EN = document.documentElement.lang === "en";
  const T = EN
    ? { abrir: "talk to atlas", titulo: "atlas", sub: "Unmake's assistant", cerrar: "close", escribe: "Write your question", enviar: "send", seguir: "Continue on WhatsApp", piensa: "atlas is writing", error: "I couldn't answer. Write to us on WhatsApp and the team will reply.", hola: "Hi, I'm Atlas, Unmake's assistant. Ask me anything about strategy, brand, websites or content.", sugerencias: ["What do you do?", "Free website sample", "How does it work?"], aviso: "Atlas is an assistant. Don't share passwords or card details." }
    : { abrir: "habla con atlas", titulo: "atlas", sub: "el asistente de Unmake", cerrar: "cerrar", escribe: "Escribe tu pregunta", enviar: "enviar", seguir: "Seguir por WhatsApp", piensa: "atlas está escribiendo", error: "No pude responder. Escríbenos por WhatsApp y el equipo te contesta.", hola: "Hola, soy Atlas, el asistente de Unmake. Pregúntame lo que quieras sobre estrategia, marca, webs o contenido.", sugerencias: ["¿Qué hacen?", "Muestra gratis de mi web", "¿Cómo trabajan?"], aviso: "Atlas es un asistente. No compartas claves ni datos de tarjetas." };
  const WA = "https://wa.me/593980269525?text=" + encodeURIComponent(EN ? "Hi, I come from Unmake's website." : "Hola, vengo de la web de Unmake.");

  const css = `
#atl,#atl *{box-sizing:border-box}#atl p,#atl form,#atl b,#atl small{margin:0}
#atl{position:fixed;right:max(20px,env(safe-area-inset-right));bottom:max(20px,env(safe-area-inset-bottom));z-index:60;font:15px/1.5 'IBM Plex Sans',system-ui,sans-serif;color:#0E0C0C;transition:opacity .5s 1s}
body:not(.listo) #atl{opacity:0;pointer-events:none}
@property --atlg{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes atlG{to{--atlg:360deg}}
#atl .atl-luz{display:block;width:14px;height:14px;flex:none;border-radius:50%;background:conic-gradient(from var(--atlg),#F0602A,#FF3D8B,#3D5BFF,#1FCF8F,#FFB21A,#F0602A);animation:atlG 6s linear infinite;transition:transform .3s}
#atl .atl-abrir{display:flex;align-items:center;gap:12px;min-height:48px;padding:0 20px 0 16px;background:#0E0C0C;color:#F4EFE9;border:0;cursor:pointer;font:13px/18px 'IBM Plex Mono',ui-monospace,monospace;letter-spacing:.02em;box-shadow:0 10px 30px rgba(14,12,12,.18)}
#atl .atl-abrir:hover .atl-luz{transform:scale(1.25)}
#atl .atl-panel{position:fixed;right:max(20px,env(safe-area-inset-right));bottom:max(20px,env(safe-area-inset-bottom));width:min(400px,calc(100vw - 40px));height:min(600px,calc(100dvh - 40px));display:flex;flex-direction:column;gap:0;padding:0;background:#F4EFE9;box-shadow:0 0 0 1px rgba(14,12,12,.12),0 24px 60px rgba(14,12,12,.18);opacity:0;translate:0 12px;pointer-events:none;transition:opacity .25s,translate .25s}
#atl.atl-on .atl-panel{opacity:1;translate:0 0;pointer-events:auto}#atl.atl-on .atl-abrir{visibility:hidden}
#atl .atl-cab{flex:none;display:flex;align-items:center;gap:12px;padding:16px 16px 14px 20px;border-bottom:1px solid rgba(14,12,12,.1)}
#atl .atl-cab .atl-luz{width:22px;height:22px}
#atl .atl-cab b{font:400 20px/1 'Unmake Line','IBM Plex Mono',monospace;display:block}
#atl .atl-cab small{display:block;font:12px/16px 'IBM Plex Mono',monospace;color:#6E6660}
#atl .atl-cerrar{margin-left:auto;min-width:44px;min-height:44px;background:none;border:0;cursor:pointer;font:13px 'IBM Plex Mono',monospace;color:#6E6660}
#atl .atl-lista{flex:1;overflow-y:auto;padding:20px;display:flex;flex-direction:column;gap:12px;scrollbar-width:thin;scrollbar-color:rgba(14,12,12,.2) transparent;overscroll-behavior:contain}
#atl .atl-msj{max-width:86%;padding:10px 14px;white-space:pre-wrap;overflow-wrap:anywhere}
#atl .atl-de-atlas{align-self:flex-start;background:#fff}
#atl .atl-de-persona{align-self:flex-end;background:#0E0C0C;color:#F4EFE9}
#atl .atl-wa{align-self:flex-start;display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:0 16px;background:#1FCF8F;color:#0E0C0C;font:13px/18px 'IBM Plex Mono',monospace;text-decoration:none}
#atl .atl-wa i{display:block;width:8px;height:8px;background:#0E0C0C}
#atl .atl-piensa{align-self:flex-start;font:12px 'IBM Plex Mono',monospace;color:#6E6660;display:flex;align-items:center;gap:8px}
#atl .atl-piensa .atl-luz{width:10px;height:10px}
#atl .atl-sug{display:flex;flex-wrap:wrap;gap:8px}
#atl .atl-sug button{min-height:40px;padding:0 12px;background:none;border:1px solid rgba(14,12,12,.2);cursor:pointer;font:13px 'IBM Plex Sans',sans-serif;color:#0E0C0C}
#atl .atl-sug button:hover{border-color:#0E0C0C}
#atl .atl-form{flex:none;display:flex;gap:8px;padding:12px;border-top:1px solid rgba(14,12,12,.1)}
#atl .atl-form input{flex:1;min-height:48px;padding:0 14px;border:1px solid rgba(14,12,12,.2);background:#fff;font:16px 'IBM Plex Sans',sans-serif;color:#0E0C0C;border-radius:0}
#atl .atl-form input:focus{outline:2px solid #F0602A;outline-offset:-2px}
#atl .atl-form button{min-height:48px;padding:0 16px;background:#0E0C0C;color:#F4EFE9;border:0;cursor:pointer;font:13px 'IBM Plex Mono',monospace}
#atl .atl-form button:disabled{opacity:.4;cursor:default}
#atl .atl-aviso{flex:none;padding:0 20px 12px;font:11px/15px 'IBM Plex Mono',monospace;color:#8C847D}
@media (max-width:600px){#atl .atl-abrir{width:52px;height:52px;padding:0;justify-content:center}#atl .atl-abrir .atl-luz{width:20px;height:20px}#atl .atl-txt{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}#atl .atl-panel{right:0;bottom:0;width:100vw;height:100dvh;padding-bottom:env(safe-area-inset-bottom)}}
@media (prefers-reduced-motion:reduce){#atl .atl-luz{animation:none}#atl .atl-panel{transition:none}}`;
  const st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  const raiz = document.createElement("div");
  raiz.id = "atl";
  raiz.innerHTML = `<button type="button" class="atl-abrir" aria-haspopup="dialog" aria-controls="atl-panel" aria-expanded="false"><span class="atl-luz" aria-hidden="true"></span><span class="atl-txt"></span></button>
<div class="atl-panel" id="atl-panel" role="dialog" aria-labelledby="atl-t" aria-hidden="true">
<div class="atl-cab"><span class="atl-luz" aria-hidden="true"></span><div><b id="atl-t"></b><small></small></div><button type="button" class="atl-cerrar"></button></div>
<div class="atl-lista" aria-live="polite"></div>
<form class="atl-form"><input type="text" maxlength="400" autocomplete="off" enterkeyhint="send"><button type="submit"></button></form>
<p class="atl-aviso"></p></div>`;
  document.body.appendChild(raiz);
  const $ = (s) => raiz.querySelector(s);
  const boton = $(".atl-abrir"), panel = $(".atl-panel"), lista = $(".atl-lista"), form = $(".atl-form"), entrada = $(".atl-form input"), enviar = $(".atl-form button");
  $(".atl-txt").textContent = T.abrir;
  $("#atl-t").textContent = T.titulo;
  $(".atl-cab small").textContent = T.sub;
  $(".atl-cerrar").textContent = T.cerrar;
  entrada.placeholder = T.escribe;
  entrada.setAttribute("aria-label", T.escribe);
  enviar.textContent = T.enviar;
  $(".atl-aviso").textContent = T.aviso;

  const hilo = [];
  let ocupado = false, empezo = false;
  const alFinal = () => { lista.scrollTop = lista.scrollHeight; };
  const escritorio = () => matchMedia("(min-width:601px)").matches;

  function linea(de, texto) {
    const d = document.createElement("div");
    d.className = "atl-msj atl-de-" + de;
    d.textContent = texto;
    lista.appendChild(d);
    alFinal();
  }
  function botonWa(url) {
    const a = document.createElement("a");
    a.className = "atl-wa";
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    a.appendChild(document.createElement("i"));
    a.append(T.seguir);
    lista.appendChild(a);
    alFinal();
  }
  function sugerencias() {
    const s = document.createElement("div");
    s.className = "atl-sug";
    for (const t of T.sugerencias) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = t;
      b.onclick = () => preguntar(t);
      s.appendChild(b);
    }
    lista.appendChild(s);
  }
  function abrir() {
    raiz.classList.add("atl-on");
    panel.setAttribute("aria-hidden", "false");
    boton.setAttribute("aria-expanded", "true");
    if (!empezo) { empezo = true; linea("atlas", T.hola); hilo.push({ de: "atlas", texto: T.hola }); sugerencias(); }
    if (escritorio()) entrada.focus({ preventScroll: true });
    else document.documentElement.style.overflow = "hidden";
  }
  function cerrar() {
    raiz.classList.remove("atl-on");
    panel.setAttribute("aria-hidden", "true");
    boton.setAttribute("aria-expanded", "false");
    document.documentElement.style.overflow = "";
    boton.focus({ preventScroll: true });
  }
  async function preguntar(q) {
    q = q.trim().slice(0, 400);
    if (!q || ocupado) return;
    ocupado = true;
    enviar.disabled = entrada.disabled = true;
    lista.querySelector(".atl-sug")?.remove();
    linea("persona", q);
    hilo.push({ de: "persona", texto: q });
    entrada.value = "";
    const pi = document.createElement("div");
    pi.className = "atl-piensa";
    const luz = document.createElement("span");
    luz.className = "atl-luz";
    pi.append(luz, T.piensa);
    lista.appendChild(pi);
    alFinal();
    try {
      const r = await fetch("/api/atlas", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ mensajes: hilo.slice(-12), idioma: EN ? "en" : "es" }) });
      const d = await r.json();
      if (!r.ok || !d.texto) throw new Error();
      pi.remove();
      linea("atlas", d.texto);
      hilo.push({ de: "atlas", texto: d.texto });
      if (d.whatsapp) botonWa(d.whatsapp);
    } catch {
      pi.remove();
      linea("atlas", T.error);
      botonWa(WA);
    } finally {
      ocupado = false;
      enviar.disabled = entrada.disabled = false;
      if (escritorio()) entrada.focus({ preventScroll: true });
    }
  }
  boton.onclick = abrir;
  $(".atl-cerrar").onclick = cerrar;
  form.onsubmit = (e) => { e.preventDefault(); preguntar(entrada.value); };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && raiz.classList.contains("atl-on")) cerrar(); });
})();
