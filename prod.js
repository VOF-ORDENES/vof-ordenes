/* VOF Órdenes – pestaña PRODUCCIÓN (22/12, Yair): corte por técnico: cuántas órdenes lleva, qué mano de obra hizo en cada una,
   si llevó irregularidad y cuál, y cuánto suma. Las órdenes salen del acumulado; los precios de VOF CAMP/RESULTADO/
   lista_de_precios.xlsx (código, descripción, valor): para cambiar un precio se cambia ese Excel. Los precios NO van en el código. */
(function(){
var X=window.VOFX;if(!X)return;var $=X.$,esc=X.esc,toast=X.toast;
var sec=document.createElement('section');sec.id='tPro';sec.hidden=true;var ref=$('tCri');ref.parentNode.insertBefore(sec,ref);
sec.innerHTML='<div class="nvh"><b>Producción por técnico</b><span class="mu" id="prInfo">Cargando…</span><span style="flex:1"></span>'+
 '<label>Analista <select id="prAna"><option value="">Todos</option></select></label>'+
 '<label>Proceso <select id="prP"><option value="">Todos</option><option>CAMPAÑA</option><option>PQR</option></select></label>'+
 '<label>Brigada <select id="prB"><option value="">Todas</option><option value="L">Liviana</option><option value="P">Pesada</option><option value="M">Minicanasta</option><option value="E">Escritorio</option><option value="-">Sin asignar</option></select></label>'+
 '<label>Supervisor <select id="prV"><option value="">Todos</option></select></label>'+
 '<label>Técnico <select id="prTe"><option value="">Todos</option></select></label>'+
 '<label>Mostrar <select id="prF"><option value="">Todas las órdenes</option><option value="irr">Con irregularidad</option><option value="sin">Con mano de obra sin precio</option></select></label>'+
 '<input type="search" id="prQ" placeholder="Buscar técnico, orden, NIC o mano de obra" style="min-width:250px">'+
 '<button class="b s" type="button" id="prCo">Copiar foto</button><button class="b s" type="button" id="prX">⬇ Exportar Excel</button></div>'+
 '<div class="nvk" id="prK"></div><div class="prg" id="prG" role="group" aria-label="Ver por"><span>Ver por</span><button type="button" data-g="sup">Supervisor</button><button type="button" data-g="pro">Proceso</button><button type="button" data-g="tec">Técnico</button></div><div class="card"><div id="prFi" hidden></div><div class="gw" style="max-height:72vh"><table class="nvt" id="prT"></table></div>'+
 '<div id="prS"></div></div>';
var st=document.createElement('style');st.textContent='#prT th{position:sticky;top:0;background:var(--bg,#14171a);z-index:2}#prT .n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}#prT tr.pt{cursor:pointer}#prT tr.pt:hover td{background:color-mix(in srgb,var(--ac) 10%,transparent)}#prT tr.pt td:first-child b::before{content:"▸";display:inline-block;width:16px;color:var(--mu)}#prT tr.pt.ab td:first-child b::before{content:"▾"}'+
 '#prT tr.tot td{font-weight:700;border-top:2px solid var(--ln)}#prT td.pdt{padding:0 0 12px 16px}#prT .pd{width:100%;border-collapse:collapse;font-size:12px}#prT .pd th{position:static}#prT .pd td{vertical-align:top;padding:6px 8px}.pmo{display:flex;justify-content:space-between;gap:16px;padding:1px 0}.pmo span:last-child{white-space:nowrap;font-variant-numeric:tabular-nums}#prT .psu td{background:color-mix(in srgb,var(--ac) 14%,var(--card));color:var(--tx);font-weight:700;border-top:2px solid var(--ac)}#prT .psu td span{font-weight:400;color:var(--mu);margin-left:6px;font-size:12px}#prT .psu.no td{background:color-mix(in srgb,var(--mu) 16%,var(--card));border-top-color:var(--mu)}#prT .pmt{font-weight:700;border-top:1px solid var(--ln);margin-top:3px;padding-top:3px}.pno{color:#b45309}.pir{color:#dc2626;font-weight:700}#prFi{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:0 0 10px;padding:9px 12px;border-radius:10px;border:1px solid #b45309;background:color-mix(in srgb,#f59e0b 14%,transparent);font-size:13px}#prFi[hidden]{display:none}#prS details{margin:12px 2px 0}#prS summary{cursor:pointer;font-weight:700}#prS table{margin-top:8px;border-collapse:collapse;font-size:12px}#prS td,#prS th{padding:4px 12px 4px 0;text-align:left}.prg{display:flex;align-items:center;gap:4px;width:max-content;max-width:100%;margin:0 0 10px;padding:3px;border-radius:11px;background:color-mix(in srgb,var(--ac) 9%,var(--card))}.prg span{font-size:12.5px;color:var(--mu);padding:0 6px 0 9px}.prg button{height:32px;padding:0 14px;border:0;border-radius:9px;background:none;color:var(--tx);font:600 13px inherit;font-family:inherit;cursor:pointer}.prg button.on{background:var(--ac);color:#fff}#prTe{max-width:190px}@media (max-width:760px){.prg{width:auto;margin:0 0 8px}.prg span{white-space:nowrap}.prg button{flex:1;height:38px;padding:0 4px}#prTe{max-width:none}}';document.head.appendChild(st);
function rv(r,k){var v=r[k];return v==null?'':String(v).trim()}
function n(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]+/g,' ').trim()}
function plata(v,c){return(c===true?'':'$ ')+Math.round(v).toLocaleString('es-CO')}
function nu(v){return v.toLocaleString('es-CO')}
/* mismas actividades con otro nombre en SIPREM */
var ALIAS={'INSTALACION CLTE NO PREPARADA':'INSTALACION CLIENTE NO PREPARADA','SUSPENSION DEL SERVICIO AEREA BT':'SUSPENSION DEL SERVICIO RED BT','SUSP AEREA BT CON RETIRO ACOMETIDA':'SUSPENSION DEL SERVICIO RED BT CON RETIRO DE ACOMETIDA',
 /* 22/12 (Yair): valen lo mismo que estas */
 'ADECUACION ACOMETIDA VARIACION VOLTAJE':'ADECUACION ACOMETIDA','INST MEDIDOR MASIVO':'INST MEDIDOR','INST CAJA Y MEDIDOR MASIVO':'INST CAJA Y MEDIDOR'};
