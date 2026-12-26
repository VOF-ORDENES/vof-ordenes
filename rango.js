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
var LOC=null;   /* 26/12 (Yair): Auditoría siempre abre en 7 días y filtra sola; al salir vuelve el rango que tenían las otras pestañas */
function aplicar(){
 var d=$('gDes').value,h=$('gHas').value;
 if(d&&h&&d>h){var t=d;d=h;h=t;$('gDes').value=d;$('gHas').value=h}      // siempre de menor a mayor
 $('gHas').min=d||'';$('gDes').max=h||'';
 if(LOC){document.documentElement.classList.remove('m-fec');window.VOF_RANGO_AUD={d:d,h:h};r.querySelectorAll('.rq button').forEach(function(b){b.classList.remove('on')});if(window.audRango)window.audRango(d,h);document.dispatchEvent(new Event('change'));return}
 try{localStorage.setItem('vof_rango',JSON.stringify({d:d,h:h}))}catch(e){}
 window.VOF_RANGO={d:d,h:h};
 PARES.forEach(function(p){var a=$(p[0]),b=$(p[1]);if(!a||!b)return;a.value=d;b.value=h||d;
  ['input','change'].forEach(function(ev){a.dispatchEvent(new Event(ev,{bubbles:true}));b.dispatchEvent(new Event(ev,{bubbles:true}))})});
 if(window.novRango)window.novRango((d||'').replace(/-/g,''),(h||'').replace(/-/g,''));
 if(window.fotRango)window.fotRango(d,h);
 document.dispatchEvent(new CustomEvent('vofrango',{detail:{d:d,h:h}}));
 r.querySelectorAll('.rq button').forEach(function(b){b.classList.remove('on')});
}
$('gDes').onchange=$('gHas').onchange=aplicar;
r.querySelector('.rq').onclick=function(e){var b=e.target.closest('button');if(!b)return;var q=b.getAttribute('data-q'),t=new Date(),d='',h='';
 if(q==='hoy'){d=h=iso(t)}else if(q==='ayer'){var y=new Date(t);y.setDate(y.getDate()-1);d=h=iso(y)}else if(q==='7'){var a=new Date(t);a.setDate(a.getDate()-6);d=iso(a);h=iso(t)}
 else if(q==='mes'){d=iso(new Date(t.getFullYear(),t.getMonth(),1));h=iso(t)}
 $('gDes').value=d;$('gHas').value=h;aplicar();b.classList.add('on')};
// cuando cada pestaña termina de armar sus filtros, se le vuelve a poner el rango
var sv={};try{sv=JSON.parse(localStorage.getItem('vof_rango')||'{}')}catch(e){}
function reaplicar(){if(LOC)return;if($('gDes').value||$('gHas').value)aplicar()}
if(sv.d||sv.h){$('gDes').value=sv.d||'';$('gHas').value=sv.h||'';setTimeout(reaplicar,1500)}
tabs.addEventListener('click',function(){setTimeout(reaplicar,400)});
window.vofRangoAud=function(si){if(si===!!LOC)return;
 if(si){var on=r.querySelector('.rq .on');LOC={d:$('gDes').value,h:$('gHas').value,q:on&&on.getAttribute('data-q')};r.querySelector('[data-q="7"]').click();return}
 var g=LOC;LOC=null;window.VOF_RANGO_AUD=null;$('gDes').min=$('gDes').max=$('gHas').min='';$('gDes').value=g.d;$('gHas').value=g.h;aplicar();var b=g.q&&r.querySelector('[data-q="'+g.q+'"]');if(b)b.classList.add('on')};
var ta=$('tAud');if(ta){new MutationObserver(function(){window.vofRangoAud(!ta.hidden)}).observe(ta,{attributes:true,attributeFilter:['hidden']});if(!ta.hidden)window.vofRangoAud(true)}
})();
