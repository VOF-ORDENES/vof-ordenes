/* Tarjetas de números que filtran (22/12, Yair): se tocan y sale solo eso; se tocan otra vez y se quita.
   Las usan Novedades, Historial, Fotos, Legalizadas y Auditoría. */
(function(){
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
window.vofTarjeta=function(v,t,n,col,on){return'<div class="vtj'+(on?' on':'')+'" role="button" tabindex="0" aria-pressed="'+!!on+'" data-kf="'+esc(v)+'" title="Ver: '+esc(t)+'"><span>'+esc(t)+'</span><b'+(col?' style="color:'+col+'"':'')+'>'+esc(n)+'</b></div>'};
var st=document.createElement('style');st.textContent='.vtj{cursor:pointer;user-select:none;transition:border-color .12s,box-shadow .12s}'+
 'html .vtj:hover,html.glass .nvk>.vtj:hover,html.glass .card.vtj:hover{border-color:var(--ac)!important}'+
 'html .vtj.on,html.glass .nvk>.vtj.on,html.glass .card.vtj.on{border-color:var(--ac)!important;box-shadow:inset 0 0 0 1.5px var(--ac)!important}'+
 '.vtj:focus-visible{outline:3px solid var(--ac);outline-offset:2px}';document.head.appendChild(st);
document.addEventListener('keydown',function(e){if(e.key!=='Enter'&&e.key!==' ')return;var k=e.target.closest&&e.target.closest('.vtj');if(!k)return;e.preventDefault();
 var p=k.parentNode,id=p&&p.id,v=k.getAttribute('data-kf');k.click();
 var c=id&&document.getElementById(id);if(c)[].forEach.call(c.children,function(x){if(x.getAttribute('data-kf')===v)x.focus()})});
})();
