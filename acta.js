/* Actas PDF sin salir de la página (25/12, Yair): en el celular se abren encima, a pantalla completa, y con la flecha o el botón de atrás
   se vuelve a donde iba; en el computador se abren en otra pestaña (acta.html).
   25/12: el acta llega ya pintada, una imagen liviana por hoja (orden.hojas, ~1 MB, lo arma espejo_api.py), y se va viendo a medida que
   baja. El PDF original solo se pide al acercar (y solo los pedazos de esa hoja), al descargar o en "Lector normal".
   Se van adelantando: al pasar el cursor por el botón, al abrir la orden y las que siguen en la lista. Lo adelantado queda 2 horas en el
   equipo, máximo 40 actas, y se borra si no hay clave. */
(function(){
var SRV=/(^|\.)duckdns\.org$/.test(location.hostname)?location.origin:'https://vof-ordenes.duckdns.org',MEM={},IDX=null;
function guar(k){try{return localStorage.getItem(k)||''}catch(e){return''}}
function claves(){var a=guar('vof_clave_equipo'),b=SRV===location.origin?'':guar('vof_srv_clave');return[b,a].filter(Boolean)}
/* 27/12 (Yair): las fotos de las actas (.hojas) van en su propia carpeta, aparte de los PDF */
async function pide(ruta,sig){if(/\.hojas$/.test(ruta)){var f=await pideEn('actas_fotos/',ruta,sig);if(f.status!==404)return f}return pideEn('actas/',ruta,sig)}
async function pideEn(dir,ruta,sig){var C=claves(),r=null;if(!C.length)throw new Error('Primero entra a la página con la clave del equipo.');
 for(var i=0;i<C.length;i++){r=await fetch(SRV+'/RESULTADO/'+dir+ruta,{headers:{'X-VOF-Clave':C[i]},cache:'no-store',signal:sig});if(r.status!==401)return r}return r}
function indice(){if(IDX&&Date.now()-IDX.t<60000)return IDX.p;
 IDX={t:Date.now(),p:pide('_lista.json').then(function(r){if(!r.ok)throw new Error('lista '+r.status);return r.json()})};IDX.p.catch(function(){IDX=null});return IDX.p}
async function leer(r,avisa){var tot=+r.headers.get('Content-Length')||0;if(!r.body||!r.body.getReader)return new Uint8Array(await r.arrayBuffer());
 var R=r.body.getReader(),P=[],n=0;for(;;){var x=await R.read();if(x.done)break;P.push(x.value);n+=x.value.length;if(avisa&&tot)avisa(Math.min(99,Math.round(n/tot*100)))}
 var u=new Uint8Array(n),k=0;P.forEach(function(p){u.set(p,k);k+=p.length});return u}
function esPdf(u){return u&&u.length>500&&u[0]===37&&u[1]===80&&u[2]===68&&u[3]===70}
async function puente(id,sig){var U=(window.VOF_PUENTE||'').trim(),cl=guar('vof_clave_equipo');if(!/^https?:/.test(U)||!cl)return null;
 var r=await fetch(U,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({accion:'bajar',clave:cl,id:id}),redirect:'follow',signal:sig}),j=await r.json();
 if(!j.ok||!j.blob)return null;var s=atob(String(j.blob).replace(/[\r\n\s]+/g,'').replace(/-/g,'+').replace(/_/g,'/')),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
async function bytes(o,avisa,sig,id){o=String(o).replace(/\D/g,'');if(!o)throw new Error('Falta el número de la orden.');if(MEM[o])return MEM[o];
 var u=null,r=null;try{r=await pide(o+'.pdf',sig);if(r.status===401)throw new Error('La clave guardada no sirve. Entra otra vez a la página.');if(r.ok)u=await leer(r,avisa)}
 catch(e){if(e.name==='AbortError'||/clave/.test(e.message))throw e}
 if(!esPdf(u)){u=null;if(!id)try{id=((await indice()).d||{})[o]}catch(e){}
  if(id)u=await puente(id,sig)}
 if(!esPdf(u))throw new Error(id||!r?'No se pudo traer el acta. Revisa la señal e intenta otra vez.':'No hay acta guardada de la orden '+o+'.');
 var k=Object.keys(MEM);if(k.length>=3)delete MEM[k[0]];MEM[o]=u;return u}
/* ---- actas adelantadas (caché del navegador, compartida con la pestaña del acta) ---- */
var CA='vof-actas',CT=72e5,AD=null;
function llave(o){return location.origin+'/acta-guardada/'+o}
async function lee(o,cr){try{if(!claves().length)return null;var c=await caches.open(CA),r=await c.match(llave(o));if(!r)return null;if(Date.now()-r.headers.get('x-t')>CT){c.delete(llave(o));return null}var u=new Uint8Array(await r.arrayBuffer());return cr||esPdf(u)?u:null}catch(e){return null}}
async function guarda(o,u){try{var c=await caches.open(CA);await c.put(llave(o),new Response(u,{headers:{'x-t':String(Date.now())}}));var L=await c.keys();for(var i=0;i<L.length-40;i++)await c.delete(L[i])}catch(e){}}
(async function(){try{if(!claves().length){caches.delete(CA);return}var c=await caches.open(CA),L=await c.keys();for(var i=0;i<L.length;i++){var r=await c.match(L[i]);if(!r||Date.now()-r.headers.get('x-t')>CT)await c.delete(L[i])}}catch(e){}})();
function para(){if(AD){AD.ab.abort();AD=null}}
async function adelanta(o){o=String(o||'').replace(/\D/g,'');var n=navigator.connection;if(!o||!window.caches||(AD&&AD.o===o)||(n&&(n.saveData||/2g/.test(n.effectiveType||''))))return;para();var A=AD={o:o,ab:new AbortController()};
 try{if(!(await lee(o+'.h',1))&&!(await lee(o))&&AD===A){var r=await pide(o+'.hojas',A.ab.signal),u;if(r.ok){u=await leer(r);if(cabeza(u))await guarda(o+'.h',u)}else if(r.status===404){r=await pide(o+'.pdf',A.ab.signal);if(r.ok){u=await leer(r);if(esPdf(u))await guarda(o,u)}}}}catch(e){}finally{if(AD===A)AD=null}}
/* encabezado de orden.hojas: {h:[[ancho,alto,bytes]…]} y dónde empiezan las imágenes */
function cabeza(u){if(!u||u.length<9||String.fromCharCode(u[0],u[1],u[2],u[3],u[4])!=='VOFH1')return null;var n=new DataView(u.buffer,u.byteOffset).getUint32(5,true);if(u.length<9+n)return null;
 return{h:JSON.parse(new TextDecoder().decode(u.subarray(9,9+n))).h,ini:9+n}}
/* va entregando cada hoja apenas termina de llegar; devuelve false si el acta todavía no está en hojas */
async function hojas(o,sig,alEmpezar,hoja){var u=await lee(o+'.h',1),c=null,k=0,p=0,n=0,B=null,yo=!!u;
 function da(){if(!c){c=cabeza(B.subarray(0,n));if(!c)return;p=c.ini;alEmpezar(c.h)}while(k<c.h.length&&n>=p+c.h[k][2]){hoja(k,new Blob([B.slice(p,p+c.h[k][2])],{type:'image/webp'}));p+=c.h[k][2];k++}}
 if(u){B=u;n=u.length;da();return!!c}
 var r=await pide(o+'.hojas',sig);if(r.status===401)throw new Error('La clave guardada no sirve. Entra otra vez a la página.');if(!r.ok)return false;
 var R=r.body.getReader();B=new Uint8Array(+r.headers.get('Content-Length')||2e6);
 for(;;){var x=await R.read();if(x.done)break;if(n+x.value.length>B.length){var g=new Uint8Array(2*(n+x.value.length));g.set(B.subarray(0,n));B=g}B.set(x.value,n);n+=x.value.length;da()}
 if(!c)return false;if(k<c.h.length)throw new Error('network');guarda(o+'.h',B.slice(0,n));return true}
/* lector de PDF: se carga solo cuando hace falta */
var LP='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/',LPP=null;
function lector(){if(window.pdfjsLib)return Promise.resolve();return LPP||(LPP=new Promise(function(si,no){var e=document.createElement('script');e.src=LP+'pdf.min.js';e.onload=si;e.onerror=function(){LPP=null;no(new Error('No cargó el lector de PDF. Revisa la conexión.'))};document.head.appendChild(e)}))}
/* abre el PDF original: guardado, o por pedazos del servidor (varios a la vez), o entero por el camino de respaldo */
async function documento(o,avisa,sig,id){var L=lector(),u=MEM[o]||await lee(o),r=null;
 if(!u)try{for(var C=claves(),i=0;i<C.length;i++){r=await fetch(SRV+'/RESULTADO/actas/'+o+'.pdf',{headers:{'X-VOF-Clave':C[i],Range:'bytes=0-131071'},cache:'no-store',signal:sig});if(r.status!==401)break}}catch(e){if(e.name==='AbortError')throw e;r=null}
 await L;var G=pdfjsLib.GlobalWorkerOptions;if(!G.workerSrc)G.workerSrc=LP+'pdf.worker.min.js';
 var ab=function(x){x.verbosity=0;x.isEvalSupported=false;return pdfjsLib.getDocument(x).promise};if(u)return ab({data:new Uint8Array(u)});
 var tot=r&&r.status===206?+(/\/(\d+)$/.exec(r.headers.get('Content-Range')||'')||[])[1]:0;
 if(tot>131072){var ini=new Uint8Array(await r.arrayBuffer()),T=new pdfjsLib.PDFDataRangeTransport(tot,ini);
  T.requestDataRange=async function(a,b){for(var k=0;k<4;k++)try{var x=await fetch(SRV+'/RESULTADO/actas/'+o+'.pdf',{headers:{'X-VOF-Clave':C[i],Range:'bytes='+a+'-'+(b-1)},cache:'no-store',signal:sig});if(x.status!==206)throw 0;T.onDataRange(a,new Uint8Array(await x.arrayBuffer()));return}catch(e){if(sig&&sig.aborted)return;await new Promise(function(z){setTimeout(z,600*(k+1))})}};
  return ab({range:T,rangeChunkSize:131072,disableStream:true,disableAutoFetch:true})}
 return ab({data:new Uint8Array(await bytes(o,avisa,sig,id))})}
function bajar(o,u){var a=document.createElement('a'),b=URL.createObjectURL(new Blob([u],{type:'application/pdf'}));a.href=b;a.download='Acta '+o+'.pdf';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(b)},60000)}
function movil(){return innerWidth<=760||(window.matchMedia&&matchMedia('(hover:none) and (pointer:coarse)').matches)}

