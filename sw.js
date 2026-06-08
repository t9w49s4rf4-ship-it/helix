// HELIX Service Worker v1
// Strategy: Cache-first for assets, network-first for API calls

const CACHE_NAME = "helix-v1";
const STATIC_CACHE = "helix-static-v1";

const PRECACHE_ASSETS = [
  "/",
  "/index.html",
  "/manifest.json",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

// ── Install: precache core assets ──────────────────────────────
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then(cache => {
      return cache.addAll(PRECACHE_ASSETS).catch(() => {
        // Silently fail on individual asset misses during install
      });
    }).then(() => self.skipWaiting())
  );
});

// ── Activate: clean up old caches ──────────────────────────────
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== CACHE_NAME && k !== STATIC_CACHE)
          .map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

// ── Fetch: routing strategy ─────────────────────────────────────
self.addEventListener("fetch", event => {
  const { request } = event;
  const url = new URL(request.url);

  // Never intercept API calls — always go to network
  if (url.pathname.startsWith("/api/")) {
    return;
  }

  // Never intercept cross-origin requests (fonts, CDN, etc.)
  if (url.origin !== location.origin) {
    return;
  }

  // HTML navigation: network-first, fall back to cached index
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(res => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(request, clone));
          return res;
        })
        .catch(() => caches.match("/index.html"))
    );
    return;
  }

  // JS/CSS/images: cache-first, update in background
  event.respondWith(
    caches.match(request).then(cached => {
      const networkFetch = fetch(request).then(res => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(request, clone));
        }
        return res;
      }).catch(() => cached);

      return cached || networkFetch;
    })
  );
});

// ── Background sync: queue log entries when offline ────────────
self.addEventListener("sync", event => {
  if (event.tag === "sync-logs") {
    // Future: sync queued offline logs to server
    console.log("[HELIX SW] Background sync triggered");
  }
});

// ── Push notifications (future protocol reminders) ─────────────
self.addEventListener("push", event => {
  if (!event.data) return;
  const data = event.data.json();
  event.waitUntil(
    self.registration.showNotification(data.title || "HELIX", {
      body: data.body || "Time to log your outcomes.",
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-72.png",
      data: { url: data.url || "/" },
      actions: [
        { action: "log", title: "Log Now" },
        { action: "dismiss", title: "Later" }
      ]
    })
  );
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  if (event.action === "log") {
    clients.openWindow("/?tab=log");
  } else {
    clients.openWindow(event.notification.data?.url || "/");
  }
});
