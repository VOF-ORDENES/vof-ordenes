/* Filtro masivo (22/12, Yair): lo que escojas en un filtro (Analista, Proceso o Técnico) en una pestaña
   queda escogido en las demás pestañas que tengan ese mismo filtro. Se recuerda al cambiar de pestaña. */
(function(){
var $=function(i){return document.getElementById(i)};
var GRUPOS={
  ana:['nvA','kAna','rvAna','vAna','rsAna','fAna','lgAna','prAna'],                 // Analista
  pro:['nvP','kPro','rsP','prP'],            // Proceso (CAMPAÑA/PQR)
  tec:['vTec','rvTec','rSTec']                // Técnico
};
var ID2G={};Object.keys(GRUPOS).forEach(function(g){GRUPOS[g].forEach(function(id){ID2G[id]=g})});
var EST={};try{EST=JSON.parse(localStorage.getItem('vof_filtros')||'{}')}catch(e){}
var aplicando=false;
function tiene(el,val){return val===''||[].some.call(el.options,function(o){return o.value===val})}
function setSel(el,val){
  if(!el||el.tagName!=='SELECT'||!tiene(el,val)||el.value===val)return;
  el.value=val;['input','change'].forEach(function(ev){el.dispatchEvent(new Event(ev,{bubbles:true}))});
}
function aplicarTodo(){aplicando=true;Object.keys(GRUPOS).forEach(function(g){
  if(EST[g]==null)return;GRUPOS[g].forEach(function(id){setSel($(id),EST[g])})});aplicando=false}
document.addEventListener('change',function(e){
  if(aplicando)return;var t=e.target;if(!t||!t.id||!ID2G[t.id])return;
  var g=ID2G[t.id];EST[g]=t.value;try{localStorage.setItem('vof_filtros',JSON.stringify(EST))}catch(e){}
  aplicando=true;GRUPOS[g].forEach(function(o){if(o!==t.id)setSel($(o),t.value)});aplicando=false;
},true);
/* Helpers para que cualquier pestaña filtre por Analista (un analista = un grupo de técnicos). */
function _anas(){try{return(window.vofAnas?window.vofAnas():JSON.parse(localStorage.getItem('vof_analistas')||'[]'))||[]}catch(e){return[]}}
function _nrm(s){return(window.VOFX&&window.VOFX.nrm?window.VOFX.nrm(s):String(s||'').toUpperCase()).trim()}
window.vofAnaMatch=function(anaName){                 // devuelve fn(tecnico)->bool, o null si "Todos"
  if(!anaName)return null;
  var a=_anas().filter(function(x){return x&&x.n===anaName})[0];if(!a)return null;
  var set={};(a.tecs||[]).forEach(function(t){set[_nrm(t)]=1});
  return function(tec){return !!set[_nrm(tec)]};
};
window.vofAnaOpciones=function(sel,val){             // llena un <select> con los analistas
  if(!sel)return;var v=val!=null?val:sel.value;
  sel.innerHTML='<option value="">Todos</option>'+_anas().filter(function(a){return a&&a.n}).map(function(a){
    var n=(a.tecs||[]).length;return'<option'+(a.n===v?' selected':'')+'>'+String(a.n).replace(/[<>&]/g,'')+'</option>'}).join('');
};
var tabs=$('tabs');if(tabs)tabs.addEventListener('click',function(){setTimeout(aplicarTodo,500)});
// algunas pestañas llenan sus opciones (analistas/técnicos) un rato después de cargar
[1800,4000,7000].forEach(function(ms){setTimeout(aplicarTodo,ms)});
window.addEventListener('vof-analistas',function(){setTimeout(aplicarTodo,300)});
})();
