// Service worker do Dino de Bolso: avisos + cache leve para funcionar como aplicativo
var CACHE = "dino-bolso-v1";
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(Promise.all([
    self.clients.claim(),
    caches.keys().then(function (keys) { return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); })
  ]));
});
// Rede primeiro (sempre pega a versão nova); se estiver sem internet, usa a cópia guardada.
// Vídeos e áudios ficam de fora para não encher a memória do celular.
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || req.url.indexOf(self.location.origin) !== 0) return;
  if (req.headers.get("range") || /\.(mp4|m4a)(\?|$)/i.test(req.url)) return;
  e.respondWith(fetch(req).then(function (res) {
    if (res && res.ok && res.type === "basic") {
      var cp = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, cp); });
    }
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (hit) { return hit || Response.error(); });
  }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].url.indexOf("filhotes.html") >= 0 && "focus" in list[i]) return list[i].focus();
    }
    return self.clients.openWindow("filhotes.html");
  }));
});
