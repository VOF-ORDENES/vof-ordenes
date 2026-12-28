/* VOF Órdenes – pestaña BUSCADOR (28/12, Yair: "buscar por NIC y que me salga toda la información").
   Todo lo que se ha hecho en un predio desde 2023. Los datos los deja buscador.py en RESULTADO/buscador, partidos en pedacitos:
   solo se baja el del predio que se busca. hist = meses cerrados; rec = lo que se actualiza en cada corrida. */
(function(){
var X=window.VOFX;if(!X)return;var $=X.$,esc=X.esc,toast=X.toast,DIR='RESULTADO/buscador/';
var IX=null,IT=0,C={},ACT=null,TURNO=0;
var sec=document.createElement('section');sec.id='tBus';sec.hidden=true;$('tCri').parentNode.insertBefore(sec,$('tCri'));
sec.innerHTML='<form class="buf" id="buF" role="search"><input type="search" id="buQ" placeholder="NIC, orden, serie o dirección" aria-label="NIC, orden, serie o dirección" autocomplete="off" spellcheck="false" enterkeyhint="search"><button class="b" type="submit" id="buB">Buscar</button></form><div id="buR" aria-live="polite"></div>';
var st=document.createElement('style');st.textContent='#tBus{max-width:1080px;margin:0 auto}html:has(#tBus:not([hidden])) #vofRango{display:none}'+
'.buf{display:flex;gap:10px;margin:0 0 16px}html.glass .buf #buQ{flex:1;min-width:0;height:54px;padding:0 18px;font-size:19px;border-radius:14px!important}html.glass .buf #buB{height:54px;padding:0 26px;font-size:16px;font-weight:650;border-radius:14px!important;background:var(--ac)!important;color:var(--onac)!important;border-color:var(--ac)!important}'+
'.bun{color:var(--mu);font-size:15.5px;line-height:1.55;margin:6px 2px}.bup{border:1px solid var(--ln);border-radius:16px;background:var(--card);padding:18px 20px;margin:0 0 14px}.bup h2{margin:0;font-size:26px;font-weight:700;letter-spacing:0;text-transform:none;font-variant-numeric:tabular-nums}.buh{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap}.bup .bud{margin:4px 0 0;font-size:16.5px}'+
'.buk{display:flex;flex-wrap:wrap;gap:10px 30px;margin:16px 0 0}.buk div{min-width:90px}.buk b{display:block;font-size:24px;font-weight:700;line-height:1.15;font-variant-numeric:tabular-nums}.buk span{font-size:14px;color:var(--mu)}.bum{margin:14px 0 0;padding:12px 0 0;border-top:1px solid var(--ln);font-size:15.5px;line-height:1.6}.bum p{margin:0}'+
'.bua{border:1px solid #d98a1f;background:color-mix(in srgb,#d98a1f 13%,var(--card));border-radius:14px;padding:12px 16px;margin:0 0 14px;font-size:15.5px;line-height:1.5}.bua p{margin:0}'+
'.buv{border:1px solid var(--ln);border-radius:16px;background:var(--card);padding:16px 20px;margin:0 0 12px}.buv.sel{border-color:var(--ac);box-shadow:0 0 0 1px var(--ac)}.buv h3{margin:0;font-size:18px;font-weight:700;letter-spacing:0;text-transform:none}.buv .bus{margin:3px 0 0;color:var(--mu);font-size:14.5px}'+
'.bue{font-size:14px;font-weight:650;padding:4px 11px;border-radius:9px;border:1px solid var(--ln);white-space:nowrap}.bue.i{border-color:#d98a1f;background:color-mix(in srgb,#d98a1f 18%,var(--card))}.bue.c{border-color:#16a34a;background:color-mix(in srgb,#16a34a 16%,var(--card))}'+
'.buv dl{display:grid;grid-template-columns:150px 1fr;gap:6px 16px;margin:12px 0 0;font-size:15.5px;line-height:1.5}.buv dt{color:var(--mu)}.buv dd{margin:0;overflow-wrap:anywhere}.buv ul{margin:0;padding:0;list-style:none}.buv .z{color:var(--mu);font-variant-numeric:tabular-nums}.buv .bup0{margin:12px 0 0;font-size:15.5px;line-height:1.55}'+
'.bur{display:flex;gap:6px 14px;flex-wrap:wrap;border:1px dashed var(--ln);border-radius:14px;padding:11px 20px;margin:0 0 12px;font-size:15px;color:var(--mu)}.bur b{color:var(--tx);font-weight:600}'+
'html.glass .bul{display:block;width:100%;text-align:left;font:inherit;font-size:16px;color:var(--tx);background:var(--card);border:1px solid var(--ln);border-radius:14px;padding:13px 18px;margin:0 0 8px;cursor:pointer;min-height:44px}.bul:hover{border-color:var(--ac)}.bul b{font-variant-numeric:tabular-nums}.bul span{color:var(--mu);font-size:14.5px}'+
'#tBus .b{min-height:40px;padding:0 16px;font-size:14.5px}#tBus :focus-visible{outline:2px solid var(--ac);outline-offset:2px}'+
'@media(max-width:760px){.buf{gap:8px}html.glass .buf #buQ{font-size:17px;padding:0 14px}html.glass .buf #buB{padding:0 16px}.bup,.buv{padding:15px 15px}.buv dl{grid-template-columns:1fr;gap:1px}.buv dd{margin:0 0 8px}.buk{gap:12px 22px}}';document.head.appendChild(st);

function n(s){return String(s==null?'':s).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim()}
function nom(s){return String(s||'').toLowerCase().replace(/(^|[\s\-.(])([a-záéíóúñü])/g,function(_,a,b){return a+b.toUpperCase()})}
function fra(s){s=String(s||'');return s.charAt(0)+s.slice(1).toLowerCase()}
function dia(f){var m=/^(\d{4})-(\d\d)-(\d\d)/.exec(f||'');return m?new Date(+m[1],m[2]-1,+m[3]):null}
function fecha(f){var d=dia(f);if(!d)return'Sin fecha';var t=d.toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long',year:'numeric'});return t.charAt(0).toUpperCase()+t.slice(1)}
function corta(f){var d=dia(f);return d?d.toLocaleDateString('es-CO',{day:'numeric',month:'long',year:'numeric'}):''}
async function gz(ruta){if(C[ruta])return C[ruta];return C[ruta]=(async function(){var r;try{r=await window.vofSrvGet(DIR+ruta)}catch(e){if(/404/.test(e&&e.message||''))return null;delete C[ruta];throw e}
 var u=new Uint8Array(await r.arrayBuffer());return JSON.parse(u[0]===31&&u[1]===139?await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text():new TextDecoder().decode(u))})()}
async function indice(){if(IX&&Date.now()-IT<120000)return IX;var j=await(await window.vofSrvGet(DIR+'indice.json')).json();if(IX&&IX.rec&&j.rec&&IX.rec.d!==j.rec.d)Object.keys(C).forEach(function(k){if(k.indexOf('rec-')===0)delete C[k]});IX=j;IT=Date.now();return j}
function cajas(){return[IX.rec,IX.hist].filter(Boolean)}
/* lee el mismo dato en lo reciente y en lo histórico */
async function cada(t,k,num){var L=await Promise.all(cajas().map(function(c){return gz(c.d+'/'+t+'/'+(num%c[t])+'.json.gz')}));return L.map(function(j){return j&&j[k]}).filter(Boolean)}
function num(k){return Math.abs(+String(k).replace('S',''))}
function cuenta(z){var h=0;for(var i=0;i<z.length;i++)h=(h*31+z.charCodeAt(i))%100003;return h}   /* igual que pedazo_serie en buscador.py */

/* ---------- buscar ---------- */
var VIA=[['CARRERA','CR'],['KRA','CR'],['CRA','CR'],['KR','CR'],['CALLE','CL'],['CLL','CL'],['CLLE','CL'],['DIAGONAL','DG'],['DIAG','DG'],['TRANSVERSAL','TV'],['TRANSV','TV'],['TRV','TV'],['AVENIDA','AV']];
function dir(q){q=n(q).replace(/[#\-.,]/g,' ').replace(/\b(NO|NRO|CON)\b/g,' ');VIA.forEach(function(v){q=q.replace(new RegExp('\\b'+v[0]+'(?=\\d|\\b)','g'),v[1]+' ')});return q.replace(/\b(CL|CR|DG|TV|AV)(\d)/g,'$1 $2').replace(/\s+/g,' ').trim()}
async function predio(k){var L=await cada('n',k,num(k));if(!L.length)return null;var p={k:k,v:{},a:[],r:[]};L.reverse().forEach(function(x){Object.keys(x.v||{}).forEach(function(o){p.v[o]=x.v[o]});p.a=p.a.concat(x.a||[]);p.r=p.r.concat(x.r||[])});return p}
async function porOrden(o){var L=await cada('o',o,num(o));return L[0]||null}
async function porSerie(z){var o={};(await cada('z',z,cuenta(z))).reverse().forEach(function(x){Object.keys(x).forEach(function(k){o[k]=x[k]})});return Object.keys(o).length?o:null}
async function porDir(q){var T=dir(q).split(' ').filter(Boolean);if(T.join('').length<3)return[];var re=new RegExp('(^|[^A-Z0-9])'+T.map(function(t,i){return t.replace(/[^A-Z0-9]/g,'')+(i<T.length-1?'(?![A-Z0-9])':'')}).join('.*?[^A-Z0-9]')),o=[],ya={};
 var L=await Promise.all(cajas().map(function(c){return gz(c.d+'/dir.json.gz')}));
 L.forEach(function(s){if(!s)return;s.split('\n').forEach(function(l){var x=l.split('|');if(ya[x[0]])return;if(re.test(' '+dir(x[1])+' '+n(x[2]))){ya[x[0]]=1;o.push(x)}})});return o}
function espera(t){$('buR').innerHTML='<p class="bun">'+t+'</p>'}
async function busca(q){q=q.trim();var t=++TURNO,mio=function(){return t===TURNO},z=n(q).replace(/[^A-Z0-9]/g,'');if(!q){inicio();return}
 if(z.length<4){espera('Escribe por lo menos 4 números o letras.');return}
 if(!window.vofSrvGet){espera('El buscador lee del servidor. Entra a la página con la clave del equipo.');return}
 espera('Buscando…');$('buB').disabled=true;
 try{await indice();
  if(/^-?\d+$/.test(q.replace(/[\s.]/g,''))){var o=q.replace(/[\s.]/g,''),p=o[0]==='-'?null:await predio(String(+o)),s='';
   if(!p){var k=await porOrden(o)||(o[0]==='-'?null:await porOrden('-'+o));if(k){p=await predio(k);s=o}}
   if(p){if(mio())pinta(p,s);return}}
  var S=await porSerie(z);
  if(S){var os=Object.keys(S),K={};for(var i=0;i<os.length&&i<40;i++){var k2=await porOrden(os[i]);if(k2)(K[k2]=K[k2]||[]).push(os[i])}var ks=Object.keys(K);if(!mio())return;
   if(ks.length===1){pinta(await predio(ks[0]),K[ks[0]],z);return}
   if(ks.length){var P=[];for(var a=0;a<ks.length;a++)P.push(await predio(ks[a]));if(mio())lista(P.map(function(p,i){var v=p.v[K[ks[i]][0]];return[p.k,v[3],v[4],(S[K[ks[i]][0]]==='I'?'Instalada':'Encontrada')+' el '+corta(v[0]),K[ks[i]].join(',')]}),'La serie '+esc(q)+' aparece en '+ks.length+' predios.',z);return}}
  if(/[A-Z]/.test(z)&&/\d/.test(z)||/\s/.test(q)){var D=await porDir(q);if(!mio())return;if(D.length===1){pinta(await predio(D[0][0]));return}if(D.length){lista(D.slice(0,80),D.length>80?'Hay '+D.length.toLocaleString('es-CO')+' predios. Se muestran 80; escribe más de la dirección.':D.length+' predios con esa dirección.');return}}
  if(mio())$('buR').innerHTML='<p class="bun"><b>No encontré “'+esc(q)+'”.</b><br>El NIC, la orden y la serie van completos. La dirección puede ir por partes, por ejemplo: calle 45 23.'+(VE()?'<br>Si es una serie que tiene un técnico o está en bodega, búscala en Stock, Buscar serie.':'')+'</p>'}
 catch(e){if(mio())espera(/404/.test(e&&e.message||'')?'El buscador se está armando en el servidor. Vuelve en unos minutos.':'No se pudo buscar. Revisa el internet e intenta otra vez.')}
 finally{if(mio())$('buB').disabled=false}}
function VE(){return window.vofEsCoord||window.vofEsSup}
function lista(L,t,z){$('buR').innerHTML='<p class="bun">'+t+'</p>'+L.map(function(x){return'<button type="button" class="bul" data-k="'+esc(x[0])+'"'+(x[4]?' data-s="'+esc(x[4])+'"':'')+(z?' data-z="'+z+'"':'')+'><b>'+(x[0][0]==='S'?'Sin NIC':'NIC '+esc(x[0]))+'</b><br>'+esc(x[1]||'Sin dirección')+' <span>'+esc(nom(x[2]))+(x[3]?'<br>'+esc(x[3]):'')+'</span></button>'}).join('')}

/* ---------- el predio ---------- */
function marca(s,z){return z&&n(s).replace(/[^A-Z0-9]/g,'').indexOf(z)>=0?'<mark>'+esc(s)+'</mark>':esc(s)}
function tipo(t){var x=(IX.tipos||{})[t];return x?fra(x):''}
function pinta(p,sel,z){if(!p){espera('No encontré ese predio.');return}
 var S=[].concat(sel||[]),V=Object.keys(p.v).map(function(o){return{o:o,x:p.v[o]}}).sort(function(a,b){return a.x[0]<b.x[0]?1:a.x[0]>b.x[0]?-1:+b.o-+a.o}),ab=p.a.filter(function(a){return!p.v[a[0]]}),hay={};
 var R=p.r.filter(function(r){var k=r[0]+r[1]+r[3];return hay[k]?0:hay[k]=1}),u=V.find(function(v){return v.x[3]})||V[0],irr=V.filter(function(v){return v.x[7]==='I'}),con=V.filter(function(v){return v.x[7]==='C'});ACT={p:p,V:V,R:R};
 var ins=null,enc=null;V.some(function(v){var m=v.x[11].filter(function(m){return m[2]&&/MEDIDOR|ELECTRONICO/.test(m[0])&&!/BOLSA/.test(m[0])})[0];if(m){ins={m:m,v:v};return true}});V.some(function(v){if(v.x[9]){enc=v;return true}});
 var h='<div class="bup"><div class="buh"><div><h2>'+(p.k[0]==='S'?'Predio sin NIC':'NIC '+esc(p.k))+'</h2>'+(u?'<p class="bud">'+esc(u.x[3]||'Sin dirección')+(u.x[4]?', '+esc(nom(u.x[4])):'')+'</p>':'')+'</div>'+(V.length?'<button type="button" class="b" data-xl="1">Excel</button>':'')+'</div>'+
  '<div class="buk"><div><b>'+V.length+'</b><span>'+(V.length===1?'visita':'visitas')+'</span></div><div><b>'+irr.length+'</b><span>con irregularidad</span></div><div><b>'+con.length+'</b><span>conformes</span></div><div><b>'+R.length+'</b><span>'+(R.length===1?'reprogramación':'reprogramaciones')+'</span></div></div>'+
  (ins||enc?'<div class="bum">'+(ins?'<p><b>Último medidor instalado:</b> '+marca(ins.m[2],z)+', el '+corta(ins.v.x[0])+' ('+esc(fra(ins.m[0]))+').</p>':'')+(enc?'<p><b>Último medidor encontrado:</b> '+marca(enc.x[9],z)+', el '+corta(enc.x[0])+'.</p>':'')+'</div>':'')+'</div>';
 h+=ab.map(function(a){return'<div class="bua"><p><b>Tiene una orden abierta: '+esc(a[0])+'</b> ('+esc(a[1])+(tipo(a[1])?', '+esc(tipo(a[1]).toLowerCase()):'')+'). '+esc(fra(a[2]))+(/^\d+$/.test(a[3])?', '+a[3]+(a[3]==='1'?' día':' días')+' de antigüedad':'')+'. '+(/^no asignado$/i.test(a[4])||!a[4]?'Sin técnico asignado':'La tiene '+esc(nom(a[4])))+'.</p></div>'}).join('');
 var T=V.map(function(v){return{f:v.x[0],v:v}}).concat(R.map(function(r){return{f:r[0],r:r}})).sort(function(a,b){return a.f<b.f?1:a.f>b.f?-1:(a.r?1:0)-(b.r?1:0)});
 h+=T.map(function(t){if(t.r)return'<div class="bur"><b>Reprogramada</b><span>'+corta(t.r[0])+'</span><span>Orden '+esc(t.r[1])+'</span><span>'+esc(nom(t.r[2]))+'</span><span>'+esc(fra(t.r[3]))+'</span></div>';
  var o=t.v.o,x=t.v.x,d=[];
  d.push(['Técnico',esc(nom(x[5]))]);if(x[6].length)d.push(['Trabajo',x[6].map(function(w){return esc(fra(w))}).join('<br>')]);
  if(x[9])d.push(['Medidor encontrado',marca(x[9],z)]);if(x[10].length)d.push(['Sellos encontrados',x[10].map(function(s){return marca(s[1],z)+(s[0]?' <span class="z">'+s[0]+'</span>':'')}).join('<br>')]);
  if(x[11].length)d.push(['Material instalado','<ul>'+x[11].map(function(m){return'<li>'+String(m[1]).replace('.',',')+' '+esc(fra(m[0]))+(m[2]?' <span class="z">'+marca(m[2],z)+'</span>':'')+'</li>'}).join('')+'</ul>']);
  d.push(['Se cobró',x[12]?'Sí':'No']);
  return'<article class="buv'+(S.indexOf(o)>=0?' sel':'')+'" data-o="'+esc(o)+'"><div class="buh"><div><h3>'+fecha(x[0])+'</h3><p class="bus">Orden '+esc(o)+' · '+esc(x[1])+(tipo(x[1])?' '+esc(tipo(x[1]).toLowerCase()):'')+(x[2]?' · '+esc(x[2]==='PQR'?'PQR':fra(x[2])):'')+'</p></div>'+(x[7]==='I'?'<span class="bue i">Con irregularidad</span>':x[7]==='C'?'<span class="bue c">Conforme</span>':'')+'</div>'+
   (x[8]?'<p class="bup0">'+esc(x[8])+'</p>':'')+'<dl>'+d.map(function(y){return'<dt>'+y[0]+'</dt><dd>'+y[1]+'</dd>'}).join('')+'</dl>'+(x[13]?'<p class="bup0"><button type="button" class="b" data-acta="'+esc(o)+'">Ver acta</button></p>':'')+'</article>'}).join('');
 if(!T.length&&!ab.length)h+='<p class="bun">No hay visitas de este predio.</p>';
 $('buR').innerHTML=h;var e=S.length&&V.length>1&&$('buR').querySelector('.buv.sel');if(e)e.scrollIntoView({block:'center'});else scrollTo(0,0)}
function excel(){if(!ACT||typeof XLSX==='undefined')return;var p=ACT.p,A=[['Fecha','Orden','Tipo de orden','Proceso','Dirección','Barrio','Técnico','Trabajo','Resultado','Qué pasó','Medidor encontrado','Sellos encontrados','Material instalado','Se cobró']].concat(ACT.V.map(function(v){var x=v.x;
  return[x[0].split('-').reverse().join('/'),v.o,(x[1]+' '+tipo(x[1])).trim(),x[2],x[3],x[4],x[5],x[6].join(' | '),x[7]==='I'?'Con irregularidad':x[7]==='C'?'Conforme':'',x[8],x[9],x[10].map(function(s){return(s[0]+' '+s[1]).trim()}).join(', '),x[11].map(function(m){return m[1]+' '+m[0]+(m[2]?' ('+m[2]+')':'')}).join(', '),x[12]?'Sí':'No']}));
 var ws=XLSX.utils.aoa_to_sheet(A);ws['!cols']=[11,13,26,12,28,26,30,40,18,60,20,28,60,9].map(function(w){return{wch:w}});ws['!autofilter']={ref:ws['!ref']};var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Visitas');
 if(ACT.R.length){var w2=XLSX.utils.aoa_to_sheet([['Fecha','Orden','Técnico','Motivo']].concat(ACT.R));w2['!cols']=[{wch:11},{wch:13},{wch:30},{wch:36}];XLSX.utils.book_append_sheet(wb,w2,'Reprogramadas')}
 XLSX.writeFile(wb,'Predio '+(p.k[0]==='S'?'orden '+p.k.slice(1):p.k)+'.xlsx')}
function inicio(){ACT=null;$('buR').innerHTML='<p class="bun">Escribe el NIC y sale todo lo que se ha hecho en ese predio'+(IX&&IX.hist&&IX.hist.de?' desde '+dia(IX.hist.de).toLocaleDateString('es-CO',{month:'long',year:'numeric'}):'')+': visitas, técnicos, irregularidades, medidores, sellos y material.<br>También puedes buscar por número de orden, por serie o por dirección.</p>'}
$('buF').onsubmit=function(e){e.preventDefault();busca($('buQ').value)};
$('buQ').addEventListener('search',function(){if(!this.value){TURNO++;$('buB').disabled=false;inicio()}});
$('buR').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-xl'))excel();else if(b.hasAttribute('data-acta'))window.vofActa.abrir(b.getAttribute('data-acta'));
 else if(b.hasAttribute('data-k')){var t=++TURNO,k=b.getAttribute('data-k'),s=(b.getAttribute('data-s')||'').split(',').filter(Boolean),z=b.getAttribute('data-z')||'';espera('Buscando…');predio(k).then(function(p){if(t===TURNO)pinta(p,s,z)},function(){espera('No se pudo cargar. Intenta otra vez.')})}});
window.busMostrar=function(){if(!ACT&&!$('buR').innerHTML)inicio();if(innerWidth>760)$('buQ').focus();if(window.vofSrvGet)indice().then(function(){if(!ACT&&!$('buQ').value)inicio()}).catch(function(){})};
/* para abrir un predio desde otra pestaña */
window.busAbrir=function(q){X.ir('bus');$('buQ').value=q;busca(q)};
inicio();
})();