/* 22/12 (Yair): REVISADO REQUIERE NORMALIZACION vale lo mismo que REVISION SERVICIO MD CONFORME. Solo cuando la combinación
   (REVISADO + INST…) no está en la lista: si está, manda ese precio. */
var VALE={'REVISADO REQUIERE NORMALIZACION CON MEDIDOR':'REVISION SERVICIO MD CONFORME','REVISADO REQUIERE NORMALIZACION SIN MEDIDOR':'REVISION SERVICIO MD CONFORME',
 /* AV249 es INST. CAJA; caja y medidor es AV215 (como en AV215 + AV166 de la lista) */
 'INST CAJA Y MEDIDOR':'INSTALACION CAMBIO DE CAJA Y MEDIDOR MD'};
function precioDe(k){return PS?(PS[k]||PS[VALE[k]]||0):0}
/* renglones que son parte del trámite, no un trabajo que se pague: no se avisan como "sin precio" */
function tramite(k){return /^X /.test(k)||/VISBLE|VISIBLE/.test(k)||/^(RETIRO DE MATERIAL MD|RETIRO MATERIAL SCR|USUARIO AGRESIVO|CLIENTE HA CANCELADO|OTRAS CAUSAS|PLAN ANOMALIAS DE LECTURA|EN RECLAMO|TOMA DE DATOS TIPO|TRANSFORMADOR NO IDENTIFICADO|FACTIBILIDAD|CONEXION RECHAZADA|SUMINISTRO NORMALIZADO|SUMINISTRO REQUIERE NORMALIZACION|TRABAJO CONCENTRADO|ACCESO IMPEDIDO|IMPOSIBILIDAD ACCESO|MEDIDOR NO ENCONTRADO|DIFICIL ACCESO|POSIBLE IRREGULARIDAD|CASA CERRADA|PEGADO DE MEDIDOR|CENSO CONSUMO)/.test(k)}
var MM={},PS=null,PC=[],PMSG='',cargP=false,PMOD='',PREV=0,VIVO=null,VT=0,CALC={},DAT=[],ABI={},LIM={};
function leerPrecios(u){var wb=XLSX.read(u,{type:'array'}),A=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:''}),h=(A[0]||[]).map(n),
  id=h.findIndex(function(x){return /^DESCRIP/.test(x)}),iv=h.findIndex(function(x){return /^(VALOR|PRECIO)/.test(x)});if(id<0)id=1;if(iv<0)iv=2;
 var S={},C={};A.slice(1).forEach(function(r){var d=String(r[id]||''),v=r[iv];if(typeof v!=='number')v=parseFloat(String(v).replace(/[^\d,.-]/g,'').replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.'));if(!d.trim()||!(v>0))return;
  var p=d.split(/\s+\+\s+/).map(n).filter(Boolean),k=p.slice().sort().join('+');v=Math.round(v);
  if(p.length===1){if(S[p[0]]==null)S[p[0]]=v}else if(!C[k])C[k]={p:p,v:v}});
 /* AV215+AV312 trae un solo nombre en la lista: se arma como combinación */
 var cj=S['INST DE CAJA MEDIDOR MD Y ADECUACION DE ACOMETIDA'];if(cj){var pj=['INST CAJA Y MEDIDOR','ADECUACION ACOMETIDA'],kj=pj.slice().sort().join('+');if(!C[kj])C[kj]={p:pj,v:cj}}
 if(!Object.keys(S).length)throw new Error('la lista no trae valores');
 /* MY y MN (adecuación mayor y menor de minicanasta): el valor va en la celda de al lado */
 MM={};A.forEach(function(f){f.forEach(function(x,i){var t=n(x);if((t==='MY'||t==='MN')&&typeof f[i+1]==='number'&&f[i+1]>0)MM[t]=Math.round(f[i+1])})});
 PS=S;PC=Object.keys(C).map(function(k){return C[k]}).sort(function(a,b){return b.v-a.v});CALC={}}
/* se vuelve a mirar cada 5 minutos: si cambiaron la lista en Drive, los totales se corrigen solos */
async function precios(){if(cargP||(PS&&Date.now()-PREV<300000))return;if(!X.mcp()||typeof XLSX==='undefined'){setTimeout(precios,1500);return}cargP=true;var igual=false;
 try{var es=function(f){return /^lista_de_precios\.xlsx$/i.test(f.title||'')},f=null;
  /* primero Drive (así un precio cambiado sale de una); si no responde, la copia del servidor */
  if(window.vofPuente)try{f=((await window.vofPuente('listar',{carpeta:X.DR.res})).files||[]).filter(es)[0]}catch(e){}
  if(!f)f=(await X.drLista(X.DR.res)).filter(es)[0];
  if(!f)PMSG='No encontré lista_de_precios.xlsx en VOF CAMP/RESULTADO: se muestran las órdenes, sin valores.';else{var fm=f.id+String(f.modifiedTime);if(!PS||fm!==PMOD){var ya=!!PS;leerPrecios(await X.drBytes(f.id,[80,75]));PMOD=fm;if(ya)toast('Lista de precios actualizada')}else igual=true;PMSG=''}PREV=Date.now()}
 catch(e){if(PS)PREV=Date.now()-240000;else PMSG='No se pudo leer la lista de precios ('+((e&&e.message)||'sin conexión')+'). Se intenta otra vez en 20 segundos.';if(!PS)setTimeout(precios,20000);else igual=true}
 cargP=false;if(!sec.hidden&&!igual)pintar()}
