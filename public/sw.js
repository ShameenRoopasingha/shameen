self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// Network-only pass-through so authenticated CMS routes never serve stale cached sessions.
self.addEventListener("fetch", () => {});