/* ---- visor: encima de la página en el celular, pestaña completa en el computador (V.pc) ---- */
var V=null;
function css(){if(document.getElementById('vacS'))return;var s=document.createElement('style');s.id='vacS';
 s.textContent='#vac{position:fixed;inset:0;z-index:99999;background:#e6e8f0;display:flex;flex-direction:column;font:15px/1.35 Inter,system-ui,sans-serif;color:#1d2340}'+
 '#vac .h{display:flex;align-items:center;gap:6px;padding:calc(env(safe-area-inset-top,0px) + 6px) 8px 6px;background:#fff;border-bottom:1px solid #d9dcea}'+
 '#vac .h b{flex:1;font-size:16px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#vac .h span{font-size:13px;color:#5a6184}'+
 '#vac .h button{width:44px;height:44px;border:0;background:none;border-radius:12px;color:#4a5cf0;display:grid;place-items:center;padding:0}#vac .h button:active{background:#eceefb}'+
 '#vac .z{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y;overscroll-behavior:contain}#vac .p{transform-origin:0 0;padding-bottom:env(safe-area-inset-bottom,0px)}'+
 '#vac .pg>img{position:absolute;left:50%;top:50%;display:block}#vac .pg>canvas{position:absolute;inset:0}#vac .pg{background:#fff;overflow:hidden;margin:0 0 8px;position:relative}#vac .pg:not(.ya)::after{content:"Cargando la hoja…";position:absolute;top:min(40%,200px);left:0;right:0;text-align:center;color:#8a90b0}'+
 '#vac.pc .h{height:48px;box-sizing:border-box;padding:0 14px;gap:4px}#vac.pc .h b{font-size:15px}#vac.pc .h span{padding:0 10px}#vac.pc .h button{width:auto;min-width:36px;height:34px;padding:0 10px;border-radius:9px;font:600 13.5px Inter,system-ui,sans-serif;cursor:pointer}#vac.pc .h button:hover{background:#eceefb}#vac.pc .h button.f{background:#4a5cf0;color:#fff;margin-left:6px}#vac.pc .h button:focus-visible{outline:3px solid #aab4ff}#vac.pc .p{margin:0 auto}#vac.pc .pg{box-shadow:0 1px 4px rgba(20,25,60,.18);margin-bottom:12px}#vac iframe{flex:1;border:0;width:100%}#vac canvas{display:block;width:100%;height:100%}'+
 '#vac .m{padding:28vh 24px 0;text-align:center;color:#5a6184}#vac .m button{margin-top:14px;height:44px;padding:0 20px;border:0;border-radius:12px;background:#4a5cf0;color:#fff;font:600 15px Inter,system-ui,sans-serif}';
 document.head.appendChild(s)}
