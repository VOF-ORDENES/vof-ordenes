/* Panel abierto desde el servidor propio (vof-ordenes.duckdns.org): es solo de consulta y descarga.
   Quita de la vista los avisos de Drive, rutas del computador y botones de cargar archivos.
   Los datos los trae la página del servidor; Drive queda de respaldo y no se menciona. */
(function(){
if(!/(^|\.)duckdns\.org$/.test(location.hostname))return;
var CAMBIOS=[
 [/Todavía no hay tablero[\s\S]*/,'Todavía no hay tablero de auditoría. Se crea en la próxima corrida.'],
 [/Todavía no hay resultados en VOF CAMP\/VALIDACION DE FOTOS[\s\S]*/,'Todavía no hay resultados de fotos.'],
 [/Drive: todavía no está videos_consolidado[\s\S]*/,'Todavía no hay consolidado de videos.'],
 [/Google Drive no está conectado[\s\S]*/,'No se pudo cargar. Se vuelve a intentar en un momento.'],
 [/^Abre la carpeta VOF CAMP$/,'Cargando…'],
 [/^La página carga sola el resultado y las actas desde Google Drive$/,'Cargando…'],
 [/(Leyendo|Buscando|Descargando|Bajando)[^…]*(Drive|VOF CAMP|carpeta)[^…]*…/g,'Cargando…'],
 [/Se (actualiza|refresca) solo cada 2 minutos desde Drive\./g,'Se actualiza solo.'],
 [/Cargado desde Drive: /g,'Cargado: '],
 [/(Guardado|Actualizado) por el script: /g,'Actualizado: '],
 [/Drive · /g,''],
 [/ en Drive \(desde ahí se descarga\)/g,'']
];
var OCULTAR=/G:\\|Google Drive|Abrir carpeta del computador|desde el computador|VOF CAMP|REVISAR_VIDEOS\.bat|CORRIDA\.bat/;
var PISTA=/Drive|VOF CAMP|G:\\|computador|script|CORRIDA|REVISAR/;
function limpiaTexto(t){if(!t||!PISTA.test(t))return t;var o=t;CAMBIOS.forEach(function(c){o=o.replace(c[0],c[1])});return o}
function revisa(nodo){
 if(nodo.nodeType===3){var v=nodo.nodeValue;if(!PISTA.test(v))return;var nv=limpiaTexto(v);if(nv!==v)nodo.nodeValue=nv;
  if(OCULTAR.test(nodo.nodeValue)){var el=nodo.parentElement;while(el&&!/^(P|DIV|SPAN|LI|SMALL)$/.test(el.tagName))el=el.parentElement;
   if(el&&!el.closest('table,#portada'))el.classList.add('srv-oculto')}
  return}
 if(nodo.nodeType!==1||nodo.closest&&nodo.closest('#portada'))return;
 if(nodo.title&&PISTA.test(nodo.title))nodo.title=limpiaTexto(nodo.title).replace(/ ?\(?(desde ahí se descarga)\)?/,'');
 var w=document.createTreeWalker(nodo,NodeFilter.SHOW_TEXT,null),n;while((n=w.nextNode()))revisa(n)}
function arranca(){revisa(document.body);
 new MutationObserver(function(ms){ms.forEach(function(m){
  if(m.type==='characterData')revisa(m.target);else m.addedNodes.forEach(revisa)})})
 .observe(document.body,{childList:true,subtree:true,characterData:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',arranca);else arranca();
})();
