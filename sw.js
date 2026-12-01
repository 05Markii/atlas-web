// Atlas web (0.41): funciona sin conexión. Lo de la app (index) se pide primero a la red y, sin red, sale de la caché;
// (ignoreVary: algunos servidores mandan «Vary: Origin» y, si no, la caché no encuentra los JS sin conexión)
// el resto (JS, CSS, fotos de ejercicios, sonidos) sale de la caché y si no está se descarga y se guarda.
// La versión la pone scripts/web-post.mjs al compilar: con cada versión nueva se borra la caché anterior.
const V = 'atlas-1796161921450';
self.addEventListener('install', (e) => {
  // la app entera (JS, CSS, fuentes, iconos, sonidos): la lista la pone scripts/web-post.mjs; las fotos de ejercicios, al verlas
  e.waitUntil(caches.open(V).then((c) => c.addAll(['./', ...["./acorde_calido.mp3","./acorde_calido.wav","./assets/cinzel-latin-600-normal-CH_LB4su.woff","./assets/cinzel-latin-600-normal-Dd5YO2UX.woff2","./assets/cinzel-latin-700-normal-C-gK7hA8.woff","./assets/cinzel-latin-700-normal-Dkw14w9r.woff2","./assets/cinzel-latin-ext-600-normal-BEFdM_VE.woff2","./assets/cinzel-latin-ext-600-normal-BY9Mq9iK.woff","./assets/cinzel-latin-ext-700-normal-C24KFjuG.woff2","./assets/cinzel-latin-ext-700-normal-CORa-yIv.woff","./assets/demo-BGBV2t5x.js","./assets/h-back-DhOKyNwq.webp","./assets/h-back-labels-yPpe5SBz.png","./assets/h-front-Dn_QuimD.webp","./assets/h-front-labels-aNz7WHPy.png","./assets/index-B3wbYzwK.js","./assets/index-BZmN6Ku7.css","./assets/m-back-B4P_dFZJ.webp","./assets/m-back-labels-CfLz_hLy.png","./assets/m-front-CYGk6xXD.webp","./assets/m-front-labels-Ciu5eX8X.png","./assets/web-B6AqqKQd.js","./assets/web-BwRSx7sD.js","./assets/web-CGVXWXLK.js","./assets/web-CakA2s0w.js","./assets/web-DvNzVZyW.js","./assets/web-kaQzU2FW.js","./assets/web-nqGBwfk1.js","./cristal_doble.mp3","./cristal_doble.wav","./destello.mp3","./destello.wav","./exercises.json","./golpe_tambor.mp3","./golpe_tambor.wav","./gong.ogg","./gong.wav","./gong_bronce.mp3","./gong_bronce.wav","./icons/icon-180.png","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./index.html","./logo.png","./madera_seca.mp3","./madera_seca.wav","./manifest.webmanifest","./privacidad.html","./pulso_digital.mp3","./pulso_digital.wav","./toque_retro.mp3","./toque_retro.wav"]])));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then((res) => { const cp = res.clone(); caches.open(V).then((c) => c.put('./index.html', cp)); return res; }).catch(() => caches.match('./index.html', { ignoreVary: true })));
    return;
  }
  e.respondWith(caches.match(r, { ignoreVary: true }).then((hit) => hit || fetch(r).then((res) => {
    if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); }
    return res;
  })));
});
