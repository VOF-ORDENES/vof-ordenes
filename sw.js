/* VOF Órdenes – trabajador de la app (24/12/2026).
   La página se pide SIEMPRE primero a internet, así la app se actualiza sola (si la señal tarda más de 3 s abre la guardada y app.js revisa después).
   Los archivos con ?v= nunca cambian: si ya están guardados salen al instante, sin gastar datos.
   Solo guarda la "cáscara" (página, estilos, programas, íconos). NUNCA guarda datos de órdenes, Excel ni nada que pida clave. */
var C='vof-2',OK=/^\/($|index\.html$|[\w.-]+\.(js|css)$|manifest\.webmanifest$|app\/[\w.-]+\.(png|svg)$)/;
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C&&x!=='vof-actas'&&x!=='vof-unificado'}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
function guardar(k,x){return caches.open(C).then(function(c){return c.keys().then(function(L){var p=new URL(k).pathname;   /* solo queda la última versión de cada archivo */
 return Promise.all(L.filter(function(q){return new URL(q.url).pathname===p&&q.url!==k}).map(function(q){return c.delete(q)}))}).then(function(){return c.put(k,x)})})}
self.addEventListener('fetch',function(e){var r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin||!OK.test(u.pathname)||r.headers.get('X-VOF-Clave'))return;
 var pag=u.pathname==='/'||u.pathname==='/index.html',k=u.origin+(pag?'/':u.pathname)+(pag?'':u.search),fija=/^\?v=/.test(u.search);
 function red(){return fetch(r).then(function(x){if(x.ok){var y=x.clone();e.waitUntil(guardar(k,y).catch(function(){}))}return x})}
 function guardada(){return caches.match(k)}
 if(fija){e.respondWith(guardada().then(function(x){return x||red()}));return}
 if(r.mode==='navigate'){e.respondWith(new Promise(function(ok,mal){var t=setTimeout(function(){guardada().then(function(x){if(x)ok(x)})},3000);
  red().then(function(x){clearTimeout(t);ok(x)},function(){clearTimeout(t);guardada().then(function(x){ok(x||Response.error())},mal)})}));return}
 e.respondWith(red().catch(function(){return guardada().then(function(x){return x||Response.error()})}))});
/* 30/12: notificaciones de las órdenes en rojo (avi.js las activa, el servidor las manda) */
self.addEventListener('push',function(e){var m={};try{m=e.data.json()}catch(x){}
 e.waitUntil(self.registration.showNotification(m.t||'VOF Órdenes',{body:m.b||'Hay novedades en las órdenes.',icon:'/app/icono-192.png?v=2',badge:'/app/icono-mono.png',lang:'es',data:{u:m.u||'/?app=1'}}))});
self.addEventListener('notificationclick',function(e){e.notification.close();var u=new URL((e.notification.data||{}).u||'/?app=1',self.location.origin);if(u.origin!==self.location.origin)return;
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(L){var c=L.filter(function(x){var p=new URL(x.url).pathname;return p==='/'||p==='/index.html'})[0];if(c){c.postMessage({vofVer:u.href});return c.focus()}return self.clients.openWindow(u.href)}))});
