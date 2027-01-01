/* 01/01/2027 (Yair): "Buscar NC". Pide el listado a ForMap por la extensión de Chrome "VOF: NC de ForMap" y lo lee como texto, sin fotos. */
(function(){
var W=window,n=0;
function hay(){return document.documentElement.dataset.vofNc||''}
function pide(que,d){return new Promise(function(ok,mal){var id='nc'+(++n)+Math.random().toString(36).slice(2),t=setTimeout(function(){fin();mal(new Error('ForMap se demoró en contestar. Intenta otra vez.'))},200000);
 function oye(e){if(e.source!==W||e.origin!==location.origin||!e.data||e.data.vofNc!=='da'||e.data.id!==id)return;fin();var r=e.data.r;r.error?mal(new Error(r.error)):ok(r)}
 function fin(){clearTimeout(t);W.removeEventListener('message',oye)}
 W.addEventListener('message',oye);W.postMessage(Object.assign({vofNc:'pide',id:id,que:que},d||{}),location.origin)})}
function lim(s){return String(s||'').replace(/\s+/g,' ').trim()}
function parte(v){var m=/^(\d\d)\/(\d\d)\/(\d{4})(?: (\d\d:\d\d:\d\d))?$/.exec(v);return m?{f:m[3]+'-'+m[2]+'-'+m[1],h:m[4]||''}:{f:'',h:''}}
/* Cada NC viene en su tabla: título y grupo en los <th>, y los datos en parejas <span><b>nombre</b></span><span>valor</span> */
function lee(html){var RX=/\(NC ?# ?(\d+)\)/,out=[];[].forEach.call(new DOMParser().parseFromString(html,'text/html').querySelectorAll('th'),function(h){var m=RX.exec(h.textContent);if(!m)return;var c=h.closest('tbody')||h.closest('table');if(!c)return;
 var v={},r={},o=v;[].forEach.call(c.querySelectorAll('span'),function(s){var b=s.firstElementChild,k=b&&b.tagName==='B'?lim(s.textContent).replace(/:$/,''):'',g=s.nextElementSibling;if(!k||!g||g.tagName!=='SPAN')return;if(o===v&&k==='Fecha'&&'Fecha'in v)o=r;if(!(k in o))o[k]=lim(g.textContent)});
 var H=[].map.call(c.querySelectorAll('th'),function(x){return lim(x.textContent)}).filter(Boolean),f=parte(v.Fecha||''),cero=function(x){return/^0*$/.test(x||'')?'':x};
 out.push({nc:m[1],grupo:H[H.indexOf(lim(h.textContent))+1]||'',tipificacion:v['Tipificación']||'',tecnico:v.Brigada||'',nic:cero(v.NIC),orden:cero(v['O/S']),fecha:f.f,hora:f.h,detalle:v.Comentario||'',accion:r['Observación']||'',accion_fecha:r.Fecha||''})});return out}
function dia(d){return('0'+d.getDate()).slice(-2)+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+d.getFullYear()}
/* Desde el primero del mes pasado: así también se actualizan las respuestas de las que ya estaban */
async function trae(di){var h=new Date(),d={desde:dia(new Date(h.getFullYear(),h.getMonth()-1,1)),hasta:dia(h)};
 di('Buscando en ForMap…');var r=await pide('traer',d);
 if(r.entrar){di('Marca el captcha en la ventanita de ForMap y toca Ingresar. Se cierra sola.');await pide('entrar');
  for(var i=0;;i++){await new Promise(function(z){setTimeout(z,1200)});var e=await pide('estado');if(e.dentro)break;if(e.cerrada||i>400)throw new Error('No se entró a ForMap. Toca “Buscar NC” otra vez cuando quieras.')}
  di('Trayendo las NC…');r=await pide('traer',d);if(r.entrar)throw new Error('ForMap volvió a pedir el ingreso. Intenta otra vez.')}
 return junta(r)}
/* Sin extensión: un marcador "Traer NC" que se toca en la pestaña de ForMap que abrió VOF. Lee el listado con la sesión de la persona y se lo pasa a esta página. */
function marcador(){(async function(){var V='https://vof-ordenes.duckdns.org',t=document.title;
 if(location.host!=='formap.co')return alert('Este botón se toca en la pestaña de ForMap. En VOF toca Buscar NC.');
 if(!window.opener)return alert('Abre ForMap desde VOF, con el botón Buscar NC.');
 try{document.title='Trayendo las NC…';var r=await fetch('/NoConformidad/index',{cache:'no-store'});if(/account\/login/i.test(r.url)){document.title=t;return alert('Primero entra a ForMap. Después toca Traer NC.')}
  if(!r.ok)throw 0;var d=new DOMParser().parseFromString(await r.text(),'text/html'),g=function(i){var e=d.getElementById(i);return e?e.value:''},h=new Date(),f=function(x){return('0'+x.getDate()).slice(-2)+'-'+('0'+(x.getMonth()+1)).slice(-2)+'-'+x.getFullYear()},P=[],n=0,T=0;
  do{n++;r=await fetch('/NoConformidad/IndexPartial',{method:'POST',headers:{'X-Requested-With':'XMLHttpRequest'},body:new URLSearchParams({FechaInicio:f(new Date(h.getFullYear(),h.getMonth()-1,1))+' 00:00',FechaFin:f(h)+' 23:59',ContratistaId:g('ContratistaId'),EsNC:g('EsNC'),respuestaId:g('respuestaId'),CantidadMostrar:100,page:n})});if(!r.ok)throw 0;var x=await r.text();P.push(x);T=+(/un total de\s+(\d+)/i.exec(x)||[])[1]||0}while(n*100<T&&n<20);
  window.opener.postMessage({vofNc:'marca',paginas:P,total:T},V);document.title=t}catch(e){document.title=t;alert('ForMap no contestó. Intenta otra vez.')}})()}
function junta(r){var vis={},L=[].concat.apply([],r.paginas.map(lee)).filter(function(x){return!vis[x.nc]&&(vis[x.nc]=1)});
 if(L.length!==r.total)throw new Error('ForMap dice que hay '+r.total+' NC y se leyeron '+L.length+'. No se guardó nada.');return L}
/* v: la pestaña de ForMap, abierta en el mismo clic para que el navegador no la bloquee */
function espera(v){return new Promise(function(ok,mal){var t=setInterval(function(){if(v.closed){fin();mal(new Error('Se cerró ForMap antes de traer las NC. Toca “Buscar NC” otra vez cuando quieras.'))}},1000);
 function oye(e){if(e.origin!=='https://formap.co'||e.source!==v||!e.data||e.data.vofNc!=='marca'||!Array.isArray(e.data.paginas))return;fin();try{v.close();W.focus()}catch(x){}try{ok(junta(e.data))}catch(x){mal(x)}}
 function fin(){clearInterval(t);W.removeEventListener('message',oye)}W.addEventListener('message',oye)})}
W.vofNC={hay:hay,trae:trae,lee:lee,espera:espera,enlace:'javascript:'+encodeURIComponent('('+marcador.toString()+')()')};
})();