/* 23/12 (Yair): las órdenes, los técnicos y las manos de obra salen del ACUMULADO DE MANO DE OBRA (el Excel de SIPREM con todo el
   histórico, VOF CAMP/MANO DE OBRA). El robot lo renueva cada ~7 minutos; aquí se mira cada minuto si cambió. Del acumulado
   de resultados solo se toma cuál fue la irregularidad. Si el servidor no responde, se usa el acumulado de resultados. */
var leyV=false;
/* 25/12 (Yair): órdenes REPROGRAMADAS por técnico, al lado de las realizadas (reporte "Ordenes Reprogramadas" de SIPREM; reprogramadas.py) */
var REP=null;
function repLeer(j){var N={};VIVO.l.forEach(function(r){N[n(r['Técnico'])]=r['Técnico']});REP=j.filas.map(function(x){return{o:x[0],k:x[1].replace(/-/g,''),h:x[2],nic:x[3],t:N[n(x[4])]||x[4],p:x[5],to:x[6],m:j.motivos[x[7]]||'',vi:x[8]}})}
/* una orden cuenta una vez por técnico, aunque la haya reprogramado varias veces en el rango */
function repro(){var o={};if(!REP)return o;var te=$('prTe').value,R=rango(),p=$('prP').value,bg=$('prB').value,sv=$('prV').value,mA=window.vofAnaMatch?window.vofAnaMatch($('prAna').value):null,q=n($('prQ').value),V={};
 REP.forEach(function(x){if((R.d&&x.k<R.d)||(R.h&&x.k>R.h))return;if(p&&(p==='PQR')!==/PQR/i.test(x.p))return;var t=x.t;if(mA&&!mA(t))return;if(bg&&((window.vofBrig&&window.vofBrig(t))||'-')!==bg)return;if(sv&&(sup(t)||'-')!==sv)return;
  if(q&&n(t+' '+sup(t)+' '+x.o+' '+x.nic+' '+x.m).indexOf(q)<0)return;TS[t]=1;if(te&&t!==te)return;var d=idg(t,x.p),g=o[d]||(o[d]=[]),c=d+'|'+x.o;if(V[c]!=null)g[V[c]]=x;else{V[c]=g.length;g.push(x)}});return o}
function rp(l){return REP?nu(l.length):'—'}
async function vivo(){var s=window.vofServidor&&window.vofServidor();if(leyV||!s||s.estado!=='ok')return;leyV=true;
 var lee=async function(n){return JSON.parse(new TextDecoder().decode(await X.drBytes('srv:RESULTADO/vivo/'+n,[123])))};
 try{var t=(await lee('t.json')).t;if(t&&t!==VT){var j=await lee('mano_de_obra.json'),D=j.desc,m={},d='9';
   var L=j.filas.map(function(x){var f=x[1].split('-');if(x[1]<d)d=x[1];m[x[0]]=1;return{Orden:x[0],_fk:f.join(''),Fecha:f[2]+'/'+f[1]+'/'+f[0],Hora:x[2],NIC:x[3],'Técnico':x[4],Proceso:x[5],'Tipo Orden':x[6],
     'Irregularidad AV341/AV342':x[7]?'SI':'NO','Mano de obra':x[8].map(function(y){return D[y[0]]}).join(' | '),_mo:x[8].map(function(y){return{d:D[y[0]],v:y[1]}})}});
   VT=j.t;VIVO={t:j.t,m:m,l:L,d:d.replace(/-/g,'')};try{repLeer(await lee('reprogramadas.json'))}catch(e){}if(!sec.hidden)pintar()}}catch(e){}leyV=false}
function mod(){return window.rMod?window.rMod():0}
function base(){var A=window.rFilas?window.rFilas():[];if(!VIVO)return A;var I={};
 A.forEach(function(r){I[rv(r,'Orden')]=r});
 VIVO.l.forEach(function(r){var a=I[r.Orden];if(a&&r._a!==a){r._a=a;r.IRREGULARIDAD=a.IRREGULARIDAD;r['TIPO DE IRRE']=a['TIPO DE IRRE']}});
 return VIVO.l.concat(A.filter(function(r){return(r._fk||fk(rv(r,'Fecha')))<VIVO.d&&!VIVO.m[rv(r,'Orden')]}))}
/* primero las combinaciones de la lista (REVISADO… + INST…), que tienen un solo precio; después lo que quede, uno por uno */
function calc(m){if(CALC[m])return CALC[m];var it=[],nom={};m.split('|').forEach(function(x){x=x.trim();var k=n(x);if(!k)return;if(!(PS&&PS[k]))k=ALIAS[k]||k;if(it.indexOf(k)<0){it.push(k);nom[k]=x}});
 var L=[],q=it.slice(),fal=[];PC.forEach(function(c){if(c.p.every(function(x){return q.indexOf(x)>=0})){L.push({d:c.p.map(function(x){return nom[x]}).join(' + '),v:c.v});q=q.filter(function(x){return c.p.indexOf(x)<0})}});
 q.forEach(function(k){if(precioDe(k))L.push({d:nom[k],v:precioDe(k)});else if(!tramite(k)){L.push({d:nom[k],v:null});if(PS)fal.push(nom[k])}});
 return CALC[m]={l:L,t:L.reduce(function(a,x){return a+(x.v||0)},0),f:fal}}
