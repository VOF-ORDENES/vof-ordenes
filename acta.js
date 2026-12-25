/* Actas PDF sin salir de la página (25/12, Yair): en el celular se abren encima, a pantalla completa, y con la flecha o el botón de atrás
   se vuelve a donde iba; en el computador se abren en otra pestaña (acta.html) con el lector normal del navegador.
   Salen del servidor propio con la clave del equipo; la que no esté allá se trae por el puente. */
(function(){
var SRV=/(^|\.)duckdns\.org$/.test(location.hostname)?location.origin:'https://vof-ordenes.duckdns.org',MEM={},IDX=null;
function guar(k){try{return localStorage.getItem(k)||''}catch(e){return''}}
function claves(){var a=guar('vof_clave_equipo'),b=SRV===location.origin?'':guar('vof_srv_clave');return[b,a].filter(Boolean)}
async function pide(ruta,sig){var C=claves(),r=null;if(!C.length)throw new Error('Primero entra a la página con la clave del equipo.');
 for(var i=0;i<C.length;i++){r=await fetch(SRV+'/RESULTADO/actas/'+ruta,{headers:{'X-VOF-Clave':C[i]},cache:'no-store',signal:sig});if(r.status!==401)return r}return r}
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
function bajar(o,u){var a=document.createElement('a'),b=URL.createObjectURL(new Blob([u],{type:'application/pdf'}));a.href=b;a.download='Acta '+o+'.pdf';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(b)},60000)}
function movil(){return innerWidth<=760||(window.matchMedia&&matchMedia('(hover:none) and (pointer:coarse)').matches)}

/* ---- visor del celular ---- */
var V=null;
function css(){if(document.getElementById('vacS'))return;var s=document.createElement('style');s.id='vacS';
 s.textContent='#vac{position:fixed;inset:0;z-index:99999;background:#e6e8f0;display:flex;flex-direction:column;font:15px/1.35 Inter,system-ui,sans-serif;color:#1d2340}'+
 '#vac .h{display:flex;align-items:center;gap:6px;padding:calc(env(safe-area-inset-top,0px) + 6px) 8px 6px;background:#fff;border-bottom:1px solid #d9dcea}'+
 '#vac .h b{flex:1;font-size:16px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#vac .h span{font-size:13px;color:#5a6184}'+
 '#vac .h button{width:44px;height:44px;border:0;background:none;border-radius:12px;color:#4a5cf0;display:grid;place-items:center;padding:0}#vac .h button:active{background:#eceefb}'+
 '#vac .z{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y;overscroll-behavior:contain}#vac .p{transform-origin:0 0;padding-bottom:env(safe-area-inset-bottom,0px)}'+
 '#vac .pg{background:#fff;margin:0 0 8px;position:relative}#vac canvas{display:block;width:100%;height:100%}'+
 '#vac .m{padding:28vh 24px 0;text-align:center;color:#5a6184}#vac .m button{margin-top:14px;height:44px;padding:0 20px;border:0;border-radius:12px;background:#4a5cf0;color:#fff;font:600 15px Inter,system-ui,sans-serif}';
 document.head.appendChild(s)}
var FL='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
 BJ='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>';
function cierra(){if(!V)return;var v=V;V=null;v.ab.abort();clearTimeout(v.t);if(v.pdf)try{v.pdf.destroy()}catch(e){}v.el.remove();document.documentElement.style.overflow=v.ov}
window.addEventListener('popstate',function(){cierra()});
window.addEventListener('resize',function(){if(V&&V.pdf&&V.z.clientWidth!==V.w0)acomoda()});
function abre(o,id){if(V)return;css();var el=document.createElement('div');el.id='vac';el.setAttribute('role','dialog');el.setAttribute('aria-label','Acta '+o);
 el.innerHTML='<div class="h"><button type="button" aria-label="Volver">'+FL+'</button><b>Acta '+o+'</b><span></span><button type="button" aria-label="Descargar" hidden>'+BJ+'</button></div><div class="z"><div class="p"></div></div>';
 document.body.appendChild(el);var B=el.querySelectorAll('.h button');
 V={o:o,id:id,el:el,z:el.querySelector('.z'),p:el.querySelector('.p'),n:el.querySelector('.h span'),b:B[1],e:1,pg:[],ab:new AbortController(),ov:document.documentElement.style.overflow};
 document.documentElement.style.overflow='hidden';history.pushState({acta:o},'');
 B[0].onclick=function(){history.back()};gestos(V);carga(V)}
