/* 01/01/2027 (Yair): "Buscar NC". VOF abre ForMap, la persona toca el marcador "Traer NC" y por ahí llegan el listado, las fotos, los videos y los PDF. Solo lee. */
(function(){
var W=window,F='https://formap.co',CAR=/^\/(CarpetaEvidenciaNC|CarpetaHistorialConciliacion)\/[^\/\\]+\.(jpe?g|png|pdf|mp4)$/i;
/* El marcador es solo un puente: corre en ForMap con la sesión de la persona y únicamente contesta el listado de NC y los archivos de esas dos carpetas. Lo demás vive aquí, así no toca arrastrarlo otra vez. */
function marcador(){(async function(){var V='https://vof-ordenes.duckdns.org',O=window.opener;
 if(location.host!=='formap.co')return alert('Este botón se toca en la pestaña de ForMap. En VOF toca Buscar NC.');
 if(!O)return alert('Abre ForMap desde VOF, con el botón Buscar NC.');
 var r;try{r=await fetch('/NoConformidad/index',{cache:'no-store'})}catch(e){return alert('ForMap no contestó. Intenta otra vez.')}
 if(/account\/login/i.test(r.url))return alert('Primero entra a ForMap. Después toca Traer NC.');
 if(!window.vofPuente){window.vofPuente=1;addEventListener('message',async function(e){var d=e.data;if(e.origin!==V||e.source!==O||!d||d.vofNc!=='pide')return;var s={vofNc:'da',id:d.id},t=[];
  try{var l=d.u==='/NoConformidad/IndexPartial';if(!l&&!/^\/(CarpetaEvidenciaNC|CarpetaHistorialConciliacion)\/[^\/\\]+$/.test(d.u))throw 0;
   var x=await fetch(d.u,l?{method:'POST',headers:{'X-Requested-With':'XMLHttpRequest'},body:new URLSearchParams(d.c)}:{});s.est=x.status;s.sale=/account\/login/i.test(x.url);if(l)s.t=await x.text();else{s.b=await x.arrayBuffer();t=[s.b]}}catch(z){s.est=0}
  O.postMessage(s,V,t)})}
 document.title='Pasando las NC a VOF, no cierres';O.postMessage({vofNc:'listo',html:await r.text()},V)})()}
function lim(s){return String(s||'').replace(/\s+/g,' ').trim()}
function parte(v){var m=/^(\d\d)\/(\d\d)\/(\d{4})(?: (\d\d:\d\d:\d\d))?$/.exec(v);return m?{f:m[3]+'-'+m[2]+'-'+m[1],h:m[4]||''}:{f:'',h:''}}
function docu(h){return new DOMParser().parseFromString(h,'text/html')}
/* Cada NC viene en su tabla: título y grupo en los <th>, y los datos en parejas <span><b>nombre</b></span><span>valor</span> */
function lee(html){var RX=/\(NC ?# ?(\d+)\)/,out=[];[].forEach.call(docu(html).querySelectorAll('th'),function(h){var m=RX.exec(h.textContent);if(!m)return;var c=h.closest('tbody')||h.closest('table');if(!c)return;
 var v={},r={},o=v,A=[];[].forEach.call(c.querySelectorAll('span'),function(s){var b=s.firstElementChild,k=b&&b.tagName==='B'?lim(s.textContent).replace(/:$/,''):'',g=s.nextElementSibling;if(!k||!g||g.tagName!=='SPAN')return;if(o===v&&k==='Fecha'&&'Fecha'in v)o=r;if(!(k in o))o[k]=lim(g.textContent);
  if(k==='Evidencia'||k==='Adjunto')[].forEach.call(g.querySelectorAll('a[href]'),function(a){var u;try{u=new URL(a.getAttribute('href'),F)}catch(e){return}if(u.origin===F&&CAR.test(u.pathname))A.push({u:u.pathname,n:lim(a.textContent)})})});
 var H=[].map.call(c.querySelectorAll('th'),function(x){return lim(x.textContent)}).filter(Boolean),f=parte(v.Fecha||''),cero=function(x){return/^0*$/.test(x||'')?'':x};
 out.push({nc:m[1],grupo:H[H.indexOf(lim(h.textContent))+1]||'',tipificacion:v['Tipificación']||'',tecnico:v.Brigada||'',persona:v.Persona||'',aplica:v.Estado||'',nic:cero(v.NIC),orden:cero(v['O/S']),fecha:f.f,hora:f.h,detalle:v.Comentario||'',accion:r['Observación']||'',accion_fecha:r.Fecha||'',arch:A})});return out}
function dia(d){return('0'+d.getDate()).slice(-2)+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+d.getFullYear()}
/* v: la pestaña de ForMap, abierta en el mismo clic para que el navegador no la bloquee. Devuelve {lista(), archivo(u), cierra()} cuando tocan el marcador */
function puente(v){var n=0,esp={},html='',mu=null;return new Promise(function(ok,mal){
 var t=setInterval(function(){if(!v.closed)return;cierra();var e=new Error('Se cerró ForMap antes de terminar. Toca “Buscar NC” otra vez y sigue donde quedó.');e.fin=true;mu=e;Object.keys(esp).forEach(function(i){esp[i][1](e)});esp={};mal(e)},800);
 function cierra(){clearInterval(t);W.removeEventListener('message',oye);try{if(!v.closed)v.close()}catch(e){}}
 function pide(u,c,ms){return new Promise(function(si,no){if(mu)return no(mu);var id=++n,r=setTimeout(function(){delete esp[id];no(new Error('ForMap se demoró en contestar.'))},ms);
  esp[id]=[function(d){clearTimeout(r);if(d.sale)no(new Error('La sesión de ForMap se venció. Toca “Buscar NC” otra vez.'));else if(d.est!==200)no(new Error('ForMap no entregó lo que se pidió.'));else si(d)},function(e){clearTimeout(r);no(e)}];v.postMessage({vofNc:'pide',id:id,u:u,c:c},F)})}
 /* Mes por mes (ForMap se demora mucho con rangos largos), desde n meses atrás; cada mes se compara con el total que dice ForMap */
 async function lista(n,di){var d=docu(html),g=function(i){var e=d.getElementById(i);return e?e.value:''},h=new Date(),L=[],vis={};
  for(var k=n;k>=0;k--){var a=new Date(h.getFullYear(),h.getMonth()-k,1),b=new Date(a.getFullYear(),a.getMonth()+1,0),T=0,p=0,c=0;di(a);
   do{p++;var x=(await pide('/NoConformidad/IndexPartial',{FechaInicio:dia(a)+' 00:00',FechaFin:dia(b)+' 23:59',ContratistaId:g('ContratistaId'),EsNC:g('EsNC'),respuestaId:g('respuestaId'),CantidadMostrar:'100',page:String(p)},120000)).t;
    T=+(/un total de\s+(\d+)/i.exec(x)||[])[1]||0;lee(x).forEach(function(y){c++;if(!vis[y.nc]){vis[y.nc]=1;L.push(y)}})}while(p*100<T&&p<20);
   if(c!==T)throw new Error('ForMap dice que en '+('0'+(a.getMonth()+1)).slice(-2)+'/'+a.getFullYear()+' hay '+T+' NC y se leyeron '+c+'. No se guardó nada.')}return L}
 function oye(e){if(e.origin!==F||e.source!==v||!e.data)return;var d=e.data;if(d.vofNc==='listo'&&typeof d.html==='string'){html=d.html;ok({lista:lista,archivo:function(u){return pide(u,null,180000).then(function(x){return x.b})},cierra:cierra});return}
  if(d.vofNc==='da'&&esp[d.id]){var q=esp[d.id];delete esp[d.id];q[0](d)}}
 W.addEventListener('message',oye)})}
W.vofNC={lee:lee,puente:puente,enlace:'javascript:'+encodeURIComponent('('+marcador.toString()+')()')};
})();