var FL='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
 BJ='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>';
function cierra(){if(!V)return;var v=V;V=null;v.ab.abort();clearTimeout(v.t);if(v.pdf)try{v.pdf.destroy()}catch(e){}(v.url||[]).forEach(function(x){URL.revokeObjectURL(x)});v.el.remove();document.documentElement.style.overflow=v.ov}
window.addEventListener('popstate',function(){cierra()});
window.addEventListener('resize',function(){if(V&&V.pdf&&V.z.clientWidth!==V.w1)acomoda()});
function abre(o,id){if(V)return;css();var el=document.createElement('div');el.id='vac';el.setAttribute('role','dialog');el.setAttribute('aria-label','Acta '+o);
 el.innerHTML='<div class="h"><button type="button" aria-label="Volver">'+FL+'</button><b>Acta '+o+'</b><span></span><button type="button" aria-label="Descargar" hidden>'+BJ+'</button></div><div class="z"><div class="p"></div></div>';
 document.body.appendChild(el);var B=el.querySelectorAll('.h button');
 V={o:o,id:id,el:el,z:el.querySelector('.z'),p:el.querySelector('.p'),n:el.querySelector('.h span'),b:B[1],e:1,pg:[],ab:new AbortController(),ov:document.documentElement.style.overflow};
 document.documentElement.style.overflow='hidden';history.pushState({acta:o},'');
 B[0].onclick=function(){history.back()};gestos(V);carga(V)}
