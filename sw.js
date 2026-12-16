// Atlas web (0.41): funciona sin conexión. Lo de la app (index) se pide primero a la red y, sin red, sale de la caché;
// (ignoreVary: algunos servidores mandan «Vary: Origin» y, si no, la caché no encuentra los JS sin conexión)
// el resto (JS, CSS, fotos de ejercicios, sonidos) sale de la caché y si no está se descarga y se guarda.
// La versión la pone scripts/web-post.mjs al compilar: con cada versión nueva se borra la caché anterior.
const V = 'atlas-1797432621042';
// (0.57.2) «Compartir → Atlas» con la web instalada (Android): el archivo llega por POST a ./share-target (share_target del
// manifiesto), se deja en esta caché y se abre la app con ?compartido=1, que lo lee (logic/sharedImport.ts)
const SHARED = 'atlas-compartido';
self.addEventListener('install', (e) => {
  // la app entera (JS, CSS, fuentes, iconos, sonidos): la lista la pone scripts/web-post.mjs; las fotos de ejercicios, al verlas
  e.waitUntil(caches.open(V).then((c) => c.addAll(['./', ...["./acorde_calido.mp3","./acorde_calido.wav","./assets/cinzel-latin-600-normal-CH_LB4su.woff","./assets/cinzel-latin-600-normal-Dd5YO2UX.woff2","./assets/cinzel-latin-700-normal-C-gK7hA8.woff","./assets/cinzel-latin-700-normal-Dkw14w9r.woff2","./assets/cinzel-latin-ext-600-normal-BEFdM_VE.woff2","./assets/cinzel-latin-ext-600-normal-BY9Mq9iK.woff","./assets/cinzel-latin-ext-700-normal-C24KFjuG.woff2","./assets/cinzel-latin-ext-700-normal-CORa-yIv.woff","./assets/de-DhxuMIIQ.js","./assets/demo-b6PLJLBC.js","./assets/en-ZfUFt7Fl.js","./assets/fr-y9dftpt7.js","./assets/h-back-DhOKyNwq.webp","./assets/h-back-labels-D81zLC92.png","./assets/h-front-Dn_QuimD.webp","./assets/h-front-labels-BY3T_pZ_.png","./assets/index-Ash1t0Wz.css","./assets/index-nw5lbbib.js","./assets/it-DZSd-3Is.js","./assets/ja-Nr_2ivJi.js","./assets/m-back-B4P_dFZJ.webp","./assets/m-back-labels-B4eidjY3.png","./assets/m-front-CYGk6xXD.webp","./assets/m-front-labels-D02713lh.png","./assets/ru-g4y9_cTp.js","./assets/web-1cKYcOaX.js","./assets/web-BLuq4SSn.js","./assets/web-BNTlPP_H.js","./assets/web-Bith9aFn.js","./assets/web-CRLccQlS.js","./assets/web-Ci2ywJ6Q.js","./assets/web-DagKWDiF.js","./cristal_doble.mp3","./cristal_doble.wav","./destello.mp3","./destello.wav","./exercises.json","./golpe_tambor.mp3","./golpe_tambor.wav","./gong.ogg","./gong.wav","./gong_bronce.mp3","./gong_bronce.wav","./icons/icon-180.png","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./index.html","./licencias.txt","./logo.png","./madera_seca.mp3","./madera_seca.wav","./manifest.webmanifest","./privacidad.html","./pulso_digital.mp3","./pulso_digital.wav","./toque_retro.mp3","./toque_retro.wav"]])));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('atlas-') && k !== V && k !== SHARED).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method === 'POST' && new URL(r.url).origin === location.origin && new URL(r.url).pathname.endsWith('/share-target')) {
    e.respondWith((async () => {
      try {
        const fd = await r.formData();
        const f = fd.get('file');
        const isFile = f && typeof f !== 'string';
        if (isFile && f.size > 40 * 1024 * 1024) throw new Error('Archivo demasiado grande');
        // sin archivo (un sitio de Google Maps): título, texto y enlace juntos
        const text = isFile ? await f.text() : ['title', 'text', 'url'].map((k) => String(fd.get(k) || '').trim()).filter((x, i, a) => x && a.indexOf(x) === i).join('\n');
        if (text.length > 40 * 1024 * 1024) throw new Error('Archivo demasiado grande');
        const c = await caches.open(SHARED);
        await c.put('./__compartido__', new Response(text, { headers: { 'x-name': encodeURIComponent(isFile ? f.name : '') } }));
      } catch (err) { /* se abre la app igualmente */ }
      return Response.redirect(new URL('./?compartido=1', self.registration.scope).href, 303);
    })());
    return;
  }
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
