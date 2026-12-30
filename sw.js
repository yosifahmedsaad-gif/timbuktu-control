/*
 * TIMBUKTU — offline app-shell service worker.
 * Caches only same-origin static files. Cross-origin requests (for example
 * the optional Supabase SDK CDN) pass straight through to the network.
 * Auth surfaces, OAuth/OIDC redirect URLs and js/config.js are never
 * intercepted or cached. Bump CACHE_VERSION whenever the static shell changes.
 */
const CACHE_PREFIX = "timbuktu-shell-";
const CACHE_VERSION = "v4";
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;

const APP_SHELL = [
  "./",
  "./index.html",
  "./css/styles.css",
  "./js/config.js",
  "./js/auth.js",
  "./js/bridge.js",
  "./js/help-bot.js",
  "./js/app.js",
  "./manifest.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  // Hardened bypass — never intercept, respond to, or cache these:
  //   • /auth/ surfaces
  //   • redirected requests (request.redirected)
  //   • OAuth / OIDC callback URLs carrying access_token= or code=
  //   • the public js/config.js (always network-fresh, never cached here)
  const pathname = url.pathname || "";
  if (
    pathname.indexOf("/auth/") !== -1 ||
    request.redirected ||
    url.href.indexOf("access_token=") !== -1 ||
    url.href.indexOf("code=") !== -1 ||
    pathname.endsWith("/js/config.js")
  ) {
    return;
  }

  // Pages: network first, fall back to the cached shell when offline.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok && !response.redirected) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy));
          }
          return response;
        })
        .catch(() =>
          caches
            .match("./index.html")
            .then((cached) => cached || caches.match("./"))
            .then((cached) => cached || Response.error())
        )
    );
    return;
  }

  // Static shell assets: cache first, refresh quietly from the network.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || network;
    })
  );
});
