// Service worker mínimo: só para mostrar os avisos da Vila dos Filhotes
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].url.indexOf("filhotes.html") >= 0 && "focus" in list[i]) return list[i].focus();
    }
    return self.clients.openWindow("filhotes.html");
  }));
});
