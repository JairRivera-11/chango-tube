self.addEventListener("fetch", (event) => {
  if (
    event.request.destination === "image" &&
    new URL(event.request.url).origin === location.origin
  )
    event.respondWith(
      caches.open("covers-v1").then(
        async (cache) =>
          (await cache.match(event.request)) ||
          fetch(event.request).then((r) => {
            if (r.ok) cache.put(event.request, r.clone());
            return r;
          }),
      ),
    );
});
