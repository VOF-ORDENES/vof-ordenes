/* VOF Órdenes – versión GitHub conectada al Google Drive de Yair por un Apps Script (el "puente").
   - La dirección del puente va en config.js (window.VOF_PUENTE).
   - Cada analista escribe una sola vez la clave del equipo; queda guardada en su navegador.
   - Archivos: el puente lee VOF CAMP con la cuenta de Yair (RESULTADO, ORDENES, CAMBIOS REALIZADOS, VIDEOS).
   - Datos compartidos: lo que se marca en Validar IA y en Videos lo guarda el puente para todo el equipo.
   - IA: el puente usa las claves de Gemini / OpenRouter / Cloudflare guardadas en el Apps Script
     y rota solo cuando una se queda sin cupo. Los analistas no ven las claves.
   Este archivo crea window.claude.use('mcp' | 'db' | 'sample') para que el resto de la página funcione igual. */
(function(){
var URL_P=(window.VOF_PUENTE||'').trim();if(!/^https?:\/\//.test(URL_P))URL_P='';
var CLAVE='';try{CLAVE=localStorage.getItem('vof_clave_equipo')||''}catch(e){}
var ESTADO={ok:false,err:'',ia:null,ult:'',iaErr:''};

async function puente(accion,datos){
 if(!URL_P)throw{code:'server_not_connected',message:'Falta la dirección del puente en config.js'};
 var cuerpo=Object.assign({accion:accion,clave:CLAVE},datos||{});
 var r=await fetch(URL_P,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(cuerpo),redirect:'follow'});
 var j=await r.json().catch(function(){return{ok:false,error:'El puente no respondió bien (HTTP '+r.status+')'}});
 if(!j.ok){var e=new Error(j.error||'Error del puente');e.code=j.codigo==='clave'?'not_granted':'tool_error';e.codigo=j.codigo;throw e}
 return j}

window.vofPuente=puente;
/* ---- conexión: se prueba la clave una vez al cargar ---- */
var GOO=null;
var LISTO=(async function(){
 if(!URL_P||!CLAVE)return;
 GOO=puente('ping').then(function(j){ESTADO.ok=true;ESTADO.ia=j.ia});GOO.catch(function(){});
 /* 30/12: en el servidor propio la clave la confirma el mismo servidor, sin esperar a Google (que tarda unos 3 segundos o a veces no contesta) */
 if(/(^|\.)duckdns\.org$/.test(location.hostname))try{await Promise.any([GOO,fetch('/ping.json',{headers:{'X-VOF-Clave':CLAVE},cache:'no-store'}).then(function(r){if(!r.ok)throw 0;ESTADO.ok=true})]);return}catch(e){}
 try{await GOO}
 catch(e){ESTADO.err=e.codigo==='clave'?'La clave del equipo no es correcta.':(e.message||'No se pudo conectar con el puente.')}
})();

/* ---- Servidor propio (Contabo): copia de RESULTADO, CAMBIOS, VIDEOS y FOTOS que dejan los robots.
   Mucho más rápido que el puente. Si no hay clave del servidor, la carpeta no está o el servidor no responde,
   se usa el puente como siempre (las actas PDF siempre van por Drive). ---- */
var SRV_MODO=/(^|\.)duckdns\.org$/.test(location.hostname);   /* el panel abierto desde el servidor propio */
if(SRV_MODO)document.documentElement.classList.add('vof-srv','vof-tapa');   /* vof-tapa: el panel no se ve hasta pasar la portada */
var SRV=SRV_MODO?location.origin:'https://vof-ordenes.duckdns.org',SRV_CLAVE='',SRV_PROPIA=false;
try{if(!SRV_MODO)SRV_CLAVE=localStorage.getItem('vof_srv_clave')||''}catch(e){}
SRV_PROPIA=!!SRV_CLAVE;if(!SRV_CLAVE)SRV_CLAVE=CLAVE;window.vofSrvModo=SRV_MODO;   /* sin clave propia del servidor se prueba con la del equipo: una sola contraseña */
var SRV_DIR={'1jU_HN4gxf3tzOAeyxKnxpwQ6xah7T8PF':'RESULTADO','19opjY75bx_G5XCfeF72Vyd3dLfKgttIJ':'CAMBIOS REALIZADOS',
 '1EuXjhfuWCKHaDk1sWxoQWWlHvi5RqyFQ':'VIDEOS','18b0gbG_MGH0YKDzOBpgmHR210RjlmZDV':'VALIDACION DE FOTOS','1f7547-bKMRGK0Sp6afxRHkr3jWl9IO9K':'RESULTADO/legalizadas','15VtXoRfVCENQN6k5TAhoSV1iy3e-wlfZ':'RESULTADO/stock'};
var SRV_ID={},SRV_OFF=0,SRV_EST=SRV_CLAVE?'':'sin';   /* SRV_ID: nombre de carpeta -> id de Drive (para volver al puente) */
Object.keys(SRV_DIR).forEach(function(k){SRV_ID[SRV_DIR[k]]=k});
async function srvGet(ruta){
 if(!SRV_CLAVE||Date.now()<SRV_OFF)throw new Error('srv');
 /* 30/12: un parpadeo de la conexión ya no apaga el servidor 2 minutos: se intenta 3 veces y, si no se pudo, se vuelve a probar a los 10 segundos */
 var r=null;for(var i=0;;i++){var ctl=new AbortController(),t=setTimeout(function(){ctl.abort()},20000),lento=false,ini=Date.now();
  try{r=await fetch(SRV+'/'+ruta.split('/').map(encodeURIComponent).join('/'),{headers:{'X-VOF-Clave':SRV_CLAVE},cache:'no-store',signal:ctl.signal});if(r.status<502||r.status>504||i>1)break}
  catch(e){lento=Date.now()-ini>15000;if(i>1||lento){SRV_OFF=Date.now()+10000;SRV_EST='caido';pinta();throw e}}
  finally{clearTimeout(t)}
  await new Promise(function(z){setTimeout(z,i?1800:500)})}
 if(r.status===401){SRV_EST=SRV_PROPIA?'clave':'sin';SRV_OFF=Date.now()+3600000;pinta();throw new Error('clave')}
 if(!r.ok)throw new Error('srv '+r.status);
 if(SRV_EST!=='ok'){SRV_EST='ok';pinta()}
 return r}
function ab64(buf){var u=new Uint8Array(buf),s='',i;for(i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}
/* varias partes de la página piden la misma lista al abrir: se baja una vez y se comparte 3 segundos */
var LISTAS={};
function srvLista(dir){var x=LISTAS[dir];if(!x||Date.now()-x.t>3000){x=LISTAS[dir]={t:Date.now(),p:srvLista0(dir)};x.p.catch(function(){delete LISTAS[dir]})}return x.p.then(function(l){return l.map(function(f){return Object.assign({},f)})})}
async function srvLista0(dir){var j=await (await srvGet(dir+'/_lista.json')).json();
 (j.archivos||[]).forEach(function(a){LIGERO['srv:'+dir+'/'+a.nombre]={g:!!a.lig,t:a.t,p:a.partes,d:dir}});
 return (j.archivos||[]).map(function(a){return{id:'srv:'+dir+'/'+a.nombre,title:a.nombre,modifiedTime:new Date(a.t).toISOString(),fileSize:String(a.size||0),
  mimeType:/\.xlsx$/i.test(a.nombre)?'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':/\.json$/i.test(a.nombre)?'application/json':'application/octet-stream'}})
  .sort(function(a,b){return String(b.modifiedTime).localeCompare(String(a.modifiedTime))})}
/* archivo del servidor directo, sin pasarlo a base64; si es un Excel con copia liviana (.json.gz) se entrega ya leído (ver lig.js) */
var LIGERO={},BYTES={};
window.vofSrvGet=srvGet;
window.vofSrvBytes=function(id){id=String(id||'');var l=LIGERO[id];if(!l||!l.g)return srvBytes(id);   /* el mismo archivo no se baja ni se lee dos veces */
 var x=BYTES[id];if(!x||x.t!==l.t){x=BYTES[id]={t:l.t,p:srvBytes(id)};x.p.then(function(u){if(!u||!u.hojas)delete BYTES[id];else setTimeout(function(){if(BYTES[id]===x)delete BYTES[id]},60000)})}return x.p};
/* 27/12 (idea de Yair): el acumulado va en dos partes, el unificado (fijo todo el día, queda guardado en el equipo) y lo nuevo del día (partes.py).
   Si algo falta o no cuadra se baja completo. Lo guardado se borra al salir, sin clave o al llegar el unificado siguiente. */
var CB='vof-unificado',UB=null;
async function abreGz(r){return JSON.parse(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).text())}
async function unificado(dir,n){if(UB&&UB.n===n)return UB.x;var c=null,k=location.origin+'/unificado/'+n,r=null;try{c=await caches.open(CB);r=await c.match(k)}catch(e){}
 if(!r){r=await srvGet(dir+'/partes/'+n);if(c)try{var L=await c.keys();for(var i=0;i<L.length;i++)await c.delete(L[i]);await c.put(k,r.clone())}catch(e){}}
 try{UB={n:n,x:await abreGz(r)}}catch(e){if(c)c.delete(k);throw e}return UB.x}
async function porPartes(l){var P=await Promise.all([unificado(l.d,l.p.b),srvGet(l.d+'/partes/'+l.p.d).then(abreGz)]),B=P[0],D=P[1],O={};if(D.b!==l.p.b)throw new Error('partes');
 Object.keys(D.h).forEach(function(h){var F=[],b=B[h]||[];D.h[h][1].forEach(function(t){var x=t.f||b.slice(t[0],t[1]);for(var i=0;i<x.length;i++)F.push(x[i])});if(F.length!==D.h[h][0])throw new Error('partes');O[h]=F});return O}
if(!CLAVE&&window.caches)caches.delete(CB).catch(function(){});
async function srvBytes(id){if(id.indexOf('srv:')!==0)return null;var ruta=id.slice(4);
 if(LIGERO[id]&&LIGERO[id].p&&window.DecompressionStream&&window.XLSX)try{var w=new Uint8Array(2);w[0]=80;w[1]=75;w.hojas=await porPartes(LIGERO[id]);return w}catch(e){UB=null}
 if(LIGERO[id]&&LIGERO[id].g&&window.DecompressionStream&&window.XLSX)try{var r=await srvGet(ruta+'.json.gz'),u=new Uint8Array(2);u[0]=80;u[1]=75;
  u.hojas=JSON.parse(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).text());return u}catch(e){}
 try{return new Uint8Array(await (await srvGet(ruta)).arrayBuffer())}catch(e){return null}}
window.vofServidor=function(){return{estado:SRV_EST,url:SRV}};

/* ---- Drive (mcp) ---- */
var MCP={callTool:async function(srv,tool,input){
 if(tool==='search_files'){var m=/parentId = '([^']+)'/.exec(input.query||'');if(!m)return{payload:{files:[]}};
  if(SRV_DIR[m[1]]&&!input.pageToken){try{return{payload:{files:await srvLista(SRV_DIR[m[1]])}}}catch(e){}}
  var j=await puente('listar',{carpeta:m[1]});return{payload:{files:j.files||[]}}}
 if(tool==='download_file_content'){var id=String(input.fileId||'');
  if(id.indexOf('srv:')===0){var ruta=id.slice(4);
   try{return{blob:ab64(await (await srvGet(ruta)).arrayBuffer())}}
   catch(e){ /* el servidor no lo dio: se busca el mismo archivo en Drive por nombre */
    var k=ruta.lastIndexOf('/'),dir=ruta.slice(0,k),nom=ruta.slice(k+1),l=await puente('listar',{carpeta:SRV_ID[dir]});
    var f=(l.files||[]).filter(function(x){return x.title===nom})[0];if(!f)throw{code:'tool_error'};id=f.id}}
  var j2=await puente('bajar',{id:id});return{blob:j2.blob}}
 throw{code:'tool_error'}}};