function dice(v,t,otra){v.p.innerHTML='<div class="m"></div>';var m=v.p.firstChild;m.textContent=t;if(otra){m.appendChild(document.createElement('br'));var b=document.createElement('button');b.type='button';b.textContent='Intentar otra vez';b.onclick=function(){carga(v)};m.appendChild(b)}}
async function carga(v){dice(v,'Abriendo el acta…');v.b.hidden=true;v.pg=[];v.hj=false;
 var arma=function(L){v.p.innerHTML='';v.pg=L;L.forEach(function(g){g.d=document.createElement('div');g.d.className='pg';v.p.appendChild(g.d)});if(!v.sc){v.sc=1;v.z.addEventListener('scroll',function(){v.mv=Date.now();numero(v);clearTimeout(v.t);v.t=setTimeout(function(){pinta(v)},90)},{passive:true})}};
 try{para();v.b.onclick=async function(){v.b.disabled=true;var t=v.b.innerHTML;try{bajar(v.o,await entero(v,function(p){if(v.pc)v.b.textContent=p+' %'}))}catch(e){}v.b.innerHTML=t;v.b.disabled=false};
  var ok=false;try{ok=await hojas(v.o,v.ab.signal,function(h){if(V!==v)return;v.hj=true;v.b.hidden=false;arma(h.map(function(x,i){return{i:i+1,ow:x[0],oh:x[1],p:null,k:0}}));giro(v);acomoda()},
   function(i,b){if(V!==v)return;var g=v.pg[i],m=new Image();m.alt='Hoja '+(i+1);m.draggable=false;m.src=URL.createObjectURL(b);v.url=(v.url||[]).concat(m.src);g.m=m;foto(v,g);g.d.insertBefore(m,g.d.firstChild);m.onload=function(){g.d.classList.add('ya')}})}
  catch(e){if(v.hj||e.name==='AbortError'||/clave/.test(e.message))throw e}
  if(V!==v||ok)return;
  var D=await documento(v.o,function(p){if(V===v)dice(v,'Abriendo el acta… '+p+' %')},v.ab.signal,v.id);if(V!==v){D.destroy();return}v.pdf=D;v.b.hidden=false;
  var p1=await D.getPage(1),L=[];if(V!==v)return;for(var i=1;i<=D.numPages;i++)L.push({i:i,p:i===1?p1:null,k:0});   /* las demás hojas se piden al llegar a ellas; mientras, se les pone el tamaño de la primera */
  arma(L);giro(v);acomoda();resto(v,D)}
 catch(e){if(V===v&&e.name!=='AbortError')dice(v,e.message&&!/fetch|network|unexpected/i.test(e.message)?e.message:'No se pudo abrir el acta. Revisa la conexión.',true)}}
