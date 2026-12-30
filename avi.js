/* VOF Órdenes – NOTIFICACIONES (30/12, Yair): avisa en el celular o el computador cuando cae una orden en rojo. Para todos los perfiles.
   Cada equipo se inscribe solo, con el permiso de la persona; el servidor (disponible/avisos.py) decide qué está en rojo y lo manda. */
(function(){
var D=document,W=window,SRV=(W.VOF_SRV||'').replace(/\/$/,''),IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,
 APP=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,HAY='serviceWorker'in navigator&&'PushManager'in W&&'Notification'in W;
function lee(k){try{return localStorage.getItem(k)||''}catch(e){return''}}function pon(k,v){try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}}
var CL=lee('vof_clave_equipo'),SUP=lee('vof_avi_sup');
if(location.hostname!=='vof-ordenes.duckdns.org'&&!W.VOF_AVI_PRUEBA)return;
async function pide(r,d){var x,j=null;try{x=await fetch('/disponible/avisos'+(r?'/'+r:''),{method:d?'POST':'GET',cache:'no-store',headers:Object.assign({'X-VOF-Clave':CL},d?{'Content-Type':'application/json'}:{}),body:d?JSON.stringify(d):undefined})}catch(e){throw new Error('No hay conexión con el servidor.')}
 try{j=await x.json()}catch(e){}if(!x.ok||!j)throw new Error(j&&j.error||'El servidor no contestó bien ('+x.status+').');return j}
function bytes(s){s=atob(s.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((s.length+3)%4));return Uint8Array.from(s,function(c){return c.charCodeAt(0)})}
async function actual(){if(!HAY)return null;var r=await navigator.serviceWorker.getRegistration('/');return r?r.pushManager.getSubscription():null}
function datos(s){var t=SUP&&W.vofTecs?W.vofTecs().filter(function(x){return x.s===SUP}).map(function(x){return x.t}):[];return{sub:s.toJSON(),rol:W.vofEsCoord?'coord':W.vofEsSup?'super':'analista',sup:SUP,tec:t}}
async function activar(){if(await Notification.requestPermission()!=='granted')throw new Error('No diste el permiso. Actívalo en los ajustes de notificaciones de este sitio.');
 var k=bytes((await pide('')).llave),r=await navigator.serviceWorker.ready,s=await r.pushManager.getSubscription();
 if(s&&s.options&&s.options.applicationServerKey&&String(new Uint8Array(s.options.applicationServerKey))!==String(k)){await s.unsubscribe();s=null}
 if(!s)try{s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k})}catch(e){throw new Error('Este navegador no dejó activar las notificaciones.')}
 await pide('activar',datos(s));pon('vof_avi','1')}
async function quitar(){var s=await actual();if(s){var d={sub:s.toJSON()};await s.unsubscribe();pide('quitar',d).catch(function(){})}pon('vof_avi','')}
var st=D.createElement('style');st.textContent='#avD{border:1px solid var(--ln);border-radius:18px;background:var(--card);color:var(--tx);width:min(440px,calc(100vw - 24px));padding:22px;box-sizing:border-box}#avD::backdrop{background:rgba(3,10,6,.55)}#avD h2{margin:0 0 8px;font-size:20px;letter-spacing:0;text-transform:none}#avD p{margin:0 0 14px;font-size:15px;line-height:1.5}#avD p.mu{color:var(--mu);font-size:14px}#avD label{display:block;font-size:14px;color:var(--mu);margin:0 0 16px}#avD select{display:block;width:100%;height:46px;margin-top:6px;padding:0 10px;font:inherit;font-size:16px;color:var(--tx);background:var(--card);border:1px solid var(--ln);border-radius:11px}'+
 '#avD .av{display:flex;gap:10px;flex-wrap:wrap}#avD .av button{flex:1 1 auto;min-height:46px;padding:0 16px;font:600 15px inherit;font-family:inherit;border-radius:12px;border:1px solid var(--ln);background:var(--card);color:var(--tx);cursor:pointer}#avD .av .p{background:var(--ac)!important;color:var(--onac,#fff)!important;border-color:var(--ac)!important}#avD button:disabled{opacity:.5}#avE{min-height:1.3em;color:#dc2626}#avE.ok{color:color-mix(in srgb,#15803d 75%,var(--tx))}'+
 '#avI{position:fixed;z-index:60;left:12px;right:12px;bottom:calc(78px + env(safe-area-inset-bottom));max-width:460px;margin:auto;padding:14px 16px;border-radius:16px;background:var(--card);color:var(--tx);border:1px solid var(--ln);box-shadow:0 10px 34px rgba(0,0,0,.35);font-size:15px;line-height:1.4}#avI div{display:flex;gap:10px;margin-top:12px}#avI button{flex:1;min-height:44px;border-radius:11px;border:1px solid var(--ln);background:none;color:inherit;font:600 15px inherit;font-family:inherit;cursor:pointer}#avI .p{background:var(--ac);color:var(--onac,#fff);border-color:var(--ac)}html.vof-port #avI,html.vof-tapa #avI{display:none}';D.head.appendChild(st);
