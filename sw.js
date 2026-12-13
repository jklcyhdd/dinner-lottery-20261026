const CACHE = "dinner-lottery-20261213-v1";
const DISH_IMAGES = [
  "./assets/dishes/dish-illustration-pending.svg",
  "./assets/dishes/razor-clam-egg.svg",
  "./assets/dishes/scallion-steamed-chicken.svg",
  "./assets/dishes/mixed-grilled-fish.svg",
  "./assets/dishes/tomato-shrimp.svg",
  "./assets/dishes/sweet-sour-carp.svg",
  "./assets/dishes/tomato-fish.svg",
  "./assets/dishes/winter-melon-stuffed-pork.svg",
  "./assets/dishes/shrimp-steamed-tofu.svg",
  "./assets/dishes/stuffed-green-pepper.svg",
  "./assets/dishes/winter-melon-rib-soup.svg",
  "./assets/dishes/pumpkin-steamed-chicken.svg",
  "./assets/dishes/steamed-egg.svg",
  "./assets/dishes/tomato-shrimp-tofu-soup.svg",
  "./assets/dishes/scallion-sea-cucumber.webp",
];

const CORE = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./app.js?v=20261213r1",
  "./src/recipes.js",
  "./src/recipes.js?v=20261213r1",
  "./src/state.js",
  "./src/state.js?v=20261213r1",
  "./src/share-card.js",
  "./manifest.webmanifest",
  "./assets/icons/apple-touch-icon.png",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/icon-maskable-512.png",
  "./assets/icons/icon.svg",
];

self.addEventListener("install", (event) => {
  const dishImages = DISH_IMAGES;
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll([...CORE, ...dishImages]))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put("./index.html", copy));
          return response;
        })
        .catch(() => caches.match("./index.html")),
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(
      (cached) =>
        cached ||
        fetch(event.request).then((response) => {
          if (response.ok && new URL(event.request.url).origin === self.location.origin) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(event.request, copy));
          }
          return response;
        }),
    ),
  );
});
