
const CACHE_NAME = "minha-escola-v4";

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
                    .filter(chave =>
                        chave.startsWith("minha-escola-") &&
                        chave !== CACHE_NAME
                    )
                    .map(chave => caches.delete(chave))
            );
        })
    );

    self.clients.claim();
});

self.addEventListener("fetch", evento => {
    const pedido = evento.request;

    if (pedido.method !== "GET") return;

    const url = new URL(pedido.url);

    if (url.origin !== self.location.origin) return;

    if (pedido.mode === "navigate") {
        evento.respondWith(
            fetch(pedido)
                .then(resposta => {
                    const copia = resposta.clone();

                    caches.open(CACHE_NAME).then(cache => {
                        cache.put("./index.html", copia);
                    });

                    return resposta;
                })
                .catch(() => {
                    return caches.match(pedido)
                        .then(resposta => resposta || caches.match("./index.html"));
                })
        );
        return;
    }

    evento.respondWith(
        caches.match(pedido).then(resposta => {
            return resposta || fetch(pedido);
        })
    );
});
