/* VOF Órdenes – TIPO DE BRIGADA y FOTO PARA WHATSAPP (23/12, Yair)
   · Configuración > Brigadas: cada técnico es Liviana, Pesada, Minicanasta o Escritorio (26/12: para cerrar por escritorio). Se guarda en la nube (cfg/brigadas) para todo el equipo.
   · Producción > Copiar foto: dibuja lo que se está viendo (con los filtros puestos) en una imagen clara y la copia al portapapeles. */
(function(){
var X=window.VOFX;if(!X)return;var esc=X.esc,toast=X.toast;
var TIPOS=[['L','Liviana'],['P','Pesada'],['M','Minicanasta'],['E','Escritorio']],NOM={L:'Liviana',P:'Pesada',M:'Minicanasta',E:'Para cerrar por escritorio'},COL={L:'#0369a1',P:'#b45309',M:'#7e22ce',E:'#475569'};
var B={},Q='',VER='',cola=Promise.resolve();
try{B=JSON.parse(localStorage.getItem('vof_brigadas')||'{}')||{}}catch(e){}
function k(t){return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/\s+/g,' ').trim()}
window.vofBrig=function(t){return B[k(t)]||''};window.vofBrigNom=function(t){return NOM[B[k(t)]]||''};window.vofBrigTipos=TIPOS;
function avisar(){try{localStorage.setItem('vof_brigadas',JSON.stringify(B))}catch(e){}document.dispatchEvent(new Event('vofbrigadas'))}
var PEND={},TG=0;   /* cambios que todavía no han llegado a la nube */
function encima(){Object.keys(PEND).forEach(function(t){if(PEND[t])B[t]=PEND[t];else delete B[t]})}
async function bajar(){var d=X.db();if(!d)return;var r=await d.doc('cfg/brigadas').get();if(r.exists)B=(r.data()||{}).m||{};encima()}
function cargar(n){if(!X.db()){if((n||0)<30)setTimeout(function(){cargar((n||0)+1)},2000);return}
 cola=cola.then(bajar).then(function(){avisar();pintarLista()},function(){})}
cargar();
/* primero se lee lo último de la nube y encima se ponen los cambios, para no pisar lo de otro compañero; los clics seguidos van en un solo guardado */
function poner(ts,v){ts.forEach(function(t){PEND[k(t)]=v});encima();avisar();pintarLista();clearTimeout(TG);TG=setTimeout(guardar,700)}
function guardar(){cola=cola.then(async function(){var d=X.db(),va=Object.assign({},PEND);if(!Object.keys(va).length)return;if(!d)throw 0;await bajar();
  await d.doc('cfg/brigadas').set({m:B,t:Date.now()});Object.keys(va).forEach(function(t){if(PEND[t]===va[t])delete PEND[t]});avisar();pintarLista()})
 .catch(function(){toast('No se pudo guardar la brigada en la nube. Se intenta otra vez en 15 segundos.',true);clearTimeout(TG);TG=setTimeout(guardar,15000)})}
function tecs(){var o={};(window._proTecs?window._proTecs():[]).forEach(function(t){if(t)o[k(t)]=t});Object.keys(B).forEach(function(t){if(!o[t])o[t]=t});return Object.keys(o).sort().map(function(x){return o[x]})}

/* ---------- SUPERVISOR DE CADA TÉCNICO (23/12, Yair) ----------
   Automático: el último que lo tuvo como "brigada asignada" en sus auditorías (RESULTADO/supervisores.json, lo arma la corrida).
   Si se escoge uno a mano en Configuración, ese manda (cfg/supervisores en la nube). '-' = sin supervisor. */
var SA={},SL=[],SM={},SX=[],SP={},SPX=[],STG=0,TS0='',SI=0;
try{var c0=JSON.parse(localStorage.getItem('vof_supervisores')||'{}');SA=c0.a||{};SL=c0.l||[];SM=c0.m||{};SX=c0.x||[]}catch(e){}
window.vofSup=function(t){var x=k(t),v=SM[x]||SA[x]||'';return v==='-'?'':v};
window.vofSups=function(){var o={};SL.concat(SX,Object.keys(SM).map(function(x){return SM[x]})).forEach(function(s){if(s&&s!=='-')o[s]=1});return Object.keys(o).sort()};
/* todos los técnicos con su supervisor (para la lista de Novedades) */
var SN={};window.vofTecs=function(){var o={};Object.keys(SA).concat(Object.keys(SM)).forEach(function(x){o[x]=1});return Object.keys(o).sort().map(function(x){return{t:SN[x]||x,s:window.vofSup(x)}})};
window.vofPorSup=function(a,b){return a===b?0:!a?1:!b?-1:a.localeCompare(b)};
function sAvisar(){try{localStorage.setItem('vof_supervisores',JSON.stringify({a:SA,l:SL,m:SM,x:SX}))}catch(e){}document.dispatchEvent(new Event('vofbrigadas'));pintarLista()}
function sEncima(){Object.keys(SP).forEach(function(t){if(SP[t])SM[t]=SP[t];else delete SM[t]});SPX.forEach(function(n){if(SX.indexOf(n)<0)SX.push(n)})}
async function sBajar(){var d=X.db();if(!d)return;var r=await d.doc('cfg/supervisores').get();if(r.exists){var v=r.data()||{};SM=v.m||{};SX=v.x||[]}sEncima()}
async function sAuto(){try{var es=function(x){return(x.title||'').toLowerCase()==='supervisores.json'},f=null;
  /* primero Drive (no hay que esperar a que termine la corrida); si no responde, la copia del servidor */
  if(window.vofPuente)try{f=((await window.vofPuente('listar',{carpeta:X.DR.res})).files||[]).filter(es)[0]}catch(e){}
  if(!f)f=(await X.drLista(X.DR.res)).filter(es)[0];if(!f){if(!SL.length&&SI++<10)setTimeout(sAuto,30000);return}var fm=f.id+String(f.modifiedTime);if(fm===TS0)return;
  var j=JSON.parse(new TextDecoder().decode(await X.drBytes(f.id,[123])));SA={};Object.keys(j.tec||{}).forEach(function(t){SA[k(t)]=j.tec[t];SN[k(t)]=t});SL=j.sup||[];TS0=fm;sAvisar()}catch(e){if(!SL.length&&SI++<10)setTimeout(sAuto,30000)}}
function sCargar(n){if(!X.db()||!X.mcp()){if((n||0)<30)setTimeout(function(){sCargar((n||0)+1)},2000);return}sAuto();cola=cola.then(sBajar).then(sAvisar,function(){})}
sCargar();setInterval(function(){if(!document.hidden&&X.mcp())sAuto()},600000);
function sPoner(t,v){SP[k(t)]=v;sEncima();if(!v)delete SM[k(t)];sAvisar();clearTimeout(STG);STG=setTimeout(sGuardar,700)}
function sGuardar(){cola=cola.then(async function(){var d=X.db(),va=Object.assign({},SP),vx=SPX.slice();if(!Object.keys(va).length&&!vx.length)return;if(!d)throw 0;await sBajar();
  await d.doc('cfg/supervisores').set({m:SM,x:SX,t:Date.now()});Object.keys(va).forEach(function(t){if(SP[t]===va[t])delete SP[t]});SPX=SPX.filter(function(n){return vx.indexOf(n)<0});sAvisar()})
 .catch(function(){toast('No se pudo guardar el supervisor en la nube. Se intenta otra vez en 15 segundos.',true);clearTimeout(STG);STG=setTimeout(sGuardar,15000)})}
function sLista(t){var x=k(t),m=SM[x]||'',a=SA[x]||'';return'<select data-brs="'+esc(t)+'" aria-label="Supervisor de '+esc(t)+'"><option value="">'+(a?esc(a)+' (automático)':'Escoge el supervisor')+'</option>'+
 window.vofSups().map(function(s){return'<option value="'+esc(s)+'"'+(m===s?' selected':'')+'>'+esc(s)+'</option>'}).join('')+'<option value="-"'+(m==='-'?' selected':'')+'>Sin supervisor</option></select>'}
document.addEventListener('change',function(e){var t=e.target;if(!t.getAttribute||!t.hasAttribute('data-brs'))return;var n=t.getAttribute('data-brs');sPoner(n,t.value);
 [].forEach.call(document.querySelectorAll('[data-brs]'),function(x){if(x.getAttribute('data-brs')===n)x.focus()})});
function sAgregar(){var i=document.getElementById('brN'),n=k(i.value);if(!n)return;if(window.vofSups().some(function(s){return k(s)===n})){toast('Ese supervisor ya está en la lista.',true);return}
 SPX.push(n);sEncima();i.value='';sAvisar();clearTimeout(STG);STG=setTimeout(sGuardar,700);toast(n+' ya sale en la lista de supervisores')}

/* ---------- Configuración > Brigadas ---------- */
var st=document.createElement('style');st.textContent='#brL{display:flex;flex-direction:column;gap:6px;margin-top:8px}.brr{border:1px solid var(--ln);border-radius:9px;padding:8px 9px}.brr b{display:block;font-size:12.5px;margin-bottom:6px;overflow-wrap:anywhere}'+
 '.brs{display:grid;grid-template-columns:1fr 1fr;gap:5px}#cfgBox .brs button,#cfgBox .brf button{font:inherit;font-size:12px;padding:6px 4px;border-radius:7px;border:1px solid var(--ln);background:transparent;color:var(--tx);cursor:pointer}'+
 '#cfgBox .brs button[aria-pressed=true]{color:#fff;font-weight:700;border-color:transparent}#cfgBox .brf{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0}#cfgBox .brf button{padding:5px 9px}#cfgBox .brf button.on{border-color:var(--ac);color:var(--ac);font-weight:700}'+
 '#estPan #cfgBox #brQ{flex:none;height:auto;min-height:36px;margin:0;width:100%;box-sizing:border-box;font:inherit;font-size:13px;padding:8px 10px;border-radius:9px;border:1px solid var(--ln);background:var(--card);color:var(--tx)}'+
 '#cfgBox select[data-brs]{width:100%;box-sizing:border-box;margin-top:6px;font:inherit;font-size:12px;padding:6px 8px;border-radius:7px;border:1px solid var(--ln);background:var(--card);color:var(--tx)}.brh{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:700;color:var(--ac);padding:10px 2px 2px;border-bottom:2px solid var(--ac)}#cfgBox .brh.no{color:var(--er);border-color:var(--er)}#estPan #cfgBox .bra{flex:none;display:flex;gap:6px;margin-top:12px}#estPan #cfgBox .bra input{flex:1;min-width:0;border-radius:7px;padding:7px 9px}'+
 '.brt{display:inline-block;margin-left:8px;padding:1px 8px;border-radius:99px;font-size:11px;font-weight:700;color:#fff;vertical-align:1px}'+
 '#cfgTabs.tabs button{padding-left:4px;padding-right:4px;min-width:0}'+
 '#pfM{position:fixed;inset:0;z-index:99999;background:rgba(10,15,25,.62);display:flex;align-items:center;justify-content:center;padding:18px}#pfM[hidden]{display:none}#pfM .pfw{background:#fff;color:#111827;border-radius:16px;max-width:min(940px,96vw);max-height:94vh;display:flex;flex-direction:column;overflow:hidden}'+
 '#pfM .pfh{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;padding:14px 16px;border-bottom:1px solid #e5e7eb;font-size:14px}#pfM .pfh span{flex:1;min-width:210px}#pfM button{font:inherit;font-size:13px;font-weight:600;padding:8px 14px;border-radius:9px;border:1px solid #cbd5e1;background:#fff;color:#111827;cursor:pointer}#pfM button.pr{background:#15803d;border-color:#15803d;color:#fff}'+
 '#pfM button:focus-visible{outline:3px solid #2563eb;outline-offset:2px}#pfM .pfi{overflow:auto;padding:14px;background:#e5e7eb}#pfM img{display:block;width:100%;height:auto;border-radius:8px}';document.head.appendChild(st);
function cuenta(T){var c={L:0,P:0,M:0,E:0,'-':0};T.forEach(function(t){c[window.vofBrig(t)||'-']++});return c}
function pintarLista(){var L=document.getElementById('brL');if(!L)return;var T=tecs(),c=cuenta(T),q=k(Q);
 document.getElementById('brF').innerHTML=[['','Todos',T.length]].concat(TIPOS.map(function(t){return[t[0],t[1],c[t[0]]]}),[['-','Sin brigada',c['-']],['s','Sin supervisor',T.filter(function(t){return!window.vofSup(t)}).length]]).map(function(x){return'<button type="button" data-brf="'+x[0]+'" class="'+(VER===x[0]?'on':'')+'">'+x[1]+' '+x[2]+'</button>'}).join('');
 var F=T.filter(function(t){return(!q||(k(t)+' '+k(window.vofSup(t))).indexOf(q)>=0)&&(!VER||(VER==='s'?!window.vofSup(t):(window.vofBrig(t)||'-')===VER))}),ant=null,cu={};
 F.forEach(function(t){var s=window.vofSup(t);cu[s]=(cu[s]||0)+1});F.sort(function(a,b){return window.vofPorSup(window.vofSup(a),window.vofSup(b))||k(a).localeCompare(k(b))});
 L.innerHTML=F.length?F.map(function(t){var v=window.vofBrig(t),s=window.vofSup(t),h=s===ant?'':'<div class="brh'+(s?'':' no')+'"><span>'+esc(s||'Sin supervisor')+'</span><span>'+cu[s]+'</span></div>';ant=s;return h+'<div class="brr"><b>'+esc(t)+'</b><div class="brs" role="group" aria-label="Brigada de '+esc(t)+'">'+TIPOS.map(function(x){var on=v===x[0];return'<button type="button" data-brt="'+esc(t)+'" data-brv="'+x[0]+'" aria-pressed="'+on+'"'+(on?' style="background:'+COL[x[0]]+'"':'')+'>'+x[1]+'</button>'}).join('')+'</div>'+sLista(t)+'</div>'}).join(''):'<p class="mu sm">'+(T.length?'No hay técnicos con ese filtro.':'Cargando la lista de técnicos…')+'</p>'}
window.vofBrigCfg=function(b){if(!document.getElementById('brL')){b.innerHTML='<p class="mu sm">Escoge la brigada y el supervisor de cada técnico. Se guarda solo para todo el equipo. El supervisor automático es el último que lo tuvo asignado en sus auditorías; si escoges otro, queda el tuyo.</p><input type="search" id="brQ" placeholder="Buscar técnico o supervisor" aria-label="Buscar técnico o supervisor"><div class="brf" id="brF"></div><div id="brL"></div><div class="bra"><input id="brN" placeholder="Nombre de otro supervisor" aria-label="Nombre de otro supervisor"><button type="button" id="brNA">Agregar</button></div>';
  Q='';document.getElementById('brNA').onclick=sAgregar;document.getElementById('brN').onkeydown=function(e){if(e.key==='Enter')sAgregar()};document.getElementById('brQ').oninput=function(){Q=this.value;pintarLista()};
  if(window._proCargar)window._proCargar().then(pintarLista);cargar();sCargar()}pintarLista()};
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-brt],[data-brf]');if(!t)return;
 if(t.hasAttribute('data-brf')){VER=t.getAttribute('data-brf');pintarLista();return}
 var n=t.getAttribute('data-brt'),v=t.getAttribute('data-brv');poner([n],window.vofBrig(n)===v?'':v);
 [].forEach.call(document.querySelectorAll('[data-brt]'),function(x){if(x.getAttribute('data-brt')===n&&x.getAttribute('data-brv')===v)x.focus()})});
