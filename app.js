/* VOF Órdenes – APP DEL CELULAR (24/12/2026, pedido de Yair): Android e iPhone, se actualiza sola.
   Instalación, menú de abajo y actualización automática. El diseño de celular está en movil.css. */
(function(){
var D=document,H=D.documentElement,SRV=/(^|\.)duckdns\.org$/.test(location.hostname),UA=navigator.userAgent;
var IOS=/iPhone|iPad|iPod/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1),AND=/Android/i.test(UA);
var APP=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true||/^android-app:/.test(D.referrer);
if(APP)H.classList.add('vof-app');
if(SRV&&'serviceWorker'in navigator)addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})});

/* ---- se actualiza sola: al volver a la app se mira si hay versión nueva de la página; si la hay, se recarga ---- */
var VER='',ult=Date.now(),oculta=0;
function firma(t){return(t.match(/<script[^>]+src="[^"]+"|<link[^>]+href="[^"]+"/g)||[]).join('|')+'|'+t.length}
async function pagina(){var r=await fetch('/index.html',{cache:'no-store'});if(!r.ok)throw 0;return firma(await r.text())}
if(SRV)addEventListener('load',function(){setTimeout(function(){pagina().then(function(v){VER=v}).catch(function(){})},4000)});
function ocupado(){var a=D.activeElement;return!!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.type!=='checkbox'&&a.value)}
async function mirar(){if(!SRV||!VER||Date.now()-ult<60000||ocupado())return;ult=Date.now();try{var v=await pagina();if(v!==VER&&!ocupado()){try{sessionStorage.setItem('vof_ir_panel','1')}catch(e){}location.reload()}}catch(e){}}
D.addEventListener('visibilitychange',function(){if(D.hidden)oculta=Date.now();else mirar()});
setInterval(function(){if(!D.hidden&&APP)mirar()},10*60000);