var dl,on=false;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function dice(t,ok){var e=D.getElementById('avE');e.textContent=t||'';e.className=ok?'ok':''}
function pinta(){var no=!HAY?(IOS&&!APP?'En iPhone primero hay que instalar la app: en Safari toca Compartir, después “Agregar a inicio”, y abre VOF Órdenes desde ese ícono.':'Este navegador no recibe notificaciones. Abre la página en Chrome o Edge.'):Notification.permission==='denied'?'Las notificaciones están bloqueadas en este equipo. Permítelas en los ajustes del navegador para vof-ordenes.duckdns.org y vuelve a entrar.':'';
 var S=W.vofSups?W.vofSups():[];
 dl.innerHTML='<h2>Notificaciones</h2><p>Te avisa cuando cae una <b>orden en rojo</b>, aunque tengas la app cerrada. Suena de 7 a. m. a 8 p. m.</p>'+(no?'<p>'+no+'</p><div class="av"><button type="button" data-v="x">Cerrar</button></div>':
 '<label>Órdenes de<select id="avS"><option value="">Todos los técnicos</option>'+S.map(function(s){return'<option value="'+esc(s)+'"'+(s===SUP?' selected':'')+'>Técnicos de '+esc(s)+'</option>'}).join('')+'</select></label><p class="mu">'+(on?'Están activadas en este equipo.':'Se activan solo en este equipo. Si usas otro, actívalas allá también.')+'</p><p id="avE" role="status"></p><div class="av">'+
 (on?'<button type="button" class="p" data-v="p">Mandar una de prueba</button><button type="button" data-v="q">Desactivar</button>':'<button type="button" class="p" data-v="a">Activar</button>')+'<button type="button" data-v="x">Cerrar</button></div>')}
async function abre(){if(!dl){dl=D.createElement('dialog');dl.id='avD';dl.setAttribute('aria-label','Notificaciones');D.body.appendChild(dl);
  dl.addEventListener('click',async function(e){var b=e.target.closest('[data-v]'),v=b&&b.dataset.v;if(!v)return;if(v==='x'){dl.close();return}b.disabled=true;dice(v==='a'?'Activando…':'',true);
   try{if(v==='a'){await activar();on=true;pinta();dice('Activadas. Prueba que te lleguen.',true)}else if(v==='q'){await quitar();on=false;pinta();dice('Desactivadas en este equipo.',true)}else{await pide('prueba',{sub:(await actual()).toJSON()});dice('Enviada. Debe llegar en unos segundos.',true)}}
   catch(x){if(!D.getElementById('avE'))pinta();dice(x.message)}b.disabled=false});
  dl.addEventListener('change',async function(e){if(e.target.id!=='avS')return;var antes=SUP;SUP=e.target.value;pon('vof_avi_sup',SUP);if(on)try{await pide('activar',datos(await actual()));dice('Guardado.',true)}catch(x){SUP=antes;pon('vof_avi_sup',antes);e.target.value=antes;dice(x.message)}})}
 try{on=!!(await actual())&&Notification.permission==='granted'}catch(e){on=false}pinta();if(!dl.open)dl.showModal()}
W.vofAvisos=abre;
/* botón en la barra de abajo y en "Más" del celular */
function boton(n){var s=D.getElementById('ghSal');if(!s){if(n<60)setTimeout(function(){boton(n+1)},700);return}if(D.getElementById('viAv'))return;var b=D.createElement('button');b.type='button';b.id='viAv';b.textContent='Notificaciones';b.onclick=abre;s.parentNode.insertBefore(b,s);
 (function m(k){var g=D.querySelector('#mHoja [data-a=ghRol]');if(g){if(!D.querySelector('#mHoja [data-a=viAv]'))g.insertAdjacentHTML('beforebegin','<button type="button" data-a="viAv">Notificaciones</button>')}else if(k<30)setTimeout(function(){m(k+1)},700)})(0)}
/* se ofrece una vez; "Ahora no" no vuelve a preguntar */
function ofrece(){if(!HAY||Notification.permission!=='default'||lee('vof_avi_no')||D.getElementById('avI'))return;var d=D.createElement('div');d.id='avI';d.innerHTML='¿Te avisamos en este equipo cuando caiga una <b>orden en rojo</b>?<div><button type="button" data-n="1">Ahora no</button><button type="button" class="p">Activar</button></div>';
 d.onclick=function(e){var b=e.target.closest('button');if(!b)return;pon('vof_avi_no','1');d.remove();if(!b.dataset.n)abre()};D.body.appendChild(d)}
/* al tocar el aviso: abre Novedades y busca esa orden (últimos 7 días, por si es de ayer) */
function ve(u){var q=new URL(u,location.href).searchParams,o=q.get('o'),n=0;if(!/^\d{6,12}$/.test(o||'')&&!q.get('rojo'))return;(function z(){var H=D.documentElement.classList,t=D.querySelector('#tabs [data-t=nov]'),i=D.getElementById('nvQ');
  if(!t||!i||H.contains('vof-tapa')||H.contains('vof-port')){if(n++<600)setTimeout(z,500);return}
  t.click();setTimeout(function(){var r=D.querySelector('#vofRango [data-q="7"]');if(r)r.click();if(o){i.value=o;i.dispatchEvent(new Event('input',{bubbles:true}))}scrollTo(0,0)},60)})()}
if(CL){boton(0);ve(location.href);if(/[?&](o|rojo)=/.test(location.search))history.replaceState(null,'',location.pathname);
 if(HAY){navigator.serviceWorker.addEventListener('message',function(e){if(e.data&&e.data.vofVer)ve(e.data.vofVer)});
  /* al abrir se renueva la inscripción: el navegador la cambia a veces y los técnicos del supervisor también cambian */
  setTimeout(async function(){try{var s=await actual();if(s&&lee('vof_avi')){if(!SUP||datos(s).tec.length)await pide('activar',datos(s))}else ofrece()}catch(e){}},9000)}}
})();
