// La guía de decisiones (sistema/262): página suelta, sin clave, que el celular guarda para abrirla sin internet.
// Con señal trae la última; sin señal, la copia. Solo atiende lo que está bajo /decisiones/.
const CAJA = "decisiones-v1";
const PAGINA = "/decisiones/index.html";
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(CAJA).then((c) => c.addAll([PAGINA, "/decisiones/manifest.webmanifest"]))); });
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== self.location.origin || !u.pathname.startsWith("/decisiones/")) return;
  const clave = e.request.mode === "navigate" ? PAGINA : u.pathname;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok && !r.redirected) { const copia = r.clone(); caches.open(CAJA).then((c) => c.put(clave, copia)); } return r; }).catch(() => caches.match(clave).then((c) => c || caches.match(PAGINA))));
});
