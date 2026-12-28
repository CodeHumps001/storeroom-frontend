const CACHE_NAME = "storeroom-static-v1";
const OFFLINE_URL = "/offline";
const STATIC_DESTINATIONS = new Set(["script", "style", "image", "font"]);

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.add(OFFLINE_URL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
    ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => (await caches.match(OFFLINE_URL)) || Response.error()),
    );
    return;
  }

  if (STATIC_DESTINATIONS.has(request.destination)) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          }),
      ),
    );
  }
});

self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (error) {
    console.error("Could not parse push notification payload", error);
  }

  const title = typeof payload.title === "string" ? payload.title : "Storeroom";
  const body = typeof payload.body === "string" ? payload.body : "You have a new update.";
  const url = typeof payload.url === "string" ? payload.url : "/dashboard";
  const tag = typeof payload.tag === "string" ? payload.tag : "storeroom-update";

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: "/logo.jpeg",
      badge: "/logo.jpeg",
      tag,
      data: { url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const requestedUrl =
    typeof event.notification.data?.url === "string"
      ? event.notification.data.url
      : "/dashboard";
  let targetUrl;
  try {
    targetUrl = new URL(requestedUrl, self.location.origin);
    if (targetUrl.origin !== self.location.origin) targetUrl = new URL("/dashboard", self.location.origin);
  } catch {
    targetUrl = new URL("/dashboard", self.location.origin);
  }

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (clients) => {
      const currentClient = clients.find((client) => new URL(client.url).origin === self.location.origin);
      if (currentClient) {
        await currentClient.navigate(targetUrl.href);
        return currentClient.focus();
      }
      return self.clients.openWindow(targetUrl.href);
    }),
  );
});