/* el PDF completo, para descargar o imprimir */
async function entero(v,avisa){var u=await lee(v.o);if(u)return u;u=await bytes(v.o,avisa,v.ab.signal,v.id);guarda(v.o,u);return u}
/* la imagen de la hoja dentro de su cuadro, también girada */
function foto(v,g){if(!g.m||!g.pw)return;var t=(v.r||0)%180;g.m.style.width=(t?g.ph:g.pw)+'px';g.m.style.height=(t?g.pw:g.ph)+'px';g.m.style.transform='translate(-50%,-50%) rotate('+(v.r||0)+'deg)'}
/* cuando lo que se ve ya está pintado y nadie está moviendo la hoja, se van trayendo las demás una por una y al final queda guardada */
async function resto(v,D){var es=function(m){return new Promise(function(k){setTimeout(k,m)})};
 try{for(var i=1;i<=D.numPages;i++){do{await es(i===1?1200:60)}while(V===v&&(v.pin||!v.p.querySelector('.ya')||Date.now()-(v.mv||0)<700));if(V!==v)return;var g=v.pg[i-1];if(!g)return;if(g.c)continue;var p=g.p||await D.getPage(i);if(V!==v)return;await p.getOperatorList();if(!g.c&&!v.pin)p.cleanup()}
  guarda(v.o,await D.getData())}catch(e){}}
function giro(v){v.pg.forEach(function(g){if(g.ow&&!g.p){var t=(v.r||0)%180;g.w=t?g.oh:g.ow;g.h=t?g.ow:g.oh;return}var p=g.p||v.pg[0].p;g.ro=(p.rotate+(v.r||0))%360;var s=p.getViewport({scale:1,rotation:g.ro});g.w=s.width;g.h=s.height})}
function numero(v){var y=v.z.scrollTop+v.z.clientHeight/2,n=1;v.pg.forEach(function(g,i){if(g.d.offsetTop<=y)n=i+1});v.n.textContent=n+' de '+v.pg.length}
function acomoda(){var v=V;v.w1=v.z.clientWidth;v.w0=v.pc?Math.min(v.w1-24,1150):v.w1;medidas(v);numero(v);pinta(v)}
function medidas(v){var w=v.w0*v.e;v.p.style.width=w+'px';v.pg.forEach(function(g){g.pw=w;g.ph=w*g.h/g.w;g.d.style.height=g.ph+'px';foto(v,g)})}
/* se dibujan solo las hojas que se ven y la siguiente; las lejanas se sueltan para no llenar la memoria */
/* con las hojas livianas basta hasta su tamaño (1400 puntos); al acercar más se pide el original y se pinta encima */
function nitida(v){if(!v.hj)return true;if(v.w0*v.e*Math.min(devicePixelRatio||1,3)>1650){if(v.pdf)return true;if(!v.pd){v.pd=true;documento(v.o,null,v.ab.signal,v.id).then(function(D){if(V!==v){D.destroy();return}v.pdf=D;pinta(v)}).catch(function(){v.pd=false})}return false}
 v.pg.forEach(function(g){if(g.c){g.c.width=g.c.height=0;g.c.remove();g.c=null;g.k=0}});return false}