/* MINICANASTA (23/12, Yair): cada orden vale UNA adecuación, mayor (MY) o menor (MN). Es menor cuando lo único que hizo fue
   adecuación de acometida (sola o por variación de voltaje), daño inexistente o inspección MD conforme; lo demás es mayor.
   REVISADO REQUIERE NORMALIZACION no decide: solo acompaña al trabajo. */
var MENOR={'ADECUACION ACOMETIDA':1,'ADECUACION ACOMETIDA VARIACION VOLTAJE':1,'DANO INEXISTENTE':1,'INSPECCION SERVICIO MD CONFORME':1};
function calcMini(m){var c='M|'+m;if(CALC[c])return CALC[c];var v={},it=m.split('|').map(function(x){return x.trim()}).filter(function(x){var k=n(x);return k&&!tramite(k)&&!v[k]&&(v[k]=1)}),
 w=it.filter(function(x){return!/^REVISADO REQUIERE/.test(n(x))});if(!w.length)w=it;if(!w.length)return CALC[c]={l:[],t:0,f:[],a:''};
 var a=w.every(function(x){return MENOR[n(x)]})?'MN':'MY',p=MM[a]||null,d=(a==='MY'?'Adecuación MAYOR: ':'Adecuación menor: ')+w.join(' + ');
 return CALC[c]={l:[{d:d,v:p}],t:p||0,f:PS&&!p?['Adecuación '+(a==='MY'?'mayor (MY)':'menor (MN)')]:[],a:a}}
function irre(r){if(!/^S[IÍ]/i.test(rv(r,'Irregularidad AV341/AV342')))return'';var u=function(k){var s={};return rv(r,k).split(/\s*\|\s*/).filter(function(x){return x&&!s[x]&&(s[x]=1)}).join(' · ')};
 var g=u('IRREGULARIDAD'),t=u('TIPO DE IRRE');if(/^(NO SE VALIDA|SIN ACTA|SIN ANOMAL.A|LIBERADA)?$/i.test(g))g='';return t&&g?t+' ('+g+')':t||g||'No se ha leído cuál en el acta'}
