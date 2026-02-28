const CACHE_NAME = "attouia-v1";
const ASSETS = [
  "/index.html",
  "/style.css",
  "/script.js",
  "/admin.html",
  "/admin.css",
  "/admin.js",
  "/manifest.json",
  "/logo-dore-brillant-attouia.png",
  "/IMG-20260210-WA0017.jpg",
  "/IMG-20260214-WA0008.jpg",
  "/IMG-20260214-WA0043.jpg",
  "https://fonts.googleapis.com/css2?family=Almarai:wght@300;400;700;800&family=Cairo:wght@400;500;600;700&display=swap"
];

// Install – mise en cache
self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return Promise.allSettled(ASSETS.map(url => cache.add(url).catch(() => {})));
    })
  );
  self.skipWaiting();
});

// Activate – nettoyer les anciens caches
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch – Cache First, then Network
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(response => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(e.request, clone));
        }
        return response;
      }).catch(() => {
        if (e.request.destination === "document") {
          return caches.match("/index.html");
        }
      });
    })
  );
});

// Push Notification
self.addEventListener("push", e => {
  const data = e.data ? e.data.json() : { title: "العطاوية", body: "لديك إشعار جديد" };
  e.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/logo-dore-brillant-attouia.png",
      badge: "/logo-dore-brillant-attouia.png",
      dir: "rtl",
      lang: "ar",
      vibrate: [200, 100, 200],
      data: { url: data.url || "/index.html" },
      actions: [
        { action: "view", title: "عرض الطلب" },
        { action: "close", title: "إغلاق" }
      ]
    })
  );
});

// Clic sur notification
self.addEventListener("notificationclick", e => {
  e.notification.close();
  if (e.action === "close") return;
  const url = e.notification.data?.url || "/index.html";
  e.waitUntil(
    clients.matchAll({ type: "window" }).then(clientList => {
      for (const client of clientList) {
        if (client.url.includes(url) && "focus" in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});

// Message depuis la page principale
self.addEventListener("message", e => {
  if (e.data?.type === "SHOW_NOTIFICATION") {
    const { title, body, url } = e.data;
    self.registration.showNotification(title, {
      body,
      icon: "/logo-dore-brillant-attouia.png",
      dir: "rtl",
      lang: "ar",
      vibrate: [200, 100, 200],
      data: { url: url || "/index.html" }
    });
  }
});