/* ---- menú de abajo (solo pantallas pequeñas; el CSS lo esconde en el computador) ---- */
var SVG={nov:'M4 5h16M4 12h16M4 19h10',pro:'M5 20V10M12 20V4M19 20v-7',stk:'M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8',lib:'M5 11h14v9H5zM8 11V7a4 4 0 0 1 7.5-2',mas:'M5 12h.01M12 12h.01M19 12h.01'};
function ico(k){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='mas'?3.4:1.9)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+SVG[k]+'"/></svg>'}
function visibles(){return[].filter.call(D.querySelectorAll('#tabs button'),function(b){return!b.hidden&&getComputedStyle(b).display!=='none'})}
var NOM={nov:'Novedades',pro:'Producción',stk:'Stock',lib:'Liberadas'};
function menu(){var tabs=D.getElementById('tabs');if(!tabs||D.getElementById('mNav'))return;
 var nav=D.createElement('nav'),hoja=D.createElement('div');nav.id='mNav';nav.setAttribute('aria-label','Menú');hoja.id='mHoja';hoja.hidden=true;D.body.appendChild(hoja);D.body.appendChild(nav);
 var V=visibles(),pri=['nov','pro','stk','lib'].filter(function(k){return V.some(function(b){return b.dataset.t===k})});
 nav.innerHTML=pri.map(function(k){return'<button type="button" data-m="'+k+'">'+ico(k)+'<span>'+NOM[k]+'</span></button>'}).join('')+'<button type="button" data-m="mas" aria-expanded="false">'+ico('mas')+'<span>Más</span></button>';
 hoja.innerHTML='<div class="mhc">'+V.filter(function(b){return pri.indexOf(b.dataset.t)<0}).map(function(b){return'<button type="button" data-m="'+b.dataset.t+'">'+b.textContent+'</button>'}).join('')+
  '<hr><button type="button" data-a="ghIni">Inicio</button><button type="button" data-a="ghRol">Perfil: '+(window.vofEsCoord?'Coordinador':window.vofEsSup?'Supervisor':'Analista')+'</button>'+(APP?'':'<button type="button" data-a="ins">Instalar en el celular</button>')+'<button type="button" data-a="ghSal">Salir</button></div>';
 function abre(v){hoja.hidden=!v;nav.querySelector('[data-m=mas]').setAttribute('aria-expanded',v)}
 function va(e){var b=e.target.closest('button');if(!b){abre(false);return}var m=b.dataset.m,a=b.dataset.a;
  if(m==='mas'){abre(hoja.hidden);return}abre(false);
  if(m){var t=tabs.querySelector('[data-t='+m+']');if(t)t.click();scrollTo(0,0)}else if(a==='ins')ayuda();else if(a){var x=D.getElementById(a);if(x)x.click()}}
 nav.onclick=va;hoja.onclick=va;
 function marca(){var on=tabs.querySelector('[aria-selected=true]'),k=on?on.dataset.t:'',n=pri.indexOf(k)>=0?k:'mas';nav.querySelectorAll('button').forEach(function(b){var s=b.dataset.m===n;b.classList.toggle('on',s);if(s)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  hoja.querySelectorAll('[data-m]').forEach(function(b){b.classList.toggle('on',b.dataset.m===k)})}
 marca();new MutationObserver(marca).observe(tabs,{subtree:true,attributes:true,attributeFilter:['aria-selected']})}
D.addEventListener('DOMContentLoaded',function(){setTimeout(menu,0)});   /* sin esperar letras ni imágenes */
/* 25/12: en el celular el encabezado es una fila: título, fecha y buscar. La fecha y los filtros se abren al tocarlos */
var MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
function fecTxt(){var g=window.VOF_RANGO_AUD||window.VOF_RANGO||{},c=function(x){return+x.slice(8)+' '+MES[+x.slice(5,7)-1]};if(!g.d&&!g.h)return'Todo';var d=g.d||g.h,h=g.h||g.d;return d===h?c(d):d.slice(0,7)===h.slice(0,7)?+d.slice(8)+' a '+c(h):c(d)+' a '+c(h)}
D.addEventListener('DOMContentLoaded',function(){setTimeout(function(){var tabs=D.getElementById('tabs'),m=D.querySelector('main');if(!tabs||!m)return;var t=D.createElement('div');t.id='mTop';
 t.innerHTML='<b></b><button type="button" data-h="f" aria-expanded="false" aria-label="Cambiar la fecha"></button><button type="button" data-h="b" aria-expanded="false" aria-label="Buscar y filtrar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></button>';
 m.insertBefore(t,m.firstChild);var f=t.children[1],b=t.children[2],fech='';
 function nvh(){return[].filter.call(D.querySelectorAll('main section:not([hidden]) .nvh'),function(x){return x.querySelector('input,select')})[0]}
 function pinta(){var on=tabs.querySelector('[aria-selected=true]'),h=nvh();t.children[0].textContent=on?on.textContent:'';f.textContent=fecTxt();f.hidden=!!on&&['bus','stk','ant','dis','cal'].indexOf(on.dataset.t)>=0;b.hidden=!h;var ab=!!h&&h.classList.contains('mab'),n=h&&[].some.call(h.querySelectorAll('select,input[type=search]'),function(x){return x.tagName==='SELECT'?x.selectedIndex>0:x.value});
  b.classList.toggle('on',ab);b.setAttribute('aria-expanded',ab);var p=b.querySelector('.pt');if(n&&!p)b.insertAdjacentHTML('beforeend','<i class="pt"></i>');else if(!n&&p)p.remove();var fa=H.classList.contains('m-fec');f.classList.toggle('on',fa);f.setAttribute('aria-expanded',fa)}
 f.onclick=function(){H.classList.toggle('m-fec');pinta()};b.onclick=function(){var h=nvh();if(!h)return;h.classList.toggle('mab');pinta();var q=h.querySelector('input[type=search]');if(h.classList.contains('mab')&&q)q.focus()};
 D.addEventListener('vofrango',function(){H.classList.remove('m-fec');pinta()});D.addEventListener('change',function(){setTimeout(pinta,0)});D.addEventListener('input',function(){setTimeout(pinta,0)});D.addEventListener('click',function(e){if(e.target.closest('.vtj,[data-al],.ali'))setTimeout(pinta,60)});
 new MutationObserver(function(){setTimeout(pinta,30)}).observe(tabs,{subtree:true,attributes:true,attributeFilter:['aria-selected']});pinta()},0)});

/* ---- instalar ---- */
var PR=null;addEventListener('beforeinstallprompt',function(e){e.preventDefault();PR=e});
function ayuda(){var v=D.getElementById('mIns');if(v)v.remove();v=D.createElement('div');v.id='mIns';v.setAttribute('role','dialog');v.setAttribute('aria-label','Instalar la app');
 var pasos=IOS?'<ol><li>Abre esta página en <b>Safari</b>.</li><li>Toca <b>Compartir</b> (el cuadrito con la flecha hacia arriba).</li><li>Escoge <b>Agregar a inicio</b> y después <b>Agregar</b>.</li></ol>':
  '<ol><li>Descarga la app y ábrela.</li><li>Si el celular pregunta, permite <b>instalar apps de esta fuente</b>.</li><li>Toca <b>Instalar</b>.</li></ol><a class="mib" href="/app/vof-ordenes.apk" download>Descargar para Android</a>'+(PR?'<button type="button" class="mib s" data-x="pr">Instalar sin descargar el archivo</button>':'')+(AND?'':'<p>¿Tienes iPhone? Abre esta página en Safari, toca Compartir y escoge Agregar a inicio.</p>');
 v.innerHTML='<div class="mic"><img src="/app/icono-192.png?v=2" alt="" width="56" height="56"><h2>Instalar VOF Órdenes</h2>'+pasos+'<p>La app se actualiza sola. No hay que volver a instalarla.</p><button type="button" class="mib s" data-x="c">Cerrar</button></div>';
 v.onclick=function(e){var x=e.target.dataset&&e.target.dataset.x;if(x==='pr'&&PR){PR.prompt();PR=null;v.remove()}else if(x==='c'||e.target===v)v.remove()};D.body.appendChild(v)}
window.vofInstalar=ayuda;
/* botón en la portada, solo en celulares que todavía no la tienen instalada */
if(!APP&&(IOS||AND))new MutationObserver(function(){var p=D.querySelector('#portada .phd');if(!p||p.querySelector('.minst'))return;var b=D.createElement('button');b.type='button';b.className='minst';b.textContent='Instalar app';b.onclick=ayuda;p.appendChild(b)}).observe(H,{childList:true,subtree:true});
})();
