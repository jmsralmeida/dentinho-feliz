/* Guarda o jogo no aparelho para funcionar sem internet depois da primeira visita. */
const VERSAO = 'dentinho-v5';
const ARQUIVOS = ["./", "index.html", "css/style.css", "js/assets.js", "js/game.js", "manifest.webmanifest", "assets/img/arcada.png", "assets/img/bala.png", "assets/img/banana.png", "assets/img/bichinho-anim.webp", "assets/img/bichinho.png", "assets/img/brocolis.png", "assets/img/caixinha-aberta.png", "assets/img/caixinha.png", "assets/img/cenoura.png", "assets/img/chocolate.png", "assets/img/chupeta.png", "assets/img/dente-acenando.png", "assets/img/dente-bichinho.png", "assets/img/dente-brilhando.png", "assets/img/dente-carie.png", "assets/img/dente-dor.png", "assets/img/dente-feliz.png", "assets/img/dente-triste.png", "assets/img/dentista-menina.png", "assets/img/dentista-menino.png", "assets/img/dentistas-juntos.png", "assets/img/escova.png", "assets/img/estrela.png", "assets/img/fada-anim.webp", "assets/img/fada.png", "assets/img/fio-dental.png", "assets/img/fio-dental-caixa.png", "assets/img/fundo-dentinhos.jpg", "assets/img/laranja.png", "assets/img/maca.png", "assets/img/milho.png", "assets/img/morango.png", "assets/img/pasta.png", "assets/img/pirulito.png", "assets/img/pizza.png", "assets/img/refri.png", "assets/img/travesso-bala.png", "assets/img/travesso-chocolate.png", "assets/img/travesso-pirulito.png", "assets/img/travesso-refri.png"];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
// Rede primeiro (pega sempre a versão nova); sem internet, usa a cópia guardada.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r && (r.ok || r.type === 'opaque')) { const copia = r.clone(); caches.open(VERSAO).then((c) => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
