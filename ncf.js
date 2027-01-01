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
 var vis={},L=[].concat.apply([],r.paginas.map(lee)).filter(function(x){return!vis[x.nc]&&(vis[x.nc]=1)});
 if(L.length!==r.total)throw new Error('ForMap dice que hay '+r.total+' NC y se leyeron '+L.length+'. No se guardó nada.');return L}
W.vofNC={hay:hay,trae:trae,lee:lee};
})();