/* ---- base compartida (db) ---- */
function docApi(ruta){return{
 get:async function(){if(/^snap/.test(ruta))return{exists:false,data:function(){return null}};var j=await puente('db_get',{ruta:ruta});var d=j.datos;return{exists:!!j.existe,id:ruta.split('/').pop(),data:function(){return d}}},
 set:async function(d){if(/^snap/.test(ruta))return;await puente('db_set',{ruta:ruta,datos:JSON.parse(JSON.stringify(d))})},
 delete:async function(){if(/^snap/.test(ruta))return;await puente('db_del',{ruta:ruta})}}}
function colApi(c){var q={orderBy:function(){return q},limit:function(){return q},where:function(){return q},
 get:async function(){if(/^snap/.test(c))return{docs:[]};var j=await puente('db_lista',{coleccion:c});
  return{docs:(j.docs||[]).map(function(x){return{id:x.id,data:function(){return x.datos}}})}},
 doc:function(id){return docApi(c+'/'+id)}};return q}
var DB={doc:docApi,collection:colApi};

/* ---- IA (misma forma que la capacidad sample de Claude) ---- */
function hayIA(){var ia=ESTADO.ia;if(!ia)return false;return Object.keys(ia).some(function(p){return(ia[p].guardadas||[]).some(Boolean)})}
async function b64(b){var u=new Uint8Array(await b.arrayBuffer()),s='',i;for(i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}
var sample=async function(t){return{text:JSON.stringify(await sample.json(t,{}))}};
sample.limits=async function(){return{images:{maxCount:16}}};
sample.json=async function(texto,opt){
 var imgs=await Promise.all(((opt&&opt.images)||[]).map(b64));
 try{var j=await puente('ia',{texto:texto,imagenes:imgs});ESTADO.ult=j.usado||'';ESTADO.iaErr=j.aviso||'';pinta();return j.datos}
 catch(e){ESTADO.iaErr=e.message||'falló';pinta();throw{code:'rate_limited',message:ESTADO.iaErr}}};

window.vofPuente=function(a,d){return puente(a,d)};
window.vofAviso=function(a,d){try{if(URL_P&&CLAVE)fetch(URL_P,{method:'POST',keepalive:true,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(Object.assign({accion:a,clave:CLAVE},d||{}))})}catch(e){}};   /* al cerrar la pestaña */
window.vofListo=function(){return LISTO.then(function(){return ESTADO.ok})};
window.vofIA=function(){return hayIA()};
window.claude={use:async function(n){await LISTO;if(!ESTADO.ok)return null;
 if(n==='mcp')return MCP;if(n==='db')return DB;if(n==='sample'){try{await GOO}catch(e){}return hayIA()?sample:null}return null}};

/* ---- barra de arriba y ventanas ---- */
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function pintaSrv(){var b=document.getElementById('ghSrv');if(!b)return;
 var t={ok:['● Servidor','ghok','Datos rápidos desde el servidor propio'],caido:['● Servidor caído','ghmal','No responde: se usa la copia de respaldo (más lento)'],
  clave:['● Clave del servidor mal','ghmal','La clave del servidor no es correcta: clic para cambiarla'],sin:['Servidor: poner clave','','Clic para poner la clave del servidor (datos más rápidos)'],
  '':['● Servidor…','','Probando el servidor']}[SRV_EST]||['Servidor','',''];
 b.textContent=t[0];b.className=t[1];b.title=t[2]}
function claveSrv(){var v=window.prompt('Clave del servidor (la que pusiste al instalar el servidor web). Déjala vacía para quitarla:',''); if(v===null)return;
 v=v.trim();try{if(v)localStorage.setItem('vof_srv_clave',v);else localStorage.removeItem('vof_srv_clave')}catch(e){}location.reload()}
function pinta(){pintaSrv();var e=document.getElementById('ghIA');if(!e)return;
 if(!ESTADO.ok){e.textContent='';return}
 var n=0;if(ESTADO.ia)Object.keys(ESTADO.ia).forEach(function(p){n+=(ESTADO.ia[p].guardadas||[]).filter(Boolean).length});
 e.textContent=n?('IA: '+n+' clave'+(n>1?'s':'')+(ESTADO.ult?' · usando '+ESTADO.ult:'')+(ESTADO.iaErr?' · ⚠ '+ESTADO.iaErr:'')):'IA: sin claves (las pone el administrador)'}
function modalClaves(){var m=document.getElementById('ghCfg'),ia=ESTADO.ia||{};
 m.querySelector('.ghb').innerHTML='<label class="ghadm">Clave de administrador<input type="password" id="ghAdm" autocomplete="off"></label>'+
  Object.keys(ia).map(function(p){var x=ia[p]||{guardadas:[]};
  return'<fieldset><legend>'+esc(x.nombre||p)+'</legend>'+[0,1,2,3,4].map(function(i){var g=(x.guardadas||[])[i];
   return'<label>Clave '+(i+1)+(g?' <b class="ghok">guardada</b>':'')+'<input type="password" autocomplete="off" data-p="'+p+'" data-i="'+i+'" placeholder="'+(g?'(dejar igual)':'pega la clave')+'"></label>'}).join('')+
   (p==='cloudflare'?'<label>ID de cuenta<input type="text" data-p="cloudflare" data-c="cuenta" value="'+esc(x.cuenta||'')+'"></label>':'')+
   '<label>Modelo<input type="text" data-p="'+p+'" data-c="modelo" value="'+esc(x.modelo||'')+'"></label></fieldset>'}).join('')+
  '<p class="mu">Escribe <b>-</b> en una clave para borrarla. Las claves se guardan en tu Apps Script; los analistas no las ven.</p><p class="ghmsg" id="ghMsg"></p>';
 m.hidden=false}
async function guardarClaves(){var m=document.getElementById('ghCfg'),c={};
 [].forEach.call(m.querySelectorAll('input[data-p]'),function(i){var p=i.getAttribute('data-p');c[p]=c[p]||{claves:['','','','','']};
  if(i.hasAttribute('data-i'))c[p].claves[+i.getAttribute('data-i')]=i.value.trim();else c[p][i.getAttribute('data-c')]=i.value.trim()});
 var msg=document.getElementById('ghMsg');msg.textContent='Guardando…';
 try{var j=await puente('claves_guardar',{admin:document.getElementById('ghAdm').value,cambios:c});var habia=hayIA();ESTADO.ia=j.ia;pinta();msg.textContent='Guardado.';
  if(habia!==hayIA())setTimeout(function(){location.reload()},600);else setTimeout(function(){m.hidden=true},700)}
 catch(e){msg.textContent=e.codigo==='admin'?'La clave de administrador no es correcta.':(e.message||'No se pudo guardar.')}}
async function entrar(){var i=document.getElementById('ghClave'),v=(i.value||'').trim();if(!v)return;CLAVE=v;
 var b=document.getElementById('ghEnt');b.disabled=true;b.textContent='Entrando…';
 try{await puente('ping');try{localStorage.setItem('vof_clave_equipo',v)}catch(e){}location.reload()}
 catch(e){b.disabled=false;b.textContent='Entrar';aviso(e.codigo==='clave'?'Esa clave no es correcta.':(e.message||'No se pudo conectar.'))}}
window.vofEntrar=async function(v,sinRecargar){v=String(v||'').trim();if(!v)throw new Error('Escribe la clave.');
 var antes=CLAVE;CLAVE=v;
 try{await puente('ping')}catch(e){CLAVE=antes;throw new Error(e.codigo==='clave'?'Esa clave no es correcta.':(e.message||'No se pudo conectar.'))}
 try{localStorage.setItem('vof_clave_equipo',v)}catch(e){}if(!sinRecargar)location.reload();return true};
window.vofLogueado=function(){return LISTO.then(function(){return ESTADO.ok})};
function aviso(t){var d=document.getElementById('ghAviso');if(d){d.querySelector('span').textContent=t;d.hidden=!t}}

/* 25/12 (Yair): al recargar se queda en el panel y en la misma pestaña; la portada sale al entrar de nuevo, con "Inicio" o al salir */
var IR_PANEL=false,VOLVER='';try{IR_PANEL=sessionStorage.getItem('vof_ir_panel')==='1';sessionStorage.removeItem('vof_ir_panel');VOLVER=sessionStorage.getItem('vof_en_panel')||'';if(VOLVER&&CLAVE)IR_PANEL=true;else VOLVER=''}catch(e){}
addEventListener('pagehide',function(){try{var h=document.documentElement.classList,b=document.querySelector('#tabs button.on');if(!h.contains('vof-port')&&h.contains('vof-tapa'))return;if(h.contains('vof-port')||!CLAVE)sessionStorage.removeItem('vof_en_panel');else sessionStorage.setItem('vof_en_panel',VOLVER||(b&&b.getAttribute('data-t'))||'nov')}catch(e){}});
function volverTab(n){n=n||0;if(!/^[a-z]+$/.test(VOLVER)||VOLVER==='nov'){VOLVER='';return}var b=document.querySelector('#tabs [data-t='+VOLVER+']');   /* algunas pestañas se crean un momento después */
 if(b&&!b.hidden&&getComputedStyle(b).display!=='none'){VOLVER='';if(!b.classList.contains('on'))b.click();return}if((n||0)<25)setTimeout(function(){volverTab((n||0)+1)},150);else VOLVER=''}
document.addEventListener('DOMContentLoaded',async function(){
 /* servidor: la portada sale de una, antes de comprobar la clave; el panel queda tapado hasta "Ir al panel" */
 if(SRV_MODO&&!IR_PANEL&&window.vofPortada)window.vofPortada.mostrar({logueado:!!CLAVE});
 await LISTO;
 if(SRV_MODO){if(!ESTADO.ok){if(window.vofPortada){window.vofPortada.mostrar({logueado:false});window.vofPortada.logueado(false)}}
  else if(IR_PANEL){document.documentElement.classList.remove('vof-tapa');setTimeout(volverTab,0)}}   /* después del ir('nov') con que arranca index.html */
 var bar=document.createElement('div');bar.id='ghBar';
 bar.innerHTML=ESTADO.ok?
  '<button type="button" id="ghIni">Inicio</button><span class="ghok">● Conectado</span><button type="button" id="ghCla">Claves de IA</button><span id="ghIA"></span><button type="button" id="ghSrv">Servidor</button><button type="button" id="ghSal" class="ghsal">Salir</button>':
  '<b>Clave del equipo</b><input type="password" id="ghClave" placeholder="Escribe la clave del equipo" autocomplete="current-password"><button type="button" id="ghEnt">Entrar</button>';
 bar.innerHTML+='<div id="ghAviso" hidden><span></span></div>';
 document.body.insertBefore(bar,document.body.firstChild);
 var m=document.createElement('div');m.id='ghCfg';m.hidden=true;
 m.innerHTML='<div class="ghw"><div class="ghh"><b>Claves de IA</b><span class="mu">Se usan en orden: Gemini 1→5, Groq 1→5, OpenRouter 1→5, Cloudflare 1→5. Si una se queda sin cupo o falla, pasa sola a la siguiente.</span></div><div class="ghb"></div>'+
  '<div class="ghf"><button type="button" id="ghGua">Guardar</button><button type="button" id="ghCer">Cerrar</button></div></div>';
 document.body.appendChild(m);
 m.onclick=function(e){if(e.target===m)m.hidden=true};
 document.getElementById('ghCer').onclick=function(){m.hidden=true};
 document.getElementById('ghGua').onclick=guardarClaves;
 if(ESTADO.ok){
  document.getElementById('ghCla').onclick=modalClaves;document.getElementById('ghIni').onclick=function(){if(window.vofPortada)window.vofPortada.mostrar({logueado:true})};document.getElementById('ghSrv').onclick=claveSrv;
  if(SRV_CLAVE)srvGet('ping.json').catch(function(){});
  document.getElementById('ghSal').onclick=function(){try{localStorage.removeItem('vof_clave_equipo')}catch(e){}location.reload()};pinta()}
 else{if(URL_P&&window.vofPortada&&!SRV_MODO)window.vofPortada.mostrar({error:CLAVE?ESTADO.err:''});
  document.getElementById('ghEnt').onclick=entrar;document.getElementById('ghClave').onkeydown=function(e){if(e.key==='Enter')entrar()};
  aviso(!URL_P?'Falta poner la dirección del Apps Script en config.js (pasos en el README).':ESTADO.err||'Escribe la clave del equipo para ver la información.')}
});
})();