async function pinta(v){if(!nitida(v))return;if(v.pin){v.otra=true;return}v.pin=true;
 try{do{v.otra=false;var a=v.z.scrollTop,h=v.z.clientHeight,w=v.w0*v.e,O=v.pg.slice(),q=function(g){return g.d.offsetTop+g.d.offsetHeight>a&&g.d.offsetTop<a+h?0:g.d.offsetTop>=a+h?1:2};
  O.sort(function(x,y){return q(x)-q(y)||x.d.offsetTop-y.d.offsetTop});   /* primero lo que se está viendo */
  for(var i=0;i<O.length&&V===v;i++){var g=O[i],y=g.d.offsetTop,al=g.d.offsetHeight;
   if(y+al<a-h*1.5||y>a+h*(v.hj?1.2:2.5)){if(g.c){g.c.width=g.c.height=0;g.c.remove();g.c=null;g.k=0;if(!g.m)g.d.classList.remove('ya')}continue}
   if(!g.p){g.p=await v.pdf.getPage(g.i);if(V!==v)return;var w0=g.w,h0=g.h;giro(v);if(Math.abs(g.h/g.w-h0/w0)>.002)medidas(v)}
   var e=Math.min(w*Math.min(devicePixelRatio||1,3)/g.w,Math.sqrt(9e6/(g.w*g.h)));if(g.c&&g.kr===g.ro&&Math.abs(g.k-e)<.01)continue;
   var c=document.createElement('canvas'),kr=g.ro,vp=g.p.getViewport({scale:e,rotation:kr});c.width=Math.round(vp.width);c.height=Math.round(vp.height);
   await g.p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;if(V!==v)return;
   g.d.appendChild(c);if(g.c){g.c.remove();g.c.width=0}g.c=c;g.k=e;g.kr=kr;g.d.classList.add('ya');if(v.otra)break}
 }while(v.otra&&V===v)}catch(e){}finally{v.pin=false}}
function zoom(v,e,x,y){e=Math.max(v.pc?.4:1,Math.min(6,e));var k=e/v.e,sx=(v.z.scrollLeft+x)*k-x,sy=(v.z.scrollTop+y)*k-y;v.e=e;v.p.style.transform='';medidas(v);v.z.scrollLeft=sx;v.z.scrollTop=sy;numero(v);pinta(v)}
function gestos(v){var z=v.z,P=null,ult=0,ux=0,uy=0,mov=false;
 function dos(e){var r=z.getBoundingClientRect(),a=e.touches[0],b=e.touches[1];return{d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),x:(a.clientX+b.clientX)/2-r.left,y:(a.clientY+b.clientY)/2-r.top}}
 z.addEventListener('touchstart',function(e){mov=false;if(e.touches.length===2&&v.pg.length){var q=dos(e);P={d:q.d,x:q.x,y:q.y,k:1};e.preventDefault()}},{passive:false});
 z.addEventListener('touchmove',function(e){mov=true;if(!P||e.touches.length!==2)return;e.preventDefault();var q=dos(e);P.k=Math.max(1/v.e,Math.min(6/v.e,q.d/P.d));
  var ox=z.scrollLeft+P.x,oy=z.scrollTop+P.y;v.p.style.transform='translate('+(ox-ox*P.k)+'px,'+(oy-oy*P.k)+'px) scale('+P.k+')'},{passive:false});
 z.addEventListener('touchend',function(e){if(P&&e.touches.length<2){var p=P;P=null;mov=true;zoom(v,v.e*p.k,p.x,p.y);return}
  if(mov||e.changedTouches.length!==1||!v.pg.length)return;var t=e.changedTouches[0],r=z.getBoundingClientRect(),x=t.clientX-r.left,y=t.clientY-r.top,n=Date.now();   /* doble toque: acercar o volver */
  if(n-ult<320&&Math.hypot(x-ux,y-uy)<30){e.preventDefault();ult=0;zoom(v,v.e>1.05?1:2.5,x,y)}else{ult=n;ux=x;uy=y}},{passive:false})}

