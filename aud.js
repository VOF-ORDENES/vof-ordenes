/* VOF Órdenes – pestaña AUDITORÍA: tablero Analista × Supervisor × VOF (lo arma avance_auditoria.py y lo deja
   en VOF CAMP/RESULTADO/tablero_auditoria.json). Diseño 1 + 7 + Cumplimiento por día. */
(function(){
var X=window.VOFX;if(!X)return;var $=X.$,esc=X.esc;
var sec=document.createElement('section');sec.id='tAud';sec.hidden=true;var ref=$('tCri');ref.parentNode.insertBefore(sec,ref);
sec.innerHTML='<div id="auBus"></div><div id="auCu"></div>';var cu=sec.lastChild;
var st=document.createElement('style');st.textContent='#tAud .row{display:flex;gap:12px;flex-wrap:wrap}#tAud .card{border:1px solid var(--ln,#e3e6ec);border-radius:12px;padding:14px;background:var(--cd,#fff)}'+
'#tAud .k{flex:1;min-width:150px}#tAud .k b{display:block;font-size:30px;margin-top:2px}#tAud .k span{font-size:11px;opacity:.7;text-transform:uppercase;letter-spacing:.04em}'+
'#tAud .A{color:#2563eb}#tAud .S{color:#7c3aed}#tAud .V{color:#0f9d58}#tAud h2{font-size:15px;margin:0 0 8px;display:flex;align-items:center;gap:8px}#tAud .sub{opacity:.65;font-size:12.5px;font-weight:400}'+
'#tAud table{border-collapse:collapse;width:100%;font-size:12.5px}#tAud th{text-align:left;padding:8px;font-size:10.5px;text-transform:uppercase;opacity:.8;border-bottom:1px solid var(--ln,#e3e6ec)}#tAud td{padding:7px 8px;border-bottom:1px solid var(--ln,#eef0f4)}'+
'#tAud .num{text-align:right;font-variant-numeric:tabular-nums}#tAud .tot td{font-weight:700;border-top:2px solid var(--ln,#d9dde5)}'+
'#tAud .hoy{background:rgba(255,196,0,.16);font-weight:800;font-size:15px}#tAud th.hoy{background:rgba(255,196,0,.3);font-size:10.5px}'+
'#tAud .bar{height:8px;border-radius:5px;background:rgba(127,127,127,.18);overflow:hidden}#tAud .bar i{display:block;height:100%}'+
'#tAud .pill{display:inline-block;padding:2px 9px;border-radius:99px;font-size:11px;font-weight:700}#tAud .red{background:#fde8e8;color:#c0262d}#tAud .amb{background:#fff4dc;color:#a15c07}#tAud .grn{background:#e3f6ec;color:#147a4b}#tAud .gry{background:rgba(127,127,127,.15)}'+
'#tAud .aun{all:unset;cursor:pointer;font-weight:700;border-bottom:1px dashed currentColor}#tAud .aun:hover{color:#2563eb}'+
'#auDet{position:fixed;inset:0;z-index:3000;background:rgba(3,6,14,.45);display:flex;justify-content:flex-end}#auDet[hidden]{display:none}'+
'#auDet .w{width:min(860px,100%);height:100%;overflow:auto;background:var(--bg,#0f1c22);color:inherit;padding:18px 20px;box-shadow:-20px 0 40px rgba(0,0,0,.35);animation:auIn .25s ease}'+
'@keyframes auIn{from{transform:translateX(40px);opacity:0}to{transform:none;opacity:1}}@media (prefers-reduced-motion:reduce){#auDet .w{animation:none}}'+
'#auDet .hd{display:flex;align-items:center;gap:10px;margin-bottom:10px}#auDet .hd b{font-size:18px}#auDet .x{margin-left:auto;font:inherit;padding:6px 12px;border-radius:10px;border:1px solid var(--ln,#2a3a40);background:transparent;color:inherit;cursor:pointer}'+
'#auDet .ks{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 12px}#auDet .ks div{border:1px solid var(--ln,#2a3a40);border-radius:10px;padding:8px 12px;min-width:110px}#auDet .ks b{display:block;font-size:20px}#auDet .ks span{font-size:11px;opacity:.7}'+
'#auDet .fl{display:flex;gap:6px;align-items:center;margin-bottom:10px;flex-wrap:wrap}#auDet .fl button{font:inherit;font-size:12.5px;padding:5px 12px;border-radius:99px;border:1px solid var(--ln,#2a3a40);background:transparent;color:inherit;cursor:pointer}#auDet .fl button.on{background:#2563eb;color:#fff;border-color:#2563eb}'+
'#auDet .fl input{flex:1;min-width:180px;font:inherit;padding:6px 10px;border-radius:10px;border:1px solid var(--ln,#2a3a40);background:transparent;color:inherit}'+
'#auDet .lt{width:100%;border-collapse:collapse;font-size:12.5px}#auDet .lt th{position:sticky;top:-18px;background:var(--bg,#0f1c22);text-align:left;font-size:11px;padding:8px;border-bottom:1px solid var(--ln,#2a3a40)}#auDet .lt td{padding:7px 8px;border-bottom:1px solid var(--ln,#2a3a40);vertical-align:top;overflow-wrap:break-word}#auDet .lt td:nth-child(-n+2){white-space:nowrap}#auDet .pill{display:inline-block;padding:2px 9px;border-radius:99px;font-size:11px;font-weight:700;white-space:nowrap}#auDet .red{background:#fde8e8;color:#c0262d}#auDet .amb{background:#fff4dc;color:#a15c07}#auDet .grn{background:#e3f6ec;color:#147a4b}#auDet .gry{background:rgba(127,127,127,.15)}#auDet .sub{opacity:.65;font-size:12.5px}#auDet .x:disabled{opacity:.4;cursor:default}'+
'#auDet .it{border:1px solid var(--ln,#2a3a40);border-radius:12px;padding:10px 12px;margin-bottom:8px}#auDet .it .t{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:12.5px}#auDet .it .c{margin-top:6px;font-size:13px;line-height:1.45}#auDet .it .v{margin-top:4px;font-size:12px;opacity:.75}'+
'#auDet .ch{display:inline-block;font-size:10.5px;font-weight:700;padding:1px 7px;border-radius:6px;background:#fde8e8;color:#c0262d;margin:2px 3px 0 0}'+
'#tAud .hA{border-top:4px solid #2563eb}#tAud .hS{border-top:4px solid #7c3aed}#tAud .sec{margin-top:14px}#tAud .al{display:flex;gap:12px;align-items:center;padding:9px 4px;border-bottom:1px solid var(--ln,#eef0f4);font-size:12.5px}'+
'#tAud .auzc{display:inline-flex;align-items:center;gap:4px;margin-right:8px}#tAud .auzc button{font:inherit;font-size:12.5px;font-weight:600;padding:6px 14px;border-radius:99px;border:1px solid var(--ln,#d5d9e2);background:transparent;color:inherit;cursor:pointer}#tAud .auzc button.on{background:#1f3b46;color:#fff;border-color:#1f3b46}#tAud select.auz{font:inherit;font-size:11.5px;padding:2px 6px;border-radius:8px;border:1px solid var(--ln,#d5d9e2);background:transparent;color:inherit;max-width:190px}#tAud .leg{font-size:11px;opacity:.65;margin-top:6px}#tAud .scroll{max-height:420px;overflow:auto}';document.head.appendChild(st);
var D=null,cargando=false,ZONA='',ZM={};try{ZONA=localStorage.getItem('vof_aud_zona')||'';ZM=JSON.parse(localStorage.getItem('vof_aud_zonas')||'{}')||{}}catch(e){}
if(['','ATLANTICO','MAGDALENA','GUAJIRA'].indexOf(ZONA)<0)ZONA='';
/* 26/12 (Yair): la pestaña se filtra con las fechas de arriba y siempre abre en 7 días. Los datos traen el mes en curso */
var RA={d:'',h:''};
window.audRango=function(d,h){RA={d:d||'',h:h||d||''};if(sec.hidden)return;if(D)pintar();var e=document.getElementById('auDet');if(e&&!e.hidden){if(LS.k)lsPintar();else if(DN)pDet()}};
function is2(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function hoyI(){var m=/(\d\d)\/(\d\d)\/(\d{4})/.exec(D&&D.hoy||'');return m?m[3]+'-'+m[2]+'-'+m[1]:is2(new Date())}
function isoF(f){var m=/^(\d\d)\/(\d\d)/.exec(f||'');if(!m)return'';var t=hoyI(),y=+t.slice(0,4);return(m[2]>t.slice(5,7)?y-1:y)+'-'+m[2]+'-'+m[1]}
function todo(){return(!RA.d||RA.d<=hoyI().slice(0,8)+'01')&&(!RA.h||RA.h>=hoyI())}
function enR(f){if(todo())return true;var i=isoF(f);return!!i&&(!RA.d||i>=RA.d)&&(!RA.h||i<=RA.h)}
function dias(){var t=hoyI(),a=RA.d&&RA.d>t.slice(0,8)+'01'?RA.d:t.slice(0,8)+'01',b=RA.h&&RA.h<t?RA.h:t,o=[],x=new Date(a+'T12:00:00');while(is2(x)<=b&&o.length<31){o.push(is2(x));x.setDate(x.getDate()+1)}return o}
function dm(i){return i.slice(8)+'/'+i.slice(5,7)}
function per(){if(todo())return'del mes';var t=is2(new Date()),y=new Date();y.setDate(y.getDate()-1);if(RA.d===RA.h)return RA.d===t?'de hoy':RA.d===is2(y)?'de ayer':'del '+dm(RA.d);return'del '+(RA.d?dm(RA.d):'01')+' al '+dm(RA.h||t)}
function cal(L){var c=0,t=0;L.forEach(function(r){if(r[2]){t++;if(r[2]==='C')c++}});return t?Math.round(c/t*100):null}
/* los números de arriba con el rango puesto; null = falta bajar la lista */
function kpis(){var k=D.k;if(todo())return{v:k.vmes,a:k.a,s:k.s,e:k.efect,p:k.prio,n:k.nadie,ca:D.cob.a,cs:D.cob.s};
 var u=function(q){var m={},d=(D.det||{})[q]||{};Object.keys(d).forEach(function(n){d[n].forEach(function(r){if(enR(r[0]))m[r[1]]=1})});return Object.keys(m).length},o={v:null,a:u('a'),s:u('s'),e:null,p:null,n:null,ca:0,cs:0};if(!LI)return o;
 var F=function(x){return(LI[x]||[]).filter(function(r){return enR(r[0])})},v=F('vof'),e=F('efect'),pc=function(c){return v.length?Math.round(v.filter(function(r){return String(r[5]).indexOf(c)>=0}).length/v.length*100):0};
 o.v=v.length;o.p=F('prio').length;o.n=F('nadie').length;o.e=e.length?Math.round(e.reduce(function(a,r){return a+r[4]},0)/e.length):undefined;o.ca=pc('A');o.cs=pc('S');return o}
function alertas(){var A=(LI&&LI.alertas)||D.alertas||[];if(!LI)return A.filter(function(x){return enR(x.f)}).slice(0,40);
 A=A.filter(function(x){return enR(x.f)&&!/^Nadie/.test(x.est)}).concat((LI.nadie||[]).filter(function(r){return enR(r[0])}).map(function(r){return{o:r[1],que:r[3],det:r[5],f:r[0],est:'Nadie la ha auditado'+(r[4]!=null?' · '+r[4]+' d':''),nivel:r[4]>5?'red':r[4]>2?'amb':'grn'}}));
 var z={red:0,amb:1,grn:2};return A.sort(function(a,b){return z[a.nivel]-z[b.nivel]||(isoF(a.f)<isoF(b.f)?-1:isoF(a.f)>isoF(b.f)?1:0)}).slice(0,40)}
function liTraer(){if(LI||LIB||!D)return;LIB=true;LIE='';
 X.drLista(X.DR.res).then(function(l){var f=(l||[]).filter(function(t){return(t.title||'').toLowerCase()==='tablero_listas.json'})[0];if(!f){LIE='falta';return}
  return X.drBytes(f.id,[123]).then(function(u){LI=JSON.parse(new TextDecoder().decode(u))||null})}).catch(function(){LIE='red'}).then(function(){LIB=false;if(!sec.hidden)pintar();if(LS.k)lsPintar()})}
var ZBASE=['ATLANTICO','MC - ATLANTICO','MAGDALENA','GUAJIRA'];
/* zonas puestas a mano en la página (se guardan en la nube: cfg/zonas) */
function zCargar(n){var d=X.db&&X.db();if(!d){if((n||0)<20)setTimeout(function(){zCargar((n||0)+1)},2000);return}
 d.doc('cfg/zonas').get().then(function(r){if(r.exists){ZM=(r.data()||{}).m||{};try{localStorage.setItem('vof_aud_zonas',JSON.stringify(ZM))}catch(e){}if(!sec.hidden&&D)pintar()}}).catch(function(){})}
function zGuardar(){try{localStorage.setItem('vof_aud_zonas',JSON.stringify(ZM))}catch(e){}var d=X.db&&X.db();
 if(d)d.doc('cfg/zonas').set({m:ZM,t:Date.now()}).catch(function(){X.toast&&X.toast('No se pudo guardar la zona en la nube; quedó en este navegador.',true)})}
function zDe(x){return ZM[x.n]||x.z||''}
function zG(z){z=String(z||'').toUpperCase();return/MAGDALENA|MGD/.test(z)?'MAGDALENA':/GUAJIRA|GJR/.test(z)?'GUAJIRA':/ATLANTICO|ATN/.test(z)?'ATLANTICO':z}
var ZONAS=['ATLANTICO','MAGDALENA','GUAJIRA'];
function zSel(x){var act=ZM[x.n]||'',ops={};ZBASE.concat(Object.keys(ZM).map(function(k){return ZM[k]})).forEach(function(z){if(z)ops[z]=1});
 return'<select class="auz" data-n="'+esc(x.n)+'" title="Cambia la zona de esta persona"><option value="">'+(x.z?'Auto: '+esc(x.z):'Sin zona')+'</option>'+Object.keys(ops).sort().map(function(z){return'<option'+(z===act?' selected':'')+'>'+esc(z)+'</option>'}).join('')+'<option value="__otra">+ Otra…</option></select>'}
function bar(p,c){return'<div class="bar"><i style="width:'+(p||0)+'%;background:'+c+'"></i></div>'}
function q(p){return p==null?'<span class="pill gry">—</span>':'<span class="pill '+(p>=90?'grn':p>=80?'amb':'red')+'">'+p+'%</span>'}
function fmt(n){return n==null?'—':Number(n).toLocaleString('es-CO')}
function piv(t,c,col,quien){var h='<div class="card '+(col==='#2563eb'?'hA':'hS')+'"><h2><span style="color:'+col+'">■</span>'+t+'</h2>';
 if(!c||!c.filas.length)return h+'<p class="sub">Sin auditorías este mes.</p></div>';
 var fs=c.filas.filter(function(x){return!ZONA||zG(zDe(x))===ZONA});if(!fs.length)return h+'<p class="sub">Nadie de esta zona auditó este mes.</p></div>';
 if(!D.det)return h+'<p class="sub">El detalle aparece después de la próxima corrida de la auditoría.</p></div>';
 var q_=col==='#2563eb'?'a':'s',G=dias(),HO=hoyI(),mes=todo(),uno=G.length<2,TL=[],TH=[],ch=!uno&&G.indexOf(HO)>=0;
 fs=fs.map(function(x){var L=(D.det[q_]||{})[x.n]||[],c={},P=[],H=[];L.forEach(function(r){var i=isoF(r[0]);c[i]=(c[i]||0)+1;if(enR(r[0]))P.push(r);if(i===HO)H.push(r)});TL=TL.concat(P);TH=TH.concat(H);
  return{n:x.n,z:x.z,m:x.m,pm:x.pm,d:G.map(function(i){return c[i]||0}),t:P.length,p:cal(P),ph:cal(H)}}).sort(function(a,b){return b.t-a.t||b.m-a.m||(a.n<b.n?-1:1)});
 var T={d:G.map(function(_,i){return fs.reduce(function(a,x){return a+x.d[i]},0)}),t:TL.length,p:cal(TL),ph:cal(TH),m:fs.reduce(function(a,x){return a+x.m},0)};
 T.pm=cal([].concat.apply([],fs.map(function(x){return(D.det[q_]||{})[x.n]||[]})));
 var fin=function(x){return(ch?'<td class="num">'+q(x.ph)+'</td>':'')+(mes||uno?'':'<td class="num"><b>'+x.t+'</b></td>')+(mes?'':'<td class="num">'+q(x.p)+'</td>')+'<td class="num"><b>'+x.m+'</b></td><td class="num">'+q(x.pm)+'</td>'},dd=function(x){return x.d.map(function(v,i){return G[i]===HO?'<td class="num hoy">'+v+'</td>':'<td class="num" style="opacity:'+(v?.85:.4)+'">'+v+'</td>'}).join('')}
 return h+'<div style="overflow:auto"><table><tr><th>'+quien+'</th><th>Zona</th>'+G.map(function(d){return'<th class="num'+(d===HO?' hoy">HOY ':'">')+dm(d)+'</th>'}).join('')+(ch?'<th class="num">Calidad hoy</th>':'')+(mes||uno?'':'<th class="num">Total '+G.length+' días</th>')+(mes?'':'<th class="num">Calidad '+(uno?'del día':G.length+' días')+'</th>')+'<th class="num">Total mes</th><th class="num">Calidad mes</th></tr>'+
 fs.map(function(x){return'<tr><td><button type="button" class="aun" data-q="'+(col==='#2563eb'?'a':'s')+'" data-n="'+esc(x.n)+'">'+esc(x.n)+'</button></td><td>'+zSel(x)+'</td>'+dd(x)+fin(x)+'</tr>'}).join('')+
 '<tr class="tot"><td>Total</td><td></td>'+dd(T).replace(/opacity:\.4/g,'opacity:.7')+fin(T)+'</tr></table></div></div>'}
function prioZ(){var p=LI&&LI.prio?LI.prio.filter(function(r){return enR(r[0])}).map(function(r){return{o:r[1],tec:r[2],ana:r[3],f:r[0],dias:r[4],vof:r[5]}}):(D.prio||[]).filter(function(x){return enR(x.f)});if(!ZONA)return p.slice(0,15);var za={};(D.ca&&D.ca.filas||[]).forEach(function(x){za[x.n]=zG(zDe(x))});return p.filter(function(x){return za[x.ana]===ZONA}).slice(0,15)}
/* ---------- BUSCADOR (28/12, Yair): por orden o por NIC, qué dijeron el analista, el supervisor y VOF. Lee auditorias_buscar.json.gz
   (avance_auditoria.py): todo lo que hay guardado, sin importar las fechas ni la zona de arriba. Se baja la primera vez que se usa ---------- */
var AB=null,ABE='',ABQ=0;
(function(){var c=$('auBus');c.innerHTML='<form class="abf" role="search"><input type="search" id="abQ" placeholder="Buscar auditorías por orden o NIC" aria-label="Buscar auditorías por orden o NIC" inputmode="numeric" autocomplete="off" enterkeyhint="search"><button class="b" type="submit">Buscar</button></form><div id="abR" aria-live="polite"></div>';
 var e=document.createElement('style');e.textContent='#auBus{margin:0 0 16px}.abf{display:flex;gap:10px;max-width:720px}html.glass .abf input{flex:1;min-width:0;height:48px;padding:0 16px;font-size:17px;border-radius:13px!important}html.glass .abf .b{height:48px;padding:0 24px;font-size:15.5px;font-weight:650;background:var(--ac)!important;color:var(--onac)!important;border-color:var(--ac)!important}'+
 '#abR:not(:empty){margin-top:14px}.abn{margin:0 0 12px;font-size:15.5px;line-height:1.5}.abn .mu{color:var(--mu)}.abc{border:1px solid var(--ln);border-radius:16px;background:var(--card);padding:16px 18px;margin:0 0 12px}.abh{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:flex-start;justify-content:space-between}#tAud .abh h3{margin:0;font-size:19px;font-weight:700;letter-spacing:0;text-transform:none;font-variant-numeric:tabular-nums}.abh p{margin:3px 0 0;color:var(--mu);font-size:14.5px}.abh .abb{display:flex;gap:8px;flex-wrap:wrap}#auBus .abb .b{height:38px;padding:0 14px;font-size:14px}'+
 '.abg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 22px;margin-top:14px;border-top:1px solid var(--ln);padding-top:12px}.abg>div+div{border-left:1px solid var(--ln);padding-left:22px}#tAud .abg h4{margin:0 0 6px;font-size:15px;font-weight:700;letter-spacing:0;text-transform:none}.abg p{margin:6px 0 0;font-size:14.5px;line-height:1.5;overflow-wrap:anywhere}.abg .otra{margin-top:12px;padding-top:12px;border-top:1px dashed var(--ln)}#tAud .abg .pill{font-size:13px;padding:3px 11px}#tAud .abd{font-size:13px;padding:4px 11px;align-self:center}.abg .mu{color:var(--mu)}'+
 '.abnc{list-style:none;display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 0;padding:0}.abnc li{background:#fde8e8;color:#c0262d;border-radius:8px;padding:3px 10px;font-size:14px;font-weight:650}'+
 '@media(max-width:760px){.abg{grid-template-columns:1fr;gap:14px}.abg>div+div{border-left:0;padding-left:0;border-top:1px solid var(--ln);padding-top:12px}}';document.head.appendChild(e);
 c.querySelector('form').onsubmit=function(x){x.preventDefault();abBusca()};$('abQ').oninput=function(){clearTimeout(ABQ);var v=this.value.replace(/\D/g,'');if(!v){$('abR').innerHTML='';return}if(v.length>=6)ABQ=setTimeout(abBusca,350)};
 $('abR').onclick=function(x){var b=x.target.closest('button');if(!b)return;if(b.dataset.acta)window.vofActa.abrir(b.dataset.acta);else if(b.dataset.nic&&window.busAbrir)window.busAbrir(b.dataset.nic);else if(b.dataset.cer){$('abQ').value='';$('abR').innerHTML=''}}})();
async function abTraer(){var l=await X.drLista(X.DR.res),f=(l||[]).filter(function(t){return(t.title||'').toLowerCase()==='auditorias_buscar.json.gz'})[0];if(!f)throw new Error('falta');if(AB&&AB._id===f.id&&AB._m===f.modifiedTime)return;
 var u=await X.drBytes(f.id,[31]),j=JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text());j._id=f.id;j._m=f.modifiedTime;j.n={};j.h={};Object.keys(j.o).forEach(function(o){var k=j.o[o][0];if(k)(j.n[k]=j.n[k]||[]).push(o)});AB=j}
/* lo de meses anteriores (auditoria_historico.py): solo se baja el pedacito de esa orden o ese NIC */
var AH={};
function abHi(p){return AH[p]||(AH[p]=(async function(){try{var u=new Uint8Array(await(await window.vofSrvGet('RESULTADO/buscador/aud/'+p+'.json.gz')).arrayBuffer());
 return JSON.parse(u[0]===31&&u[1]===139?await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text():new TextDecoder().decode(u))}catch(e){if(/404/.test(e&&e.message||''))return{};delete AH[p];throw e}})())}
async function abHist(q){if(!window.vofSrvGet||q.length>15)return[];var L=[q].concat((await abHi('n/'+(+q%100)))[q]||[]),o=[];
 await Promise.all(L.map(async function(k){var x=(await abHi('o/'+(+k%200)))[k];if(!x)return;if(k!==q)o.push(k);if(AB.h[k])return;AB.h[k]=1;
  ['a','s'].forEach(function(c){if(x[c].length)AB[c][k]=(AB[c][k]||[]).concat(x[c]).sort(function(m,n){return m[0]<n[0]?1:-1})});
  if(!AB.o[k])AB.o[k]=x.o;else if(!AB.o[k][0])AB.o[k][0]=x.o[0];var c=AB.o[k][0],l=c&&(AB.n[c]=AB.n[c]||[]);if(l&&l.indexOf(k)<0)l.push(k)}));return o}
function abF(f){var m=/^(\d{4})-(\d\d)-(\d\d)/.exec(f||'');return m?new Date(+m[1],m[2]-1,+m[3]).toLocaleDateString('es-CO',{day:'numeric',month:'long',year:'numeric'}):'sin fecha'}
function abN(s){return String(s||'').toLowerCase().replace(/(^|[\s.(-])(\S)/g,function(_,a,b){return a+b.toUpperCase()})}
function abP(r){return r==='NC'?'<span class="pill red">No conforme</span>':r==='C'?'<span class="pill grn">Conforme</span>':'<span class="pill gry">Sin resultado</span>'}
/* 29/12 (Yair): decir siempre a qué le dio NC y qué comentario puso. El comentario del analista llega junto: "observación | NC: … | Acción correctiva: …" */
function abI(x){return/^MT/.test(x)?'MT y CT':esc(x.charAt(0)+x.slice(1).toLowerCase().replace(/siprem/,'SIPREM').replace(/c ?\/ ?nc ?\/ ?na/,'').trim())}
function abC(t){var P=String(t||'').split(' | ').filter(Boolean),no=P.every(function(x){return/^Acción correctiva:/.test(x)});
 return(no?'<p><b>Comentario:</b> <span class="mu">no escribió nada</span></p>':'')+P.map(function(x){var m=/^(NC|Acción correctiva): ?([\s\S]*)$/.exec(x);return'<p><b>'+(m?m[1]==='NC'?'Qué anotó del NC':'Acción correctiva':'Comentario')+':</b> '+esc(m?m[2]:x)+'</p>'}).join('')}
function abG(t,L){return'<div><h4>'+t+'</h4>'+(L&&L.length?L.map(function(r,i){var n=r[3].length,c=r[4];return'<div'+(i?' class="otra"':'')+'>'+abP(r[2])+'<p><b>'+esc(abN(r[1]))+'</b>, '+abF(r[0])+'</p>'+
  '<p><b>Le dio NC a:</b> '+(n?'</p><ul class="abnc">'+r[3].map(function(x){return'<li>'+abI(x)+'</li>'}).join('')+'</ul>':(r[2]==='NC'?'<span class="mu">no marcó cuál punto</span>':r[2]==='C'?'nada, todo conforme':'<span class="mu">nada</span>')+'</p>')+
  (c?'<p class="mu">'+(n?'Los otros ':'')+c+(c===1?' punto conforme':' puntos conformes')+'</p>':'')+abC(r[5])+'</div>'}).join(''):'<span class="pill amb">Sin auditar</span>')+'</div>'}
function abV(v){if(!v)return'<div><h4>VOF</h4><span class="pill amb">Sin revisar</span></div>';var r=v[1]||'Sin resultado',c=/^NO CUMPLE/i.test(r)?'red':/^CUMPLE/i.test(r)?'grn':/VALIDAR|PENDIENTE|REVISAR/i.test(r)?'amb':'gry';
 return'<div><h4>VOF</h4><span class="pill '+c+'">'+esc(r.charAt(0)+r.slice(1).toLowerCase())+'</span><p class="mu">Orden del '+abF(v[0])+'</p>'+(v[2]?'<p>'+esc(v[2])+'</p>':'')+'</div>'}
/* 29/12 (Yair): la lista de Novedades muestra quién auditó cada orden con estos mismos datos */
window.vofAud={traer:abTraer,de:function(o){return AB?{a:AB.a[o],s:AB.s[o]}:null},html:function(o,q){return AB?abG(q==='a'?'Analista':'Supervisor',AB[q][o]):''}};
/* ¿dijeron cosas distintas? */
function abDif(o){var r={},a=AB.a[o],s=AB.s[o],v=AB.v[o];if(a&&a[0][2])r[a[0][2]]=1;if(s&&s[0][2])r[s[0][2]]=1;if(v)r[/^NO CUMPLE/i.test(v[1])?'NC':/^CUMPLE/i.test(v[1])?'C':'']=1;return r.C&&r.NC}
function abCard(o){var i=AB.o[o]||['','',''];return'<article class="abc"><div class="abh"><div><h3>Orden '+esc(o)+'</h3><p>'+[i[0]?'NIC '+esc(i[0]):'',esc(i[2]),i[1]?'Técnico: '+esc(abN(i[1])):''].filter(Boolean).join('. ')+'</p></div><div class="abb">'+(abDif(o)?'<span class="pill amb abd">No coinciden</span>':'')+(AB.v[o]?'<button type="button" class="b" data-acta="'+esc(o)+'">Ver acta</button>':'')+(i[0]?'<button type="button" class="b" data-nic="'+esc(i[0])+'">Ver predio</button>':'')+'</div></div><div class="abg">'+abG('Analista',AB.a[o])+abG('Supervisor',AB.s[o])+abV(AB.v[o])+'</div></article>'}
async function abBusca(){clearTimeout(ABQ);var q=$('abQ').value.replace(/\D/g,''),R=$('abR');if(q.length<4){R.innerHTML='<p class="abn mu">Escribe por lo menos 4 números.</p>';return}
 var mal='';if(!AB)R.innerHTML='<p class="abn">Buscando…</p>';
 try{await abTraer();await abHist(q)}catch(e){if(!AB){R.innerHTML='<p class="abn">'+(e&&e.message==='falta'?'El buscador aparece cuando termine la próxima corrida de los robots.':'No se pudo buscar. Revisa el internet e intenta otra vez.')+'</p>';return}mal='<p class="abn"><span class="pill amb" style="font-size:13px">No cargaron los meses anteriores. Toca Buscar otra vez.</span></p>'}
 if($('abQ').value.replace(/\D/g,'')!==q)return;
 var L=AB.o[q]?[q]:[],nic=!L.length&&AB.n[q]?q:'',par=false;if(nic)L=AB.n[q].slice();if(!L.length){par=true;L=Object.keys(AB.o).filter(function(o){return o.indexOf(q)>=0||(AB.o[o][0]||'').indexOf(q)>=0})}
 var fe=function(o){return(AB.v[o]||[])[0]||((AB.a[o]||[])[0]||[])[0]||((AB.s[o]||[])[0]||[])[0]||''};L.sort(function(a,b){return fe(a)<fe(b)?1:fe(a)>fe(b)?-1:+b-+a});
 if(!L.length){R.innerHTML=mal+'<p class="abn"><b>No encontré '+esc(q)+'.</b><br><span class="mu">Ninguna auditoría guardada tiene esa orden o ese NIC. Muchas de Magdalena y Guajira solo salen por orden, porque no traen NIC. Para auditorías de meses anteriores escribe el número completo.</span></p>';return}
 var na=L.filter(function(o){return AB.a[o]}).length,ns=L.filter(function(o){return AB.s[o]}).length,nv=L.filter(function(o){return AB.v[o]}).length,uno=L.length===1&&!nic;
 R.innerHTML=mal+'<div class="abn">'+(uno?'':(nic?'<b>NIC '+esc(nic)+':</b> ':'<b>'+fmt(L.length)+' órdenes con '+esc(q)+':</b> ')+(nic?L.length+(L.length===1?' orden. ':' órdenes. '):'')+'Analistas auditaron '+na+', supervisores '+ns+' y VOF revisó '+nv+'. ')+(par&&L.length>20?'<span class="mu">Se muestran 20; escribe más números.</span> ':'')+'<button type="button" class="b" data-cer="1" style="height:36px;padding:0 14px;font-size:14px">Cerrar</button></div>'+L.slice(0,nic?60:20).map(abCard).join('')}
/* TARJETAS DE ARRIBA: al tocar un número se abren sus órdenes. Analistas y supervisores salen del detalle que ya trae el
   tablero; las demás de RESULTADO/tablero_listas.json, que se baja solo la primera vez que se toca una. */
var LI=null,LIE='',LIB=false,LS={k:'',f:'',b:'',n:200,al:null};
var LDEF={vof:{t:'Órdenes VOF',c:['Fecha','Orden','Técnico','Proceso','Resultado VOF','Auditada por'],f:[['','Todas'],['0','Sin auditar'],['1','Auditadas'],['NC','No cumple']]},
 a:{t:'Auditadas por analistas',c:['Fecha','Orden','Técnico','Analista','Resultado','Comentario'],f:[['','Todas'],['NC','No conformes'],['C','Conformes'],['SR','Sin resultado']]},
 s:{t:'Auditadas por supervisores',c:['Fecha','Orden','Técnico','Supervisor','Resultado','Comentario'],f:[['','Todas'],['NC','No conformes'],['C','Conformes'],['SR','Sin resultado']]},
 efect:{t:'Efectividad del cruce (de menor a mayor)',c:['Fecha','Orden','Técnico','Revisada por','Coincide','Dónde no coinciden'],f:[['','Todas'],['b','Menos de 80 %'],['m','80 a 89 %'],['g','90 % o más']]},
 prio:{t:'Prioritarias sin auditar',c:['Fecha','Orden','Técnico','Analista asignado','Días','VOF dice'],f:[['','Todas'],['r','Más de 5 días'],['y','3 a 5 días'],['g','2 días o menos']]},
 nadie:{t:'VOF reporta y nadie verificó',c:['Fecha','Orden','Técnico','Qué reporta VOF','Días','Detalle'],f:[['','Todas'],['r','Más de 5 días'],['y','3 a 5 días'],['g','2 días o menos']]}};
LDEF.v=LDEF.vof;
function lsUnicas(q){var m={},d=(D.det||{})[q]||{};Object.keys(d).forEach(function(n){d[n].forEach(function(r){if(!enR(r[0]))return;var k=r[0].slice(3)+r[0].slice(0,2),x=m[r[1]];if(!x||k>x.k)m[r[1]]={k:k,r:[r[0],r[1],r[4]||'',n,r[2]||'',r[3]||'']}})});
 return Object.keys(m).map(function(o){return m[o]}).sort(function(a,b){return a.k<b.k?1:a.k>b.k?-1:0}).map(function(x){return x.r})}
function lsFilas(){var k=LS.k;if(k==='a'||k==='s')return D.det?lsUnicas(k):null;return LI?(LI[k==='v'?'vof':k]||[]).filter(function(r){return enR(r[0])}):null}
function lsPasa(r){var f=LS.f,k=LS.k;if(!f)return true;
 if(k==='vof'||k==='v')return f==='0'?!r[5]:f==='1'?!!r[5]:/NO CUMPLE/i.test(r[4]);
 if(k==='a'||k==='s')return f==='SR'?!r[4]:r[4]===f;
 if(k==='efect')return f==='b'?r[4]<80:f==='m'?r[4]>=80&&r[4]<90:r[4]>=90;
 var d=r[4];if(d==null)return false;return f==='r'?d>5:f==='y'?d>2&&d<=5:d<=2}
function lsCel(r,i){var v=r[i],k=LS.k;if(i===1)return'<b>'+esc(v||'—')+'</b>';
 if(i===5&&(k==='vof'||k==='v'))return v?esc(v.split('').map(function(c){return c==='A'?'Analista':'Supervisor'}).join(' + ')):'<span class="pill amb">Sin auditar</span>';
 if(i===4){if(k==='a'||k==='s')return v==='NC'?'<span class="pill red">NO CONFORME</span>':v==='C'?'<span class="pill grn">CONFORME</span>':'<span class="pill gry">Sin resultado</span>';
  if(k==='efect')return q(v);if(k==='prio'||k==='nadie')return'<span class="pill '+(v>5?'red':v>2?'amb':'grn')+'">'+(v==null?'—':v+' d')+'</span>'}
 return esc(v||'—')}
function lsTxt(r){return r.map(function(v,i){return LS.k==='efect'&&i===4?v+'%':(LS.k==='vof'||LS.k==='v')&&i===5?(v?v.split('').map(function(c){return c==='A'?'Analista':'Supervisor'}).join(' + '):'Sin auditar'):(LS.k==='a'||LS.k==='s')&&i===4?(v==='NC'?'NO CONFORME':v==='C'?'CONFORME':'Sin resultado'):v==null?'':v})}
function lsAbrir(k){LS={k:k,f:'',b:'',n:200};cajon().hidden=false;lsPintar();if(k==='a'||k==='s'||LI)return;liTraer()}
function lsPintar(){if(!LS.k)return;var el=cajon(),def=LDEF[LS.k],A=lsFilas(),b=LS.b.toLowerCase();
 var B=(A||[]).filter(function(r){return!b||lsTxt(r).join(' ').toLowerCase().indexOf(b)>=0}),f0=LS.f,F=B.filter(lsPasa);LS.al=F;
 var cnt=def.f.map(function(x){LS.f=x[0];var n=B.filter(lsPasa).length;return n});LS.f=f0;
 var msg=A?'':LIE==='falta'?'La lista de estas órdenes aparece después de la próxima corrida del robot.':LIE==='red'?'No se pudo bajar la lista. Ciérrala y tócala otra vez.':'Cargando las órdenes…';
 el.innerHTML='<div class="w" role="dialog" aria-label="'+esc(def.t)+'"><div class="hd"><b>'+esc(def.t)+'</b><span class="sub">'+esc(per())+(A?', ':'')+(A?fmt(F.length)+(F.length!==A.length?' de '+fmt(A.length):'')+' órdenes':'')+'</span><button type="button" class="x xls" style="margin-left:auto"'+(F.length?'':' disabled')+'>⬇ Excel</button><button type="button" class="x cer" style="margin-left:0">Cerrar</button></div>'+
  (A?'<div class="fl">'+def.f.map(function(x,i){return'<button type="button" data-f="'+x[0]+'" class="'+(LS.f===x[0]?'on':'')+'">'+x[1]+' '+fmt(cnt[i])+'</button>'}).join('')+'<input type="search" placeholder="Buscar orden, técnico o palabra" value="'+esc(LS.b)+'"></div>'+
  (F.length?'<table class="lt"><thead><tr>'+def.c.map(function(c){return'<th>'+esc(c)+'</th>'}).join('')+'</tr></thead><tbody>'+F.slice(0,LS.n).map(function(r){return'<tr>'+def.c.map(function(_,i){return'<td>'+lsCel(r,i)+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table>'+(F.length>LS.n?'<p style="text-align:center;margin:12px"><button type="button" class="x mas" style="margin:0">Mostrar más ('+fmt(F.length-LS.n)+')</button></p>':''):'<p class="sub">Nada con este filtro.</p>'):'<p class="sub">'+msg+'</p>')+'</div>';
 el.querySelector('.cer').onclick=function(){el.hidden=true};
 el.querySelectorAll('.fl button').forEach(function(x){x.onclick=function(){LS.f=LS.f===x.dataset.f?'':x.dataset.f;LS.n=200;lsPintar()}});
 var m=el.querySelector('.mas');if(m)m.onclick=function(){var w=el.querySelector('.w').scrollTop;LS.n+=500;lsPintar();el.querySelector('.w').scrollTop=w};
 el.querySelector('.xls').onclick=function(){if(typeof XLSX==='undefined')return;var ws=XLSX.utils.aoa_to_sheet([def.c].concat(LS.al.map(lsTxt))),wb=XLSX.utils.book_new();ws['!cols']=[8,12,30,24,16,60].map(function(w){return{wch:w}});XLSX.utils.book_append_sheet(wb,ws,'Órdenes');XLSX.writeFile(wb,'auditoria_'+LS.k+'.xlsx')};
 var inp=el.querySelector('.fl input');if(inp)inp.oninput=function(){LS.b=inp.value;LS.n=200;var p=inp.selectionStart;lsPintar();var i2=el.querySelector('.fl input');i2.focus();try{i2.setSelectionRange(p,p)}catch(e){}}}
function cajon(){var el=document.getElementById('auDet');if(!el){el=document.createElement('div');el.id='auDet';el.hidden=true;document.body.appendChild(el);
  el.onclick=function(e){if(e.target===el)el.hidden=true};document.addEventListener('keydown',function(e){if(e.key==='Escape')el.hidden=true})}return el}
var DQ='',DN='',DF='',DB='';
function detalle(q,n){DQ=q;DN=n;DF='';DB='';LS.k='';cajon().hidden=false;pDet()}
function pDet(){var el=document.getElementById('auDet');if(!el)return;var L=((D.det||{})[DQ]||{})[DN]||[];L=L.filter(function(r){return enR(r[0])});
 var nc=L.filter(function(r){return r[2]==='NC'}).length,c=L.filter(function(r){return r[2]==='C'}).length,cc=L.filter(function(r){return r[3]}).length;
 var b=DB.toLowerCase(),F=L.filter(function(r){return(!DF||r[2]===DF||(DF==='SC'&&!r[3])||(DF==='CC'&&r[3]))&&(!b||(r.join(' ')).toLowerCase().indexOf(b)>=0)});
 var pil=function(r){return r==='NC'?'<span class="pill red">NO CONFORME</span>':r==='C'?'<span class="pill grn">CONFORME</span>':'<span class="pill gry">Sin resultado</span>'};
 el.innerHTML='<div class="w" role="dialog" aria-label="Detalle de '+esc(DN)+'"><div class="hd"><span class="pill '+(DQ==='a'?'':'')+'" style="background:'+(DQ==='a'?'#2563eb':'#7c3aed')+';color:#fff">'+(DQ==='a'?'Analista':'Supervisor')+'</span><b>'+esc(DN)+'</b><button type="button" class="x">Cerrar</button></div>'+
  (D.det?'':'<p class="sub">El detalle aparece después de la próxima corrida de la auditoría.</p>')+
  '<div class="ks">'+[['','Auditadas '+per(),L.length,''],['NC','No conformes',nc,'#e5484d'],['C','Conformes',c,'#0f9d58'],['CC','Con comentario',cc,'']].map(function(k){return window.vofTarjeta(k[0],k[1],k[2],k[3],DF===k[0])}).join('')+'</div>'+
  '<div class="fl">'+[['','Todas'],['NC','No conformes'],['C','Conformes'],['SC','Sin comentario']].map(function(x){return'<button type="button" data-f="'+x[0]+'" class="'+(DF===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('')+'<input type="search" placeholder="Buscar orden, técnico o palabra del comentario" value="'+esc(DB)+'"></div>'+
  (F.length?F.map(function(r){return'<div class="it"><div class="t"><b>'+esc(r[1]||'—')+'</b><span style="opacity:.7">'+esc(r[0])+'</span><span>'+esc(r[4]||'')+'</span><span style="flex:1"></span>'+pil(r[2])+'</div>'+
   ((r[6]||[]).length?'<div>'+r[6].map(function(x){return'<span class="ch">'+esc(x)+'</span>'}).join('')+'</div>':'')+
   '<div class="c">'+(r[3]?esc(r[3]):'<span style="opacity:.55">Sin comentario</span>')+'</div>'+(r[5]?'<div class="v">VOF: '+esc(r[5])+'</div>':'')+'</div>'}).join(''):'<p class="sub">Nada con este filtro.</p>')+'</div>';
 el.querySelector('.x').onclick=function(){el.hidden=true};
 el.querySelectorAll('.ks .vtj').forEach(function(x){x.onclick=function(){DF=DF===x.dataset.kf?'':x.dataset.kf;pDet()}});
 el.querySelectorAll('.fl button').forEach(function(x){x.onclick=function(){DF=x.dataset.f;pDet()}});
 var inp=el.querySelector('.fl input');inp.oninput=function(){DB=inp.value;var p=inp.selectionStart;pDet();var i2=document.querySelector('#auDet .fl input');i2.focus();try{i2.setSelectionRange(p,p)}catch(e){}}}
function pintar(){
 var cab='<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><b style="font-size:18px">Auditoría Analista × Supervisor × VOF</b><span class="sub" id="auInfo">'+(D?'Corte: '+esc(D.corte):cargando?'Buscando el tablero en VOF CAMP/RESULTADO…':'')+'</span><span style="flex:1"></span>'+(D?'<span class="auzc"><span class="sub">Zona</span>'+['',].concat(ZONAS).map(function(z){return'<button type="button" data-z="'+z+'" class="'+(z===ZONA?'on':'')+'">'+(z?z.charAt(0)+z.slice(1).toLowerCase():'Todas')+'</button>'}).join('')+'</span>':'')+'<button type="button" class="b s" id="auAct">⟳ Actualizar</button></div>';
 if(!D){cu.innerHTML=cab+'<div class="card"><p class="sub">'+(cargando?'Cargando…':'Todavía no hay tablero. Se crea cuando corre la auditoría (CORRIDA.bat en el PC o la corrida del servidor) y queda en VOF CAMP/RESULTADO/tablero_auditoria.json.')+'</p></div>';$('auAct').onclick=cargar;return}
 if(!LI&&!LIE)liTraer();var k=kpis(),o=cab,P_=per(),nn=function(v){return v===null?(LIE?'—':'…'):v===undefined?'—':fmt(v)};
 o+='<div class="row">'+[['Órdenes VOF '+P_,nn(k.v),'','vof'],['Auditadas por analistas',fmt(k.a),'A','a'],['Auditadas por supervisores',fmt(k.s),'S','s'],['Revisadas por VOF',nn(k.v),'V','v'],['Efectividad del cruce',nn(k.e)+(k.e==null?'':'%'),'','efect'],['Prioritarias sin auditar',nn(k.p),'x','prio'],['VOF reporta y nadie verificó',nn(k.n),'x','nadie']].map(function(x){return'<div class="card k vtj" role="button" tabindex="0" data-kf="'+x[3]+'" title="Ver las órdenes"><span>'+x[0]+'</span><b class="'+x[2]+'" style="'+(x[2]==='x'?'color:#e5484d':'')+'">'+x[1]+'</b></div>'}).join('')+'</div>';
 o+='<div class="sec"><h2 style="font-size:17px">Cumplimiento por día <span class="sub">'+esc(P_)+(dias().indexOf(hoyI())>=0?' (la columna amarilla es HOY)':'')+(RA.d&&RA.d<hoyI().slice(0,8)+'01'?'. Los datos empiezan el 01/'+hoyI().slice(5,7):'')+'</span>'+(ZONA?'<span class="pill amb">Zona: '+esc(ZONA)+'</span>':'')+'</h2><div style="display:flex;flex-direction:column;gap:12px">'+piv('Analistas',D.ca,'#2563eb','Analista')+piv('Supervisores',D.cs,'#7c3aed','Supervisor')+'</div><div class="leg">Clic en un número de arriba para ver sus órdenes. Clic en el nombre de una persona para ver qué auditó y qué comentó. La zona se cambia aquí mismo en cada persona (Auto = la delegación donde más audita) y queda guardada para todos. Cada número = órdenes que esa persona auditó ese día. % Calidad = auditadas que quedaron Conformes ÷ auditadas con resultado. Verde ≥ 90 % · Amarillo 80–89 % · Rojo &lt; 80 %.</div></div>';
 o+='<div class="row sec"><div class="card" style="flex:1;min-width:280px"><h2>Cobertura de las órdenes VOF <span class="sub">'+esc(P_)+'</span></h2>'+[['Analistas',k.ca,'#2563eb'],['Supervisores',k.cs,'#7c3aed'],['VOF',D.cob.v,'#0f9d58']].map(function(x){return'<div style="margin:10px 0 4px;font-size:12.5px;display:flex;justify-content:space-between"><span>'+x[0]+'</span><b>'+x[1]+'%</b></div>'+bar(x[1],x[2])}).join('')+((D.fallan||[]).length?'<div style="margin-top:14px;font-size:12px"><b>Dónde más fallan en el mes:</b><br>'+D.fallan.map(esc).join(' · ')+'</div>':'')+'</div>'+
 '<div class="card" style="flex:2;min-width:480px"><h2>Prioritarias sin auditar <span class="sub">(más viejas primero)</span></h2>'+(prioZ().length?'<div class="scroll"><table><tr><th>Orden</th><th>Técnico</th><th>Analista asignado</th><th>Fecha</th><th>Días</th><th>VOF dice</th></tr>'+prioZ().map(function(x){var d=x.dias;return'<tr><td><b>'+esc(x.o)+'</b></td><td>'+esc(x.tec)+'</td><td>'+esc(x.ana)+'</td><td>'+esc(x.f)+'</td><td><span class="pill '+(d>5?'red':d>2?'amb':'grn')+'">'+(d==null?'—':d+' d')+'</span></td><td>'+esc(x.vof||'—')+'</td></tr>'}).join('')+'</table></div>':'<p class="sub">No hay prioritarias pendientes.</p>')+'</div></div>';
 var AL_=alertas();o+='<div class="card sec"><h2>Bandeja de alertas: VOF reporta y nadie verifica <span class="sub">(lo más grave arriba)</span></h2>'+(AL_.length?'<div class="scroll" style="max-height:600px">'+AL_.map(function(x){return'<div class="al"><span class="pill '+x.nivel+'" style="min-width:150px;text-align:center;white-space:normal">'+esc(x.que||'No cumple')+'</span><b style="min-width:105px">'+esc(x.o)+'</b><span style="opacity:.65;min-width:46px">'+esc(x.f)+'</span><span style="flex:1">'+esc(x.det)+'</span><span style="font-size:11.5px;opacity:.8;max-width:300px">'+esc(x.est)+'</span></div>'}).join('')+'</div>':'<p class="sub">Sin alertas.</p>')+'</div>';
 cu.innerHTML=o;$('auAct').onclick=cargar;sec.querySelectorAll('.k.vtj').forEach(function(b){b.onclick=function(){lsAbrir(b.dataset.kf)}});sec.querySelectorAll('.aun').forEach(function(b){b.onclick=function(){detalle(b.dataset.q,b.dataset.n)}});sec.querySelectorAll('.auzc button').forEach(function(b){b.onclick=function(){ZONA=b.dataset.z;try{localStorage.setItem('vof_aud_zona',ZONA)}catch(e){}pintar()}});
 sec.querySelectorAll('select.auz').forEach(function(el){el.onchange=function(){var n=el.dataset.n,v=el.value;
  if(v==='__otra'){v=(prompt('Zona para '+n+':')||'').trim().toUpperCase();if(!v){pintar();return}}
  if(v)ZM[n]=v;else delete ZM[n];zGuardar();pintar()}})}
function cargar(){cargando=true;pintar();(function cc(n){if(!X.drLista||!X.DR||!X.mcp||!X.mcp()){if(n<30)setTimeout(function(){cc(n+1)},2000);else{cargando=false;pintar()}return}
 X.drLista(X.DR.res).then(function(l){var f=(l||[]).filter(function(t){return (t.title||'').toLowerCase()==='tablero_auditoria.json'})[0];if(!f){cargando=false;pintar();return}
  return X.drBytes(f.id,[123]).then(function(u){D=JSON.parse(new TextDecoder().decode(u))||null;LI=null;LIE='';cargando=false;pintar()})}).catch(function(){if(n<30)setTimeout(function(){cc(n+1)},5000);else{cargando=false;pintar()}})})(0)}
window.audMostrar=function(){if(!D&&!cargando)cargar();else pintar()};zCargar();
window._audPrueba=function(d){D=d;cargando=false;pintar()};   /* para pruebas */
})();
