/* Filtro masivo (22/12, Yair): lo que escojas en un filtro (Analista, Proceso o Técnico) en una pestaña
   queda escogido en las demás pestañas que tengan ese mismo filtro. Se recuerda al cambiar de pestaña. */
(function(){
var $=function(i){return document.getElementById(i)};
var GRUPOS={
  ana:['nvA','kAna','rvAna'],                 // Analista
  pro:['nvP','kPro','rPro','rsP'],            // Proceso (CAMPAÑA/PQR)
  tec:['vTec','rvTec','rSTec']                // Técnico
};
var ID2G={};Object.keys(GRUPOS).forEach(function(g){GRUPOS[g].forEach(function(id){ID2G[id]=g})});
var EST={};try{EST=JSON.parse(localStorage.getItem('vof_filtros')||'{}')}catch(e){}
var aplicando=false;
function tiene(el,val){return val===''||[].some.call(el.options,function(o){return o.value===val})}
function setSel(el,val){
  if(!el||!tiene(el,val)||el.value===val)return;
  el.value=val;['input','change'].forEach(function(ev){el.dispatchEvent(new Event(ev,{bubbles:true}))});
}
function aplicarTodo(){aplicando=true;Object.keys(GRUPOS).forEach(function(g){
  if(EST[g]==null)return;GRUPOS[g].forEach(function(id){setSel($(id),EST[g])})});aplicando=false}
document.addEventListener('change',function(e){
  if(aplicando)return;var t=e.target;if(!t||!t.id||!ID2G[t.id])return;
  var g=ID2G[t.id];EST[g]=t.value;try{localStorage.setItem('vof_filtros',JSON.stringify(EST))}catch(e){}
  aplicando=true;GRUPOS[g].forEach(function(o){if(o!==t.id)setSel($(o),t.value)});aplicando=false;
},true);
var tabs=$('tabs');if(tabs)tabs.addEventListener('click',function(){setTimeout(aplicarTodo,500)});
// algunas pestañas llenan sus opciones (analistas/técnicos) un rato después de cargar
[1800,4000,7000].forEach(function(ms){setTimeout(aplicarTodo,ms)});
window.addEventListener('vof-analistas',function(){setTimeout(aplicarTodo,300)});
})();