/* ---- pestaña del computador ---- */
function pagina(o){css();document.body.innerHTML='<div id="vac" class="pc"><div class="h"><b>Acta '+o+'</b><button type="button" aria-label="Alejar" title="Alejar">−</button><button type="button" aria-label="Acercar" title="Acercar">+</button><button type="button" title="Al ancho de la pantalla">Ancho</button><button type="button" title="Girar las hojas">Girar</button><span></span><button type="button" title="Abrirla en el lector del navegador, para imprimir o dibujar">Lector normal</button><button type="button" class="f" hidden>Descargar</button></div><div class="z" tabindex="0"><div class="p"></div></div></div>';
 var el=document.getElementById('vac'),B=el.querySelectorAll('.h button'),v=V={o:o,pc:true,el:el,z:el.querySelector('.z'),p:el.querySelector('.p'),n:el.querySelector('.h span'),b:B[5],e:1,r:0,pg:[],ab:new AbortController(),ov:''};
 var z=function(k,x,y){if(v.pg.length)zoom(v,v.e*k,x===undefined?v.z.clientWidth/2:x,y===undefined?v.z.clientHeight/2:y)};
 B[0].onclick=function(){z(1/1.25)};B[1].onclick=function(){z(1.25)};B[2].onclick=function(){if(v.pg.length)z((Math.abs(v.w0*v.e-(v.w1-24))<4?v.w0:v.w1-24)/(v.w0*v.e))};
 B[3].onclick=function(){if(!v.pg.length)return;var y=v.z.scrollTop/v.z.scrollHeight;v.r=(v.r+90)%360;giro(v);medidas(v);v.z.scrollTop=y*v.z.scrollHeight;numero(v);pinta(v)};
 B[4].onclick=async function(){if(!v.pg.length)return;B[4].disabled=true;B[4].textContent='Abriendo…';try{var u=await entero(v,function(p){B[4].textContent='Abriendo… '+p+' %'}),f=document.createElement('iframe');f.title='Acta '+o;f.src=URL.createObjectURL(new Blob([u],{type:'application/pdf'}));v.z.remove();el.appendChild(f);[0,1,2,3,4].forEach(function(i){B[i].hidden=true;B[i].style.display='none'});v.n.textContent='';v.pg=[]}catch(e){B[4].disabled=false;B[4].textContent='Lector normal'}};
 v.z.addEventListener('wheel',function(e){if(!e.ctrlKey)return;e.preventDefault();var r=v.z.getBoundingClientRect();z(e.deltaY<0?1.15:1/1.15,e.clientX-r.left,e.clientY-r.top)},{passive:false});
 document.addEventListener('keydown',function(e){if(!e.ctrlKey&&!e.metaKey)return;if(e.key==='+'||e.key==='='){e.preventDefault();z(1.25)}else if(e.key==='-'){e.preventDefault();z(1/1.25)}else if(e.key==='p'&&v.pg.length){e.preventDefault();B[4].click()}});
 /* arrastrar con el ratón para moverse por la foto */
 var m=null;v.z.addEventListener('mousedown',function(e){if(e.button||e.offsetX>v.z.clientWidth||e.target===v.z)return;m={x:e.clientX,y:e.clientY,l:v.z.scrollLeft,t:v.z.scrollTop};v.z.style.cursor='grabbing';e.preventDefault();v.z.focus({preventScroll:true})});
 addEventListener('mousemove',function(e){if(m){v.z.scrollLeft=m.l+m.x-e.clientX;v.z.scrollTop=m.t+m.y-e.clientY}});addEventListener('mouseup',function(){m=null;v.z.style.cursor=''});
 v.z.focus();carga(v)}

/* se adelanta el acta que probablemente van a abrir: cursor sobre el botón (computador) u orden abierta (nov.js) */
var TH=0;document.addEventListener('pointerover',function(e){if(e.pointerType==='touch'||!e.target.closest)return;var b=e.target.closest('a[href^="acta.html?o="],.nvpdf[data-o]');clearTimeout(TH);if(!b)return;var o=b.getAttribute('data-o')||b.getAttribute('href').split('=')[1];TH=setTimeout(function(){adelanta(o)},120)});
/* en el computador, mientras miran una se preparan las seis que siguen en la lista */
var TS=0;function siguientes(o){clearTimeout(TS);var B=[].slice.call(document.querySelectorAll('.nvpdf[data-o]')),i=B.findIndex(function(b){return b.getAttribute('data-o')===o});if(i<0)return;
 var L=B.slice(i+1,i+7).map(function(b){return b.getAttribute('data-o')});TS=setTimeout(async function(){for(var k=0;k<L.length;k++){if(AD)return;await adelanta(L[k])}},1200)}
window.vofActa={pagina:pagina,adelanta:adelanta,bytes:bytes,indice:indice,bajar:bajar,abrir:function(o,id){o=String(o);para();if(movil())abre(o,id);else{window.open('acta.html?o='+encodeURIComponent(o),'_blank');siguientes(o)}}};
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="acta.html?o="]');if(!a||!movil())return;e.preventDefault();abre(a.getAttribute('href').split('=')[1])});
})();
