// Avisos del estudio en el celular (sistema/72). Solo muestra el aviso y, al tocarlo, abre el estudio.
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { titulo: "ANONYMO", texto: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.titulo || "ANONYMO", { body: d.texto || "", data: { url: d.url || "/estudio" }, tag: d.titulo, renotify: true }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "/estudio";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((ws) => {
    const w = ws.find((x) => x.url.includes("/estudio"));
    if (w) { w.navigate(url); return w.focus(); }
    return self.clients.openWindow(url);
  }));
});

// La guía del viaje (sistema/261): la única página del estudio que abre sin internet. Con señal se sirve la de siempre;
// sin señal (o sin sesión), la copia que el celular guardó. Nada más pasa por aquí.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== self.location.origin || u.pathname !== "/estudio/viaje") return;
  const copia = () => caches.match("/estudio/viaje");
  e.respondWith(fetch(e.request).then((r) => (r.ok && !r.redirected ? r : copia().then((c) => c || r))).catch(() => copia().then((c) => c || Response.error())));
});