function rango(){var g=window.VOF_RANGO||{};return{d:(g.d||'').replace(/-/g,''),h:(g.h||g.d||'').replace(/-/g,'')}}
function fk(f){var m=/(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(f);return m?m[3]+('0'+m[2]).slice(-2)+('0'+m[1]).slice(-2):''}
function ft(k){return k?k.slice(6)+'/'+k.slice(4,6)+'/'+k.slice(0,4):''}
function filas(){TS={};var te=$('prTe').value,A=base(),R=rango(),p=$('prP').value,bg=$('prB').value,sv=$('prV').value,mA=window.vofAnaMatch?window.vofAnaMatch($('prAna').value):null,q=n($('prQ').value),vis={},o=[];
 A.forEach(function(r){var id=rv(r,'Orden');if(!id||vis[id])return;vis[id]=1;if(/^LIBERADA/i.test(rv(r,'Resultado')))return;var k=r._fk||fk(rv(r,'Fecha'));if(R.d&&k<R.d)return;if(R.h&&k>R.h)return;
  if(p&&(p==='PQR')!==/PQR/i.test(rv(r,'Proceso')))return;var t=rv(r,'Técnico')||'(sin técnico)';if(mA&&!mA(t))return;if(bg&&((window.vofBrig&&window.vofBrig(t))||'-')!==bg)return;if(sv&&(sup(t)||'-')!==sv)return;
  if(q&&n(t+' '+sup(t)+' '+id+' '+rv(r,'NIC')+' '+rv(r,'Mano de obra')).indexOf(q)<0)return;TS[t]=1;if(te&&t!==te)return;
  o.push({o:id,k:k,h:rv(r,'Hora').slice(0,5),nic:rv(r,'NIC'),t:t,p:rv(r,'Proceso'),to:rv(r,'Tipo Orden'),c:(window.vofBrig&&window.vofBrig(t)==='M'?calcMini:calc)(rv(r,'Mano de obra')),i:irre(r),mo:r._mo||null})});return o}
/* 25/12 (Yair): Producción también sin supervisores: agrupada por proceso (cada técnico con lo que hizo en ese proceso) o solo la lista de técnicos */
var VP='sup',TS={};try{VP=localStorage.getItem('vof_pro_por')||'sup'}catch(e){}if(!/^(sup|pro|tec)$/.test(VP))VP='sup';
function proc(p){return/PQR/i.test(p)?'PQR':'CAMPAÑA'}
function idg(t,p){return VP==='pro'?proc(p)+'|'+t:t}
function gru(g){return VP==='sup'?sup(g.t):VP==='pro'?g.id.split('|')[0]:''}
function ntec(l){var s={};l.forEach(function(g){s[g.t]=1});return Object.keys(s).length}
function tecOpc(){var e=$('prTe'),v=e.value,L=Object.keys(TS);if(v&&!TS[v])L.push(v);L.sort(function(a,b){return a.localeCompare(b)});var h='<option value="">Todos</option>'+L.map(function(t){return'<option value="'+esc(t)+'">'+esc(t)+'</option>'}).join('');if(e._h!==h){e._h=h;e.innerHTML=h;e.value=v}}
function sup(t){return window.vofSup?window.vofSup(t):''}
function supOpc(){var e=$('prV'),v=e.value,L=window.vofSups?window.vofSups():[],h='<option value="">Todos</option>'+L.map(function(s){return'<option value="'+esc(s)+'">'+esc(s)+'</option>'}).join('')+'<option value="-">Sin supervisor</option>';if(e._h!==h){e._h=h;e.innerHTML=h;e.value=v;if(e.selectedIndex<0)e.value=''}}
/* celular: realizadas, reprogramadas, efectividad; computador: efectividad, realizadas, reprogramadas */
function tres(m,e,o,r){if(m)e=String(e).replace(/([\d.]+),(\d)\d*%/,function(x,a,b){return(+a+(+b>4?1:0))+'%'});var c=function(x,b){return'<td class="n">'+(b?'<b>'+x+'</b>':x)+'</td>'};return m?c(o)+c(r)+c(e):c(e,1)+c(o)+c(r)}
function detCel(g){var N=LIM[g.id]||60;return'<b>'+esc(g.t)+'</b><div class="mu">'+esc(sup(g.t)||'Sin supervisor')+'</div>'+g.l.slice(0,N).map(function(x){return'<div class="po"><div><b>'+esc(x.o)+'</b><span class="mu">'+esc(ft(x.k).slice(0,5)+', '+x.h+', '+x.to)+'</span></div>'+x.c.l.map(function(y){return'<div><span>'+esc(y.d.charAt(0)+y.d.slice(1).toLowerCase())+'</span><span>'+(y.v==null?'sin precio':plata(y.v,true))+'</span></div>'}).join('')+(x.i?'<div class="pir">'+esc(x.i)+'</div>':'')+'</div>'}).join('')+(g.l.length>N?'<button type="button" class="b s" data-mas="'+esc(g.id)+'">Mostrar más ('+(g.l.length-N)+')</button>':'')+
 (g.r.length?'<div class="po"><b>Reprogramadas</b></div>'+g.r.map(function(x){return'<div class="po"><div><b>'+esc(x.o)+'</b><span class="mu">'+esc(ft(x.k).slice(0,5)+', visita '+x.vi)+'</span></div><div>'+esc(x.m.charAt(0)+x.m.slice(1).toLowerCase())+'</div></div>'}).join(''):'')}
function pasa(x){var f=$('prF').value;return!f||(f==='irr'?!!x.i:x.c.f.length>0)}
function agrupar(L,P,solo){var T={},nuevo=function(d){return T[d]={id:d,t:VP==='pro'?d.slice(d.indexOf('|')+1):d,l:[],irr:0,v:0,s:0}};L.forEach(function(x){var d=idg(x.t,x.p),g=T[d]||nuevo(d);g.l.push(x);if(x.i)g.irr++;if(x.c.f.length)g.s++;g.v+=x.c.t;});
 if(!solo)Object.keys(P).forEach(function(d){if(!T[d])nuevo(d)});Object.keys(T).forEach(function(d){T[d].r=P[d]||[]});
 return Object.keys(T).map(function(k){T[k].l.sort(function(a,b){return(a.k+a.h).localeCompare(b.k+b.h)});return T[k]}).sort(function(a,b){return(VP==='sup'?(window.vofPorSup?window.vofPorSup(sup(a.t),sup(b.t)):0):gru(a).localeCompare(gru(b)))||b.v-a.v||b.l.length-a.l.length})}
function faltan(B){var F={};B.forEach(function(x){x.c.f.forEach(function(m){var con=x.c.l.filter(function(y){return y.v!=null}).map(function(y){return y.d}).join(' + '),k=m+(/^REVISADO/i.test(m)&&con?' + '+con:'');F[k]=(F[k]||0)+1})});return Object.keys(F).map(function(k){return[k,F[k]]}).sort(function(a,b){return b[1]-a[1]})}
function detalle(g){var N=LIM[g.id]||150;return'<table class="pd"><thead><tr><th>Fecha</th><th>Orden</th><th>NIC</th><th>Proceso</th><th style="width:34%">Manos de obra que hizo</th><th style="width:27%">Valor Air-e</th><th>Irregularidad</th></tr></thead><tbody>'+g.l.slice(0,N).map(function(x){
  return'<tr><td>'+esc(ft(x.k))+'<br><span class="mu">'+esc(x.h)+'</span></td><td><b>'+esc(x.o)+'</b></td><td>'+esc(x.nic)+'</td><td>'+esc(x.p)+'<br><span class="mu">'+esc(x.to)+'</span></td><td>'+(x.mo?x.mo.slice().sort(function(a,b){return(tramite(n(a.d))-tramite(n(b.d)))||a.d.localeCompare(b.d)}).map(function(y){return'<div'+(tramite(n(y.d))?' class="mu"':'')+'>'+esc(y.d)+'</div>'}).join(''):'<span class="mu">Cargando…</span>')+'</td><td>'+(x.c.l.map(function(y){return'<div class="pmo"><span>'+esc(y.d)+'</span>'+(y.v==null?'<span class="pno">'+(PS?'sin precio':'—')+'</span>':'<span>'+plata(y.v)+'</span>')+'</div>'}).join('')||'<span class="mu">Nada de la lista</span>')+(PS&&x.c.l.length?'<div class="pmo pmt"><span>Total</span><span>'+plata(x.c.t)+'</span></div>':'')+'</td><td>'+(x.i?'<span class="pir">SÍ</span> '+esc(x.i):'<span class="mu">No</span>')+'</td></tr>'}).join('')+'</tbody></table>'+
  (g.l.length>N?'<button type="button" class="b s" data-mas="'+esc(g.id)+'">Mostrar más ('+(g.l.length-N)+')</button>':'')}
function detRep(g){if(!g.r.length)return'';return'<p style="margin:10px 0 4px"><b>Reprogramadas ('+g.r.length+')</b></p><table class="pd"><thead><tr><th>Fecha</th><th>Orden</th><th>NIC</th><th>Proceso</th><th>Motivo</th><th>Visita</th></tr></thead><tbody>'+g.r.slice().sort(function(a,b){return(a.k+a.h).localeCompare(b.k+b.h)}).map(function(x){
  return'<tr><td>'+esc(ft(x.k))+' <span class="mu">'+esc(x.h)+'</span></td><td><b>'+esc(x.o)+'</b></td><td>'+esc(x.nic)+'</td><td>'+esc(x.p)+' <span class="mu">'+esc(x.to)+'</span></td><td>'+esc(x.m)+'</td><td>'+esc(x.vi)+'</td></tr>'}).join('')+'</tbody></table>'}
/* EFECTIVIDAD (23/12, Yair): órdenes con irregularidad ÷ órdenes que hizo. Siempre sobre todas las que hizo en el rango,
   aunque en "Ver" se escojan solo las que tienen irregularidad. */
var EF={};
function pct(i,t){return t?(Math.round(i/t*1000)/10).toLocaleString('es-CO')+'%':'—'}
function efe(d){var e=EF[d]||{i:0,n:0};return pct(e.i,e.n)}
function resumen(l){var z={t:ntec(l),o:0,v:0,i:0,n:0,r:0};l.forEach(function(g){var e=EF[g.id]||{i:0,n:0};z.o+=g.l.length;z.r+=g.r.length;z.v+=g.v;z.i+=e.i;z.n+=e.n});return z}
function pintar(){if(window.vofAnaOpciones)window.vofAnaOpciones($('prAna'));supOpc();var B=filas(),L=B.filter(pasa),R=rango(),f=$('prF').value;DAT=agrupar(L,repro(),!!f);var nr=DAT.reduce(function(a,g){return a+g.r.length},0);EF={};tecOpc();[].forEach.call($('prG').querySelectorAll('button'),function(b){var on=b.getAttribute('data-g')===VP;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});B.forEach(function(x){var d=idg(x.t,x.p),e=EF[d]||(EF[d]={i:0,n:0});e.n++;if(x.i)e.i++});
 var irr=B.filter(function(x){return x.i}).length,sin=B.filter(function(x){return x.c.f.length}).length,tot=L.reduce(function(a,x){return a+x.c.t},0),listo=VIVO||(window.rFilas&&window.rFilas().length),
  al=VIVO?VIVO.t:mod(),FI=[$('prP').value?'solo '+$('prP').value:'',$('prB').value?($('prB').value==='-'?'técnicos sin brigada asignada':'brigada '+$('prB').selectedOptions[0].text):'',$('prV').value?($('prV').value==='-'?'técnicos sin supervisor':'supervisor '+$('prV').value):'',$('prTe').value?'técnico '+$('prTe').value:'',$('prAna').value?'analista '+$('prAna').value:'',f?(f==='irr'?'solo con irregularidad':'solo con mano de obra sin precio'):'',$('prQ').value.trim()?'búsqueda "'+$('prQ').value.trim()+'"':''].filter(Boolean);
 $('prFi').hidden=!FI.length;$('prFi').innerHTML=FI.length?'<span><b>Este total no es de todo:</b> '+esc(FI.join(', '))+'.</span><button type="button" class="b s" id="prTodo">Ver todo</button>':'';
 $('prInfo').textContent=!listo?'Cargando el resultado…':(R.d?'Corte del '+ft(R.d)+' al '+ft(R.h):'Todas las fechas')+(al?' · Datos de las '+new Date(al).toLocaleTimeString('es-CO',{hour:'numeric',minute:'2-digit'})+(new Date(al).toDateString()!==new Date().toDateString()?' del '+new Date(al).toLocaleDateString('es-CO'):''):'')+(PMSG?' · '+PMSG:!PS?' · Cargando la lista de precios…':'');
 var m=innerWidth<=760,cs=m?5:VP==='sup'?6:5,cp=!m&&VP==='sup';$('prK').innerHTML='<div class="soc"><span>Técnicos</span><b>'+ntec(DAT)+'</b></div>'+window.vofTarjeta('',m?'Realizadas':'Órdenes realizadas',nu(B.length),'',!f)+'<div title="Órdenes que los técnicos reprogramaron en SIPREM en estas fechas"><span>'+(m?'Reprogr.':'Órdenes reprogramadas')+'</span><b>'+(REP?nu(nr):'—')+'</b></div>'+(sin&&!m?window.vofTarjeta('sin','Sin precio en la lista',nu(sin),'#b45309',f==='sin'):'')+'<div title="Órdenes con irregularidad ÷ órdenes hechas"><span>Efectividad</span><b>'+pct(irr,B.length)+'</b></div><div><span>Valor</span><b style="color:#15803d">'+(PS?plata(tot):'—')+'</b></div>';
 $('prT').innerHTML=!DAT.length?'<tbody><tr><td class="mu" style="padding:14px">'+(listo?'No hay órdenes con estos filtros.':'Cargando…')+'</td></tr></tbody>':'<thead><tr><th>Técnico</th>'+(m?'<th class="n">Realiz.</th><th class="n">Reprogr.</th><th class="n">Efect.</th>':(cp?'<th>Supervisor</th>':'')+'<th class="n" title="Órdenes con irregularidad ÷ órdenes que hizo">Efectividad</th><th class="n">Realizadas</th><th class="n">Reprogramadas</th>')+'<th class="n">Valor</th></tr></thead><tbody>'+
  DAT.map(function(g,i){var ab=ABI[g.id],s=gru(g),h='';if(VP!=='tec'&&(!i||gru(DAT[i-1])!==s)){var z=resumen(DAT.filter(function(y){return gru(y)===s}));h='<tr class="psu'+(s?'':' no')+'"><td'+(cp?' colspan="2"':'')+'>'+esc(VP==='pro'?s:m&&s?window.vofCorto(s):s||'Sin supervisor')+' <span>'+z.t+(z.t===1?' técnico':' técnicos')+'</span></td>'+tres(m,pct(z.i,z.n),nu(z.o),REP?nu(z.r):'—')+'<td class="n">'+(PS?plata(z.v,m):'—')+'</td></tr>'}return h+'<tr class="pt'+(ab?' ab':'')+'" data-i="'+i+'" tabindex="0" role="button" aria-expanded="'+!!ab+'"><td title="'+esc(g.t)+'"><b>'+esc(m&&!ab?window.vofCorto(g.t):g.t)+'</b>'+(window.vofBrigTag&&!m?window.vofBrigTag(g.t):'')+'</td>'+(cp?'<td>'+(s?esc(s):'<span class="mu">Sin supervisor</span>')+'</td>':'')+tres(m,efe(g.id),nu(g.l.length),rp(g.r))+'<td class="n"><b>'+(PS?plata(g.v,m):'—')+'</b></td></tr>'+(ab?'<tr><td colspan="'+cs+'" class="pdt">'+(m?detCel(g):(g.l.length?detalle(g):'')+detRep(g))+'</td></tr>':'')}).join('')+
  '<tr class="tot"><td'+(cp?' colspan="2"':'')+'>Total'+(FI.length&&!m?' ('+esc(FI.join(', '))+')':'')+'</td>'+tres(m,pct(irr,B.length),nu(L.length),REP?nu(nr):'—')+'<td class="n">'+(PS?plata(tot,m):'—')+'</td></tr></tbody>';
 var F=PS?faltan(L):[];$('prS').innerHTML=(F.length?'<details><summary>Manos de obra que no están en la lista de precios ('+F.length+')</summary><p class="mu" style="margin:6px 0 0;font-size:12px">Lo que falta suma $ 0. Agrégalo a lista_de_precios.xlsx (VOF CAMP/RESULTADO) y el total se corrige solo.</p><table><tr><th>Mano de obra</th><th>Órdenes</th></tr>'+F.map(function(x){return'<tr><td>'+esc(x[0])+'</td><td>'+x[1]+'</td></tr>'}).join('')+'</table></details>':'')+
  '<p class="mu" style="margin:10px 2px 0;font-size:12px">Clic en un técnico para ver sus órdenes. <b>Efectividad</b>: órdenes con irregularidad ÷ órdenes que hizo. <b>Reprogramadas</b>: las que salen en el reporte de SIPREM, cada orden una vez por técnico. <b>Valor</b>: Air-e, de tu lista_de_precios.xlsx; lo que va en gris no tiene precio en esa lista. <b>Minicanasta</b>: cada orden vale una adecuación mayor (MY) o menor (MN) de esa misma lista.</p>'}
$('prT').onclick=function(e){var m=e.target.closest('[data-mas]');if(m){var t=m.getAttribute('data-mas');LIM[t]=(LIM[t]||150)+300;pintar();return}var tr=e.target.closest('tr.pt');if(!tr)return;var g=DAT[+tr.getAttribute('data-i')];ABI[g.id]=!ABI[g.id];pintar()};
$('prT').onkeydown=function(e){if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('pt')){e.preventDefault();var i=e.target.getAttribute('data-i');e.target.click();var x=$('prT').querySelector('tr.pt[data-i="'+i+'"]');if(x)x.focus()}};
$('prK').onclick=function(e){var k=e.target.closest('[data-kf]');if(!k)return;var v=k.getAttribute('data-kf');$('prF').value=$('prF').value===v?'':v;pintar()};
$('prG').onclick=function(e){var b=e.target.closest('[data-g]');if(!b)return;VP=b.getAttribute('data-g');try{localStorage.setItem('vof_pro_por',VP)}catch(x){}ABI={};pintar()};
$('prAna').onchange=$('prTe').onchange=$('prB').onchange=$('prV').onchange=$('prP').onchange=$('prF').onchange=pintar;var tq;$('prQ').oninput=function(){clearTimeout(tq);tq=setTimeout(pintar,200)};
document.addEventListener('vofrango',function(){if(!sec.hidden)pintar()});
document.addEventListener('vofbrigadas',function(){if(!sec.hidden)pintar()});
document.addEventListener('vofdatos',function(){if(!sec.hidden)pintar()});
$('prFi').onclick=function(e){if(!e.target.closest('#prTodo'))return;$('prF').value='';$('prQ').value='';$('prB').value='';$('prV').value='';$('prTe').value='';['prP','prAna'].forEach(function(i){var x=$(i);if(x.value){x.value='';x.dispatchEvent(new Event('change',{bubbles:true}))}});pintar()};
setInterval(function(){if(sec.hidden||document.hidden)return;vivo();precios()},60000);
$('prX').onclick=function(){if(typeof XLSX==='undefined')return;if(!DAT.length){toast('No hay filas para exportar',true);return}
 var wb=XLSX.utils.book_new(),fmt=function(ws,c){var R=XLSX.utils.decode_range(ws['!ref']);for(var r=1;r<=R.e.r;r++){var x=ws[XLSX.utils.encode_cell({r:r,c:c})];if(x&&x.t==='n')x.z='"$" #,##0'}};
 var P=[['Técnico','Fecha','Hora','Orden','NIC','Proceso','Tipo OS','Mano de obra']],O=[['Técnico','Fecha','Hora','Orden','NIC','Proceso','Tipo OS','Llevó irregularidad','Cuál irregularidad','Detalle','Valor']];
 DAT.forEach(function(g){g.l.forEach(function(x){var b=[g.t,ft(x.k),x.h,x.o,x.nic,x.p,x.to];(x.mo||x.c.l.map(function(y){return{d:y.d,v:''}})).forEach(function(y){P.push(b.concat([y.d]))});
  O.push(b.concat([x.i?'SÍ':'NO',x.i,x.c.l.map(function(y){return y.d+(y.v==null?' (sin precio)':': '+plata(y.v))}).join(' | '),x.c.t]))})});
 var hoja=function(n,A,w,c){var a=XLSX.utils.aoa_to_sheet(A);a['!cols']=w.map(function(x){return{wch:x}});a['!autofilter']={ref:a['!ref']};c.forEach(function(k){fmt(a,k)});XLSX.utils.book_append_sheet(wb,a,n)};
 hoja('Por técnico',[['Técnico','Efectividad','Realizadas','Reprogramadas','Valor','Supervisor','Brigada'].concat(VP==='pro'?['Proceso']:[])].concat(DAT.map(function(g){var e=EF[g.id];return[g.t,e&&e.n?e.i/e.n:0,g.l.length,REP?g.r.length:'',g.v,sup(g.t),window.vofBrigNom?window.vofBrigNom(g.t):''].concat(VP==='pro'?[gru(g)]:[])})),[36,12,12,15,20,28,14,12],[4]);
 (function(w){var R=XLSX.utils.decode_range(w['!ref']);for(var q=1;q<=R.e.r;q++)w[XLSX.utils.encode_cell({r:q,c:1})].z='0.0%'})(wb.Sheets['Por técnico']);
 if(VP!=='tec'){var US=[],hs=VP==='pro'?'Por proceso':'Por supervisor';DAT.forEach(function(g){var x=gru(g);if(US.indexOf(x)<0)US.push(x)});
 hoja(hs,[[VP==='pro'?'Proceso':'Supervisor','Efectividad','Técnicos','Realizadas','Reprogramadas','Valor']].concat(US.map(function(x){var z=resumen(DAT.filter(function(g){return gru(g)===x}));return[x||'Sin supervisor',z.n?z.i/z.n:0,z.t,z.o,REP?z.r:'',z.v]})),[30,12,10,12,15,20],[5]);
 (function(w){var R=XLSX.utils.decode_range(w['!ref']);for(var q=1;q<=R.e.r;q++)w[XLSX.utils.encode_cell({r:q,c:1})].z='0.0%'})(wb.Sheets[hs])}
 hoja('Por orden',O,[32,11,7,12,10,11,8,12,50,70,18],[10]);
 var Q=[['Técnico','Fecha','Hora','Orden','NIC','Proceso','Tipo OS','Motivo','Visita']];DAT.forEach(function(g){g.r.forEach(function(x){Q.push([g.t,ft(x.k),x.h,x.o,x.nic,x.p,x.to,x.m,x.vi])})});if(Q.length>1)hoja('Reprogramadas',Q,[36,11,7,12,10,11,8,40,8],[]);
 hoja('Manos de obra',P,[32,11,7,12,10,11,8,60],[]);
 var F=faltan(DAT.reduce(function(o,g){return o.concat(g.l)},[]));if(F.length)XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Mano de obra sin precio en la lista','Órdenes']].concat(F)),'Sin precio');
 XLSX.writeFile(wb,'produccion_tecnicos.xlsx')};