function dice(v,t,otra){v.p.innerHTML='<div class="m"></div>';var m=v.p.firstChild;m.textContent=t;if(otra){m.appendChild(document.createElement('br'));var b=document.createElement('button');b.type='button';b.textContent='Intentar otra vez';b.onclick=function(){carga(v)};m.appendChild(b)}}
async function carga(v){dice(v,'Abriendo el acta…');
 try{var u=await bytes(v.o,function(p){if(V===v)dice(v,'Abriendo el acta… '+p+' %')},v.ab.signal,v.id);if(V!==v)return;
  v.b.hidden=false;v.b.onclick=function(){bajar(v.o,u)};
  if(!window.pdfjsLib)throw new Error('No cargó el lector de PDF. Revisa la señal.');
  v.pdf=await pdfjsLib.getDocument({data:new Uint8Array(u),verbosity:0}).promise;if(V!==v){v.pdf.destroy();return}
  var L=[];for(var i=1;i<=v.pdf.numPages;i++)L.push(v.pdf.getPage(i));L=await Promise.all(L);if(V!==v)return;
  v.p.innerHTML='';v.pg=L.map(function(p){var s=p.getViewport({scale:1}),d=document.createElement('div');d.className='pg';v.p.appendChild(d);return{p:p,w:s.width,h:s.height,d:d,k:0}});
  v.z.addEventListener('scroll',function(){numero(v);clearTimeout(v.t);v.t=setTimeout(function(){pinta(v)},90)},{passive:true});acomoda()}
 catch(e){if(V===v&&e.name!=='AbortError')dice(v,e.message&&!/fetch|network/i.test(e.message)?e.message:'No se pudo abrir el acta. Revisa la señal.',true)}}
function numero(v){var y=v.z.scrollTop+v.z.clientHeight/2,n=1;v.pg.forEach(function(g,i){if(g.d.offsetTop<=y)n=i+1});v.n.textContent=n+' de '+v.pg.length}
function acomoda(){var v=V;v.w0=v.z.clientWidth;medidas(v);numero(v);pinta(v)}
function medidas(v){var w=v.w0*v.e;v.p.style.width=w+'px';v.pg.forEach(function(g){g.d.style.height=w*g.h/g.w+'px'})}
/* se dibujan solo las hojas que se ven y la siguiente; las lejanas se sueltan para no llenar la memoria */
async function pinta(v){if(v.pin){v.otra=true;return}v.pin=true;
 try{do{v.otra=false;var a=v.z.scrollTop,h=v.z.clientHeight,w=v.w0*v.e;
  for(var i=0;i<v.pg.length&&V===v;i++){var g=v.pg[i],y=g.d.offsetTop,al=g.d.offsetHeight;
   if(y+al<a-h*1.5||y>a+h*2.5){if(g.c){g.c.width=g.c.height=0;g.c.remove();g.c=null;g.k=0}continue}
   var e=Math.min(w*Math.min(devicePixelRatio||1,3)/g.w,Math.sqrt(9e6/(g.w*g.h)));if(g.c&&Math.abs(g.k-e)<.01)continue;
   var c=document.createElement('canvas'),vp=g.p.getViewport({scale:e});c.width=Math.round(vp.width);c.height=Math.round(vp.height);
   await g.p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;if(V!==v)return;
   g.d.appendChild(c);if(g.c){g.c.remove();g.c.width=0}g.c=c;g.k=e;if(v.otra)break}
 }while(v.otra&&V===v)}catch(e){}finally{v.pin=false}}
function zoom(v,e,x,y){e=Math.max(1,Math.min(6,e));var k=e/v.e,sx=(v.z.scrollLeft+x)*k-x,sy=(v.z.scrollTop+y)*k-y;v.e=e;v.p.style.transform='';medidas(v);v.z.scrollLeft=sx;v.z.scrollTop=sy;numero(v);pinta(v)}
function gestos(v){var z=v.z,P=null,ult=0,ux=0,uy=0,mov=false;
 function dos(e){var r=z.getBoundingClientRect(),a=e.touches[0],b=e.touches[1];return{d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),x:(a.clientX+b.clientX)/2-r.left,y:(a.clientY+b.clientY)/2-r.top}}
 z.addEventListener('touchstart',function(e){mov=false;if(e.touches.length===2&&v.pg.length){var q=dos(e);P={d:q.d,x:q.x,y:q.y,k:1};e.preventDefault()}},{passive:false});
 z.addEventListener('touchmove',function(e){mov=true;if(!P||e.touches.length!==2)return;e.preventDefault();var q=dos(e);P.k=Math.max(1/v.e,Math.min(6/v.e,q.d/P.d));
  var ox=z.scrollLeft+P.x,oy=z.scrollTop+P.y;v.p.style.transform='translate('+(ox-ox*P.k)+'px,'+(oy-oy*P.k)+'px) scale('+P.k+')'},{passive:false});
 z.addEventListener('touchend',function(e){if(P&&e.touches.length<2){var p=P;P=null;mov=true;zoom(v,v.e*p.k,p.x,p.y);return}
  if(mov||e.changedTouches.length!==1||!v.pg.length)return;var t=e.changedTouches[0],r=z.getBoundingClientRect(),x=t.clientX-r.left,y=t.clientY-r.top,n=Date.now();   /* doble toque: acercar o volver */
  if(n-ult<320&&Math.hypot(x-ux,y-uy)<30){e.preventDefault();ult=0;zoom(v,v.e>1.05?1:2.5,x,y)}else{ult=n;ux=x;uy=y}},{passive:false})}

window.vofActa={bytes:bytes,indice:indice,bajar:bajar,abrir:function(o,id){o=String(o);if(movil())abre(o,id);else window.open('acta.html?o='+encodeURIComponent(o),'_blank')}};
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="acta.html?o="]');if(!a||!movil())return;e.preventDefault();abre(a.getAttribute('href').split('=')[1])});
})();
