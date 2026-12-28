/* Encabezado de vidrio con el menú arriba + filtro de fechas GLOBAL (Desde ≤ Hasta) que aplica a todas las pestañas */
(function(){
var $=function(i){return document.getElementById(i)};
document.documentElement.classList.add('glass');   // el cristal es el único diseño
var tabs=$('tabs');if(!tabs)return;
var top=document.createElement('div');top.id='vofTop';
top.innerHTML='<div class="vofLogo"><span class="vsw"></span><div>Órdenes<small>Grupo SYM · SIPREM</small></div></div>';
/* el letrero gira cada vez que se ve el panel: al cargar y al salir de la portada */
(function(){var w=top.querySelector('.vsw'),H=document.documentElement,antes=null;function mira(){var p=H.classList.contains('vof-port');if(p===antes)return;antes=p;w.innerHTML=p?'':vofSello()}new MutationObserver(mira).observe(H,{attributes:true,attributeFilter:['class']});setTimeout(mira,0)})();
tabs.parentNode.insertBefore(top,tabs);top.appendChild(tabs);
var r=document.createElement('div');r.id='vofRango';
r.innerHTML='<div class="rq"><button type="button" class="b" data-q="hoy">Hoy</button><button type="button" class="b" data-q="ayer">Ayer</button><button type="button" class="b" data-q="7">7 días</button><button type="button" class="b" data-q="mes">Mes</button><button type="button" class="b" data-q="todo">Todo</button></div>'+
 '<span>Desde</span><input type="date" id="gDes"><span>Hasta</span><input type="date" id="gHas">';
top.appendChild(r);
function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
var PARES=[['rDes','rHas'],['hDes','hHas'],['lbDes','lbHas'],['vDes','vHas'],['rsD','rsH'],['kDes','kHas'],['rvDes','rvHas']];
/* 27/12 (Yair): cada pestaña abre siempre con su fecha y el botón queda marcado, para saber qué días se ven.
   Si se cambia a mano, esa pestaña la conserva hasta que se vuelva a abrir la página. Auditoría filtra sola, no toca las demás */
var DEF={nov:'hoy',pro:'hoy',aud:'7',vid:'mes',his:'mes',rsm:'mes',lib:'todo'},P={},K='',DIA='';
function calc(q){var t=new Date(),y=new Date(t);if(q==='hoy')return{d:iso(t),h:iso(t)};if(q==='ayer'){y.setDate(y.getDate()-1);return{d:iso(y),h:iso(y)}}
 if(q==='7'){y.setDate(y.getDate()-6);return{d:iso(y),h:iso(t)}}if(q==='mes')return{d:iso(new Date(t.getFullYear(),t.getMonth(),1)),h:iso(t)};return{d:'',h:''}}
function act(){var b=tabs.querySelector('[aria-selected=true]');return b?b.getAttribute('data-t'):''}
function marcar(q){r.querySelectorAll('.rq button').forEach(function(b){var s=b.getAttribute('data-q')===q;b.classList.toggle('on',s);b.setAttribute('aria-pressed',s?'true':'false')})}
/* a qué botón corresponden unas fechas puestas a mano */
function cual(d,h){return['hoy','ayer','7','mes','todo'].filter(function(q){var g=calc(q);return g.d===d&&g.h===h})[0]||''}
function aplicar(){
 if(!K)return;var p=P[K],g=p.q?calc(p.q):p,d=g.d,h=g.h;DIA=iso(new Date());
 $('gDes').min=$('gHas').max='';$('gDes').value=d;$('gHas').value=h;$('gHas').min=d||'';$('gDes').max=h||'';marcar(p.q);
 if(K==='aud'){window.VOF_RANGO_AUD={d:d,h:h};if(window.audRango)window.audRango(d,h);document.dispatchEvent(new Event('change'));return}
 window.VOF_RANGO_AUD=null;window.VOF_RANGO={d:d,h:h};
 PARES.forEach(function(p){var a=$(p[0]),b=$(p[1]);if(!a||!b)return;a.value=d;b.value=h||d;
  ['input','change'].forEach(function(ev){a.dispatchEvent(new Event(ev,{bubbles:true}));b.dispatchEvent(new Event(ev,{bubbles:true}))})});
 if(window.novRango)window.novRango((d||'').replace(/-/g,''),(h||'').replace(/-/g,''));
 if(window.fotRango)window.fotRango(d,h);
 document.dispatchEvent(new CustomEvent('vofrango',{detail:{d:d,h:h}}));
}
function pestana(){var k=act();if(!k||k===K)return;K=k;if(!P[k])P[k]={q:DEF[k]||'hoy'};aplicar()}
$('gDes').onchange=$('gHas').onchange=function(){if(!K)return;var d=$('gDes').value,h=$('gHas').value;if(d&&h&&d>h){var t=d;d=h;h=t}P[K]={d:d,h:h,q:cual(d,h)};aplicar();document.documentElement.classList.remove('m-fec')};
r.querySelector('.rq').onclick=function(e){var b=e.target.closest('button');if(!b||!K)return;P[K]={q:b.getAttribute('data-q')};aplicar();document.documentElement.classList.remove('m-fec')};
try{localStorage.removeItem('vof_rango')}catch(e){}
new MutationObserver(pestana).observe(tabs,{subtree:true,attributes:true,attributeFilter:['aria-selected']});pestana();
// cuando cada pestaña termina de armar sus filtros, se le vuelve a poner el rango
setTimeout(aplicar,1500);tabs.addEventListener('click',function(){setTimeout(aplicar,400)});
// si la página se queda abierta y cambia el día, "Hoy" pasa al día nuevo
setInterval(function(){if(K&&P[K].q&&DIA!==iso(new Date()))aplicar()},60000);
})();
