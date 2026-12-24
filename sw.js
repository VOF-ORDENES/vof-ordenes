/* VOF Órdenes – trabajador de la app (24/12/2026).
   SIEMPRE pide primero la versión nueva a internet, así la app se actualiza sola; la copia guardada solo sirve si no hay señal.
   Solo guarda la "cáscara" (página, estilos, programas, íconos). NUNCA guarda datos de órdenes, Excel ni nada que pida clave. */
var C='vof-1',OK=/^\/($|index\.html$|[\w.-]+\.(js|css)$|manifest\.webmanifest$|app\/[\w.-]+\.png$)/;
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin||!OK.test(u.pathname)||r.headers.get('X-VOF-Clave'))return;
 var k=u.origin+(u.pathname==='/index.html'?'/':u.pathname);          /* sin ?v=: solo queda guardada la última versión de cada archivo */
 e.respondWith(fetch(r).then(function(x){if(x.ok){var y=x.clone();e.waitUntil(caches.open(C).then(function(c){return c.put(k,y)}))}return x})
  .catch(function(){return caches.match(k).then(function(x){return x||Response.error()})}))});
