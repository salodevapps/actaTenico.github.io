/* sw.js — service worker de "Acta Técnico".
   Lo pide Chrome para poder instalar la página como app.
   Estrategia: primero la red (siempre la versión más nueva); si no hay internet,
   se usa la última copia guardada, así el acta abre aunque no haya señal.
   Solo guarda archivos de este mismo sitio (no el contador ni otros servicios). */
var CACHE = "acta-tecnico-v1";

self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) { var copia = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copia); }); }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (r) {
        if (r) return r;
        if (req.mode !== "navigate") return Response.error();
        return caches.match("./", { ignoreSearch: true }).then(function (p) { return p || Response.error(); });
      });
    })
  );
});