window.vofBrigTag=function(t){var v=window.vofBrig(t);return v?'<span class="brt" style="background:'+COL[v]+'">'+NOM[v]+'</span>':''};

/* ---------- Foto para WhatsApp ---------- */
function titulo(s){return String(s).toLowerCase().replace(/(^|[\s.'-])(\S)/g,function(m,a,b){return a+b.toUpperCase()})}
function plata(v){return'$ '+Math.round(v).toLocaleString('es-CO')}
function dibujar(D){
 var FU='Inter,"Segoe UI",Roboto,Arial,sans-serif',R=[],G={};
 D.filas.forEach(function(f){var b=D.modo?f.gr:window.vofSup(f.t);(G[b]=G[b]||[]).push(f)});
 var ord=Object.keys(G).sort(window.vofPorSup),agrupa=ord.length>1||(ord.length===1&&!!ord[0]),pil=D.filas.some(function(f){return window.vofBrig(f.t)}),i=0,CB={L:'Liviana',P:'Pesada',M:'Minican.',E:'Escrit.'};
 ord.forEach(function(b){var l=G[b];if(agrupa)R.push({g:D.modo==='pro'?(b==='PQR'?b:titulo(b)):b?titulo(b):'Sin supervisor',c:b?'#1f5f8b':'#475569',n:l.length,o:l.reduce(function(a,x){return a+x.n},0),r:l.reduce(function(a,x){return a+(x.r||0)},0),v:l.reduce(function(a,x){return a+x.v},0),e:l.reduce(function(a,x){return a+x.ei},0),en:l.reduce(function(a,x){return a+x.en},0)});l.forEach(function(f){R.push(f)})});
 var dos=R.length>32,H=dos?46:50,RP=D.rep?116:0,CW=(dos?860:1000)+(pil?96:0)+RP,M=40,GAP=40,W=dos?CW*2+GAP+M*2:CW+M*2,mitad=dos?Math.ceil(R.length/2):R.length;
 if(dos&&R[mitad-1].g)mitad--;                                    /* que un título de supervisor no quede solo al final */
 var cols=dos?[R.slice(0,mitad),R.slice(mitad)]:[R];if(dos&&agrupa&&!cols[1][0].g){var ug=cols[0].filter(function(f){return f.g}).pop();cols[1].unshift({g:ug.g+', sigue',c:ug.c,sg:1})}
 var TR=D.filas.reduce(function(a,x){return a+(x.r||0)},0),cab=236+(D.filtro?38:0),alto=Math.max.apply(null,cols.map(function(c){return c.length})),A=cab+44+alto*H+26+66+30;
 var c=document.createElement('canvas');c.width=W;c.height=A;var x=c.getContext('2d');
 function T(s,px,y,t,p,co,al,max){t=t||24;var ss=String(s);do{x.font=(p||400)+' '+t+'px '+FU;if(!max||x.measureText(ss).width<=max||t<=20)break;t--}while(1);
  if(max&&x.measureText(ss).width>max){while(ss.length>3&&x.measureText(ss+'…').width>max)ss=ss.slice(0,-1);ss=ss.trim()+'…'}x.fillStyle=co||'#0f172a';x.textAlign=al||'left';x.textBaseline='middle';x.fillText(ss,px,y)}
 function caja(px,y,w,h,r,co){x.fillStyle=co;x.beginPath();if(x.roundRect)x.roundRect(px,y,w,h,r);else x.rect(px,y,w,h);x.fill()}
 x.fillStyle='#ffffff';x.fillRect(0,0,W,A);x.fillStyle='#123a5a';x.fillRect(0,0,W,96);
 T('Producción por técnico',M,49,38,700,'#ffffff');T(D.fecha,W-M,49,28,600,'#ffffff','right');
 var y=96;if(D.filtro){x.fillStyle='#fef3c7';x.fillRect(0,y,W,38);T(D.filtro,M,y+20,22,600,'#78350f','left',W-M*2);y+=38}
 var K=[['Técnicos',D.tn||D.filas.length],[RP?'Realizadas':'Órdenes',D.n.toLocaleString('es-CO')]].concat(RP?[['Reprogramadas',TR.toLocaleString('es-CO')]]:[],[['Efectividad',D.ef],['Valor',plata(D.v)]]),kw=(W-M*2)/(RP?5.6:4.6),kx=M;
 K.forEach(function(q,j){T(q[0],kx,y+36,22,500,'#475569');T(q[1],kx,y+74,36,700,j===K.length-1?'#166534':'#0f172a');kx+=j===0?kw*.95:j===1?kw*.95:kw*1.15});
 y=cab-24;
 cols.forEach(function(col,ci){var L=M+ci*(CW+GAP),E=L+CW,cv=E-14,cr=E-(dos?212:240),co=cr-RP,ce=E-(dos?316:366)-RP,nx=L+(dos?52:60),nn=nx+(pil?100:0),yy=y;
  x.fillStyle='#e2e8f0';x.fillRect(L,yy,CW,44);T('Técnico',nn,yy+23,20,700,'#334155');T('Efectiv.',ce,yy+23,20,700,'#334155','right');T(RP?'Realiz.':'Órdenes',co,yy+23,20,700,'#334155','right');if(RP)T('Reprog.',cr,yy+23,20,700,'#334155','right');T('Valor',cv,yy+23,20,700,'#334155','right');yy+=44;
  col.forEach(function(f,j){var m=yy+H/2+1;
   if(f.g){x.fillStyle=f.c;x.fillRect(L,yy,CW,H);if(f.sg)T(f.g,L+14,m,25,700,'#ffffff','left',CW-40);else{T(f.g+' ('+f.n+')',L+14,m,25,700,'#ffffff','left',ce-L-120);T(D.pct(f.e,f.en),ce,m,24,700,'#ffffff','right');T(f.o,co,m,24,700,'#ffffff','right');if(RP)T(f.r,cr,m,24,700,'#ffffff','right');T(plata(f.v),cv,m,24,700,'#ffffff','right')}}
   else{f.i=f.i||++i;if(j%2){x.fillStyle='#f4f7fa';x.fillRect(L,yy,CW,H)}T(f.i,L+(dos?38:44),m,20,500,'#64748b','right');if(pil){var bt=window.vofBrig(f.t);if(bt){caja(nx,yy+H/2-14,90,28,14,COL[bt]);T(CB[bt],nx+45,m,17,700,'#ffffff','center')}}T(titulo(f.t),nn,m,25,600,'#0f172a','left',ce-nn-(dos?92:100));T(f.e,ce,m,25,600,'#0f172a','right');T(f.n,co,m,25,600,'#0f172a','right');if(RP)T(f.r,cr,m,25,600,'#0f172a','right');T(plata(f.v),cv,m,25,700,'#166534','right')}
   x.fillStyle='#dbe2ea';x.fillRect(L,yy+H-1,CW,1);yy+=H})});
 var yt=y+44+alto*H+26;caja(M,yt,W-M*2,66,12,'#123a5a');T('TOTAL',M+22,yt+34,30,700,'#ffffff');T(D.n.toLocaleString('es-CO')+(RP?' realizadas    '+TR.toLocaleString('es-CO')+' reprogramadas    ':' órdenes    ')+D.ef+' efectividad    '+plata(D.v),W-M-22,yt+34,30,700,'#ffffff','right');
 return c}
var MOD=null,UL=null,FOCO=null;
function modal(){if(MOD)return MOD;MOD=document.createElement('div');MOD.id='pfM';MOD.hidden=true;MOD.setAttribute('role','dialog');MOD.setAttribute('aria-modal','true');MOD.setAttribute('aria-label','Foto de producción');
 MOD.innerHTML='<div class="pfw"><div class="pfh"><span id="pfT" role="status"></span><button type="button" class="pr" id="pfC">Copiar otra vez</button><button type="button" id="pfS" hidden>Compartir</button><button type="button" id="pfD">Descargar</button><button type="button" id="pfX">Cerrar</button></div><div class="pfi"><img id="pfI" alt="Foto de la producción por técnico"></div></div>';
 document.body.appendChild(MOD);var cerrar=function(){MOD.hidden=true;if(FOCO&&FOCO.focus)FOCO.focus()};
 MOD.onclick=function(e){if(e.target===MOD)cerrar()};document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!MOD.hidden)cerrar()});
 document.getElementById('pfX').onclick=cerrar;document.getElementById('pfC').onclick=copiar;
 document.getElementById('pfD').onclick=function(){if(!UL)return;var a=document.createElement('a');a.href=UL.url;a.download=UL.nom;document.body.appendChild(a);a.click();a.remove()};
 document.getElementById('pfS').onclick=function(){if(UL)navigator.share({files:[UL.f]}).catch(function(){})};return MOD}
function decir(t){document.getElementById('pfT').textContent=t}
async function copiar(){if(!UL)return;decir('Copiando…');
 try{await navigator.clipboard.write([new ClipboardItem({'image/png':UL.b})]);decir('Foto copiada. Abre el chat de WhatsApp y pégala con Ctrl + V.')}
 catch(e){decir('Este navegador no dejó copiarla. Dale a Descargar y adjúntala en WhatsApp.')}}
window.vofFotoProd=function(D){if(!D.filas.length){toast('No hay técnicos para la foto con estos filtros.',true);return}return window.vofFotoLienzo(function(){return dibujar(D)},'produccion_'+D.archivo+'.png','Foto de la producción por técnico')};
/* muestra y copia cualquier dibujo (Producción y Antigüedad) */
window.vofFotoLienzo=async function(hacer,nom,alt){
 /* se abre de una y sin la foto anterior: nunca se queda a la vista (ni se dice "copiada") una que no es */
 if(UL)URL.revokeObjectURL(UL.url);UL=null;modal();decir('Armando la foto…');document.getElementById('pfI').removeAttribute('src');document.getElementById('pfI').alt=alt;MOD.setAttribute('aria-label',alt);FOCO=document.activeElement;document.getElementById('pfS').hidden=true;MOD.hidden=false;
 try{if(document.fonts&&document.fonts.load)await Promise.race([Promise.all(['400','500','600','700'].map(function(p){return document.fonts.load(p+' 24px Inter')})),new Promise(function(r){setTimeout(r,800)})])}catch(e){}
 var c=hacer(),u=atob(c.toDataURL('image/png').split(',')[1]),a=new Uint8Array(u.length);for(var i=0;i<u.length;i++)a[i]=u.charCodeAt(i);   /* toBlob a veces se demora varios segundos */
 var b=new Blob([a],{type:'image/png'});UL={b:b,url:URL.createObjectURL(b),nom:nom};UL.f=new File([b],UL.nom,{type:'image/png'});
 document.getElementById('pfI').src=UL.url;document.getElementById('pfS').hidden=!(navigator.canShare&&navigator.canShare({files:[UL.f]}));document.getElementById('pfC').focus();await copiar()};
})();
