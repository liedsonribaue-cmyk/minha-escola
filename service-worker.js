
const CACHE_NAME = "minha-escola-v2";

const ARQUIVOS = [
    "./",
    "./index.html",
    "./manifest.json",
    "./minha-escola-icon-192.png",
    "./minha-escola-icon-512.png"
];

self.addEventListener("install", evento => {
    evento.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(ARQUIVOS);
        })
    );

    self.skipWaiting();
});

self.addEventListener("activate", evento => {
    evento.waitUntil(
        caches.keys().then(chaves => {
            return Promise.all(
                chaves
                    .filter(chave => chave !== CACHE_NAME)
                    .map(chave => caches.delete(chave))
            );
        })
    );

    self.clients.claim();
});

self.addEventListener("fetch", evento => {
    evento.respondWith(
        caches.match(evento.request).then(resposta => {
            return resposta || fetch(evento.request);
        })
    );
});