window.proMostrar=function(){precios();vivo();setTimeout(vivo,5000);if(window.rFilas&&!window.rFilas().length&&window.rIniciar)window.rIniciar();pintar();var i=0,t=setInterval(function(){if(sec.hidden||++i>40){clearInterval(t);return}if(window.rFilas&&window.rFilas().length){clearInterval(t);pintar()}},1500)};
window._proDatos=function(){return DAT};window._proCargar=vivo;
/* técnicos con órdenes en los últimos 45 días, para Configuración > Brigadas */
window._proTecs=function(){var d=new Date(Date.now()-45*864e5),m=d.getFullYear()+('0'+(d.getMonth()+1)).slice(-2)+('0'+d.getDate()).slice(-2),o={};base().forEach(function(r){if((r._fk||fk(rv(r,'Fecha')))>=m)o[rv(r,'Técnico')]=1});return Object.keys(o)};
$('prCo').onclick=function(){if(!PS||!DAT.length){toast(DAT.length?'Todavía se está cargando la lista de precios.':'No hay técnicos para la foto con estos filtros.',true);return}
 var R=rango(),si=0,sn=0,al=VIVO?VIVO.t:mod(),fx=$('prFi').hidden?'':$('prFi').querySelector('span').textContent.replace(/^[^:]*:\s*/,'').replace(/\.$/,'');
 var F=DAT.map(function(g){var e=EF[g.id]||{i:0,n:0};si+=e.i;sn+=e.n;return{t:g.t,gr:gru(g),n:g.l.length,r:REP?g.r.length:null,v:g.v,e:pct(e.i,e.n),ei:e.i,en:e.n}});
 window.vofFotoProd({filas:F,modo:VP,tn:ntec(DAT),rep:!!REP,n:F.reduce(function(a,x){return a+x.n},0),v:F.reduce(function(a,x){return a+x.v},0),ef:pct(si,sn),pct:pct,filtro:fx?fx.charAt(0).toUpperCase()+fx.slice(1):'',
  fecha:(R.d?(R.d===R.h?ft(R.d):ft(R.d)+' al '+ft(R.h)):'Todas las fechas')+(al?', corte '+new Date(al).toLocaleTimeString('es-CO',{hour:'numeric',minute:'2-digit'}):''),archivo:R.d?R.d+(R.d===R.h?'':'_'+R.h):'todo'})};
})();
