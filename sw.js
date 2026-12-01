// Para gumana ang browser notification sa Android. Hindi ito push o background alarm.
self.addEventListener("notificationclick", event => {
  event.notification.close();
  event.waitUntil(clients.matchAll({ type: "window" }).then(list => list[0] ? list[0].focus() : clients.openWindow("./")));
});
