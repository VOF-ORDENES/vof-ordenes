/* VOF Órdenes – pestaña AUDITORÍA: tablero Analista × Supervisor × VOF (lo arma avance_auditoria.py y lo deja
   en VOF CAMP/RESULTADO/tablero_auditoria.json). Diseño 1 + 7 + Cumplimiento por día. */
(function(){
var X=window.VOFX;if(!X)return;var $=X.$,esc=X.esc;
var sec=document.createElement('section');sec.id='tAud';sec.hidden=true;var ref=$('tCri');ref.parentNode.insertBefore(sec,ref);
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
'#auDet .it{border:1px solid var(--ln,#2a3a40);border-radius:12px;padding:10px 12px;margin-bottom:8px}#auDet .it .t{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:12.5px}#auDet .it .c{margin-top:6px;font-size:13px;line-height:1.45}#auDet .it .v{margin-top:4px;font-size:12px;opacity:.75}'+
'#auDet .ch{display:inline-block;font-size:10.5px;font-weight:700;padding:1px 7px;border-radius:6px;background:#fde8e8;color:#c0262d;margin:2px 3px 0 0}'+
'#tAud .hA{border-top:4px solid #2563eb}#tAud .hS{border-top:4px solid #7c3aed}#tAud .sec{margin-top:14px}#tAud .al{display:flex;gap:12px;align-items:center;padding:9px 4px;border-bottom:1px solid var(--ln,#eef0f4);font-size:12.5px}'+
'#tAud .auzc{display:inline-flex;align-items:center;gap:4px;margin-right:8px}#tAud .auzc button{font:inherit;font-size:12.5px;font-weight:600;padding:6px 14px;border-radius:99px;border:1px solid var(--ln,#d5d9e2);background:transparent;color:inherit;cursor:pointer}#tAud .auzc button.on{background:#1f3b46;color:#fff;border-color:#1f3b46}#tAud select.auz{font:inherit;font-size:11.5px;padding:2px 6px;border-radius:8px;border:1px solid var(--ln,#d5d9e2);background:transparent;color:inherit;max-width:190px}#tAud .leg{font-size:11px;opacity:.65;margin-top:6px}#tAud .scroll{max-height:420px;overflow:auto}';document.head.appendChild(st);
var D=null,cargando=false,ZONA='',ZM={};try{ZONA=localStorage.getItem('vof_aud_zona')||'';ZM=JSON.parse(localStorage.getItem('vof_aud_zonas')||'{}')||{}}catch(e){}
if(['','ATLANTICO','MAGDALENA','GUAJIRA'].indexOf(ZONA)<0)ZONA='';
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
 var T={d:c.dias.map(function(_,i){return fs.reduce(function(a,x){return a+x.d[i]},0)}),h:fs.reduce(function(a,x){return a+x.h},0),m:fs.reduce(function(a,x){return a+x.m},0)};
 if(!ZONA){T.ph=c.tot.ph;T.pm=c.tot.pm}else{var w=function(k,n){var s=0,t=0;fs.forEach(function(x){if(x[k]!=null&&x[n]){s+=x[k]*x[n];t+=x[n]}});return t?Math.round(s/t):null};T.ph=w('ph','h');T.pm=w('pm','m')}
 return h+'<div style="overflow:auto"><table><tr><th>'+quien+'</th><th>Zona</th>'+c.dias.map(function(d){return'<th class="num">'+d+'</th>'}).join('')+'<th class="num hoy">HOY '+c.hoy+'</th><th class="num">Calidad hoy</th><th class="num">Total mes</th><th class="num">Calidad mes</th></tr>'+
 fs.map(function(x){return'<tr><td><button type="button" class="aun" data-q="'+(col==='#2563eb'?'a':'s')+'" data-n="'+esc(x.n)+'">'+esc(x.n)+'</button></td><td>'+zSel(x)+'</td>'+x.d.map(function(v){return'<td class="num" style="opacity:.75">'+v+'</td>'}).join('')+'<td class="num hoy">'+x.h+'</td><td class="num">'+q(x.ph)+'</td><td class="num"><b>'+x.m+'</b></td><td class="num">'+q(x.pm)+'</td></tr>'}).join('')+
 '<tr class="tot"><td>Total</td><td></td>'+T.d.map(function(v){return'<td class="num">'+v+'</td>'}).join('')+'<td class="num hoy">'+T.h+'</td><td class="num">'+q(T.ph)+'</td><td class="num">'+T.m+'</td><td class="num">'+q(T.pm)+'</td></tr></table></div></div>'}
function prioZ(){var p=D.prio||[];if(!ZONA)return p;var za={};(D.ca&&D.ca.filas||[]).forEach(function(x){za[x.n]=zG(zDe(x))});return p.filter(function(x){return za[x.ana]===ZONA})}
var DQ='',DN='',DF='',DB='';
function detalle(q,n){DQ=q;DN=n;DF='';DB='';var el=document.getElementById('auDet');if(!el){el=document.createElement('div');el.id='auDet';document.body.appendChild(el);
  el.onclick=function(e){if(e.target===el)el.hidden=true};document.addEventListener('keydown',function(e){if(e.key==='Escape')el.hidden=true})}
 el.hidden=false;pDet()}
function pDet(){var el=document.getElementById('auDet');if(!el)return;var L=((D.det||{})[DQ]||{})[DN]||[];
 var nc=L.filter(function(r){return r[2]==='NC'}).length,c=L.filter(function(r){return r[2]==='C'}).length,cc=L.filter(function(r){return r[3]}).length;
 var b=DB.toLowerCase(),F=L.filter(function(r){return(!DF||r[2]===DF||(DF==='SC'&&!r[3]))&&(!b||(r.join(' ')).toLowerCase().indexOf(b)>=0)});
 var pil=function(r){return r==='NC'?'<span class="pill red">NO CONFORME</span>':r==='C'?'<span class="pill grn">CONFORME</span>':'<span class="pill gry">Sin resultado</span>'};
 el.innerHTML='<div class="w" role="dialog" aria-label="Detalle de '+esc(DN)+'"><div class="hd"><span class="pill '+(DQ==='a'?'':'')+'" style="background:'+(DQ==='a'?'#2563eb':'#7c3aed')+';color:#fff">'+(DQ==='a'?'Analista':'Supervisor')+'</span><b>'+esc(DN)+'</b><button type="button" class="x">Cerrar</button></div>'+
  (D.det?'':'<p class="sub">El detalle aparece después de la próxima corrida de la auditoría.</p>')+
  '<div class="ks"><div><span>Auditadas este mes</span><b>'+L.length+'</b></div><div><span>No conformes</span><b style="color:#e5484d">'+nc+'</b></div><div><span>Conformes</span><b style="color:#0f9d58">'+c+'</b></div><div><span>Con comentario</span><b>'+cc+'</b></div></div>'+
  '<div class="fl">'+[['','Todas'],['NC','No conformes'],['C','Conformes'],['SC','Sin comentario']].map(function(x){return'<button type="button" data-f="'+x[0]+'" class="'+(DF===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('')+'<input type="search" placeholder="Buscar orden, técnico o palabra del comentario" value="'+esc(DB)+'"></div>'+
  (F.length?F.map(function(r){return'<div class="it"><div class="t"><b>'+esc(r[1]||'—')+'</b><span style="opacity:.7">'+esc(r[0])+'</span><span>'+esc(r[4]||'')+'</span><span style="flex:1"></span>'+pil(r[2])+'</div>'+
   ((r[6]||[]).length?'<div>'+r[6].map(function(x){return'<span class="ch">'+esc(x)+'</span>'}).join('')+'</div>':'')+
   '<div class="c">'+(r[3]?esc(r[3]):'<span style="opacity:.55">Sin comentario</span>')+'</div>'+(r[5]?'<div class="v">VOF: '+esc(r[5])+'</div>':'')+'</div>'}).join(''):'<p class="sub">Nada con este filtro.</p>')+'</div>';
 el.querySelector('.x').onclick=function(){el.hidden=true};
 el.querySelectorAll('.fl button').forEach(function(x){x.onclick=function(){DF=x.dataset.f;pDet()}});
 var inp=el.querySelector('.fl input');inp.oninput=function(){DB=inp.value;var p=inp.selectionStart;pDet();var i2=document.querySelector('#auDet .fl input');i2.focus();try{i2.setSelectionRange(p,p)}catch(e){}}}
function pintar(){
 var cab='<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><b style="font-size:18px">Auditoría Analista × Supervisor × VOF</b><span class="sub" id="auInfo">'+(D?'Corte: '+esc(D.corte):cargando?'Buscando el tablero en VOF CAMP/RESULTADO…':'')+'</span><span style="flex:1"></span>'+(D?'<span class="auzc"><span class="sub">Zona</span>'+['',].concat(ZONAS).map(function(z){return'<button type="button" data-z="'+z+'" class="'+(z===ZONA?'on':'')+'">'+(z?z.charAt(0)+z.slice(1).toLowerCase():'Todas')+'</button>'}).join('')+'</span>':'')+'<button type="button" class="b s" id="auAct">⟳ Actualizar</button></div>';
 if(!D){sec.innerHTML=cab+'<div class="card"><p class="sub">'+(cargando?'Cargando…':'Todavía no hay tablero. Se crea cuando corre la auditoría (CORRIDA.bat en el PC o la corrida del servidor) y queda en VOF CAMP/RESULTADO/tablero_auditoria.json.')+'</p></div>';$('auAct').onclick=cargar;return}
 var k=D.k,o=cab;
 o+='<div class="row">'+[['Órdenes VOF del mes',fmt(k.vmes),''],['Auditadas por analistas',fmt(k.a),'A'],['Auditadas por supervisores',fmt(k.s),'S'],['Revisadas por VOF',fmt(k.v),'V'],['Efectividad del cruce',k.efect==null?'—':k.efect+'%',''],['Prioritarias sin auditar',fmt(k.prio),'x'],['VOF reporta y nadie verificó',fmt(k.nadie),'x']].map(function(x){return'<div class="card k"><span>'+x[0]+'</span><b class="'+x[2]+'" style="'+(x[2]==='x'?'color:#e5484d':'')+'">'+x[1]+'</b></div>'}).join('')+'</div>';
 o+='<div class="sec"><h2 style="font-size:17px">Cumplimiento por día <span class="sub">(últimos 7 días · la columna amarilla es HOY)</span>'+(ZONA?'<span class="pill amb">Zona: '+esc(ZONA)+'</span>':'')+'</h2><div style="display:flex;flex-direction:column;gap:12px">'+piv('Analistas',D.ca,'#2563eb','Analista')+piv('Supervisores',D.cs,'#7c3aed','Supervisor')+'</div><div class="leg">Clic en el nombre de una persona para ver qué auditó y qué comentó. La zona se cambia aquí mismo en cada persona (Auto = la delegación donde más audita) y queda guardada para todos. Cada número = órdenes que esa persona auditó ese día. % Calidad = auditadas que quedaron Conformes ÷ auditadas con resultado. Verde ≥ 90 % · Amarillo 80–89 % · Rojo &lt; 80 %.</div></div>';
 o+='<div class="row sec"><div class="card" style="flex:1;min-width:280px"><h2>Cobertura de las órdenes VOF del mes</h2>'+[['Analistas',D.cob.a,'#2563eb'],['Supervisores',D.cob.s,'#7c3aed'],['VOF',D.cob.v,'#0f9d58']].map(function(x){return'<div style="margin:10px 0 4px;font-size:12.5px;display:flex;justify-content:space-between"><span>'+x[0]+'</span><b>'+x[1]+'%</b></div>'+bar(x[1],x[2])}).join('')+((D.fallan||[]).length?'<div style="margin-top:14px;font-size:12px"><b>Dónde más fallan:</b><br>'+D.fallan.map(esc).join(' · ')+'</div>':'')+'</div>'+
 '<div class="card" style="flex:2;min-width:480px"><h2>Prioritarias sin auditar <span class="sub">(más viejas primero)</span></h2>'+(prioZ().length?'<div class="scroll"><table><tr><th>Orden</th><th>Técnico</th><th>Analista asignado</th><th>Fecha</th><th>Días</th><th>VOF dice</th></tr>'+prioZ().map(function(x){var d=x.dias;return'<tr><td><b>'+esc(x.o)+'</b></td><td>'+esc(x.tec)+'</td><td>'+esc(x.ana)+'</td><td>'+esc(x.f)+'</td><td><span class="pill '+(d>5?'red':d>2?'amb':'grn')+'">'+(d==null?'—':d+' d')+'</span></td><td>'+esc(x.vof||'—')+'</td></tr>'}).join('')+'</table></div>':'<p class="sub">No hay prioritarias pendientes.</p>')+'</div></div>';
 o+='<div class="card sec"><h2>Bandeja de alertas: VOF reporta y nadie verifica <span class="sub">(lo más grave arriba)</span></h2>'+((D.alertas||[]).length?'<div class="scroll" style="max-height:600px">'+D.alertas.map(function(x){return'<div class="al"><span class="pill '+x.nivel+'" style="min-width:150px;text-align:center;white-space:normal">'+esc(x.que||'No cumple')+'</span><b style="min-width:105px">'+esc(x.o)+'</b><span style="opacity:.65;min-width:46px">'+esc(x.f)+'</span><span style="flex:1">'+esc(x.det)+'</span><span style="font-size:11.5px;opacity:.8;max-width:300px">'+esc(x.est)+'</span></div>'}).join('')+'</div>':'<p class="sub">Sin alertas.</p>')+'</div>';
 sec.innerHTML=o;$('auAct').onclick=cargar;sec.querySelectorAll('.aun').forEach(function(b){b.onclick=function(){detalle(b.dataset.q,b.dataset.n)}});sec.querySelectorAll('.auzc button').forEach(function(b){b.onclick=function(){ZONA=b.dataset.z;try{localStorage.setItem('vof_aud_zona',ZONA)}catch(e){}pintar()}});
 sec.querySelectorAll('select.auz').forEach(function(el){el.onchange=function(){var n=el.dataset.n,v=el.value;
  if(v==='__otra'){v=(prompt('Zona para '+n+':')||'').trim().toUpperCase();if(!v){pintar();return}}
  if(v)ZM[n]=v;else delete ZM[n];zGuardar();pintar()}})}
function cargar(){cargando=true;pintar();(function cc(n){if(!X.drLista||!X.DR||!X.mcp||!X.mcp()){if(n<30)setTimeout(function(){cc(n+1)},2000);else{cargando=false;pintar()}return}
 X.drLista(X.DR.res).then(function(l){var f=(l||[]).filter(function(t){return (t.title||'').toLowerCase()==='tablero_auditoria.json'})[0];if(!f){cargando=false;pintar();return}
  return X.drBytes(f.id,[123]).then(function(u){D=JSON.parse(new TextDecoder().decode(u))||null;cargando=false;pintar()})}).catch(function(){if(n<30)setTimeout(function(){cc(n+1)},5000);else{cargando=false;pintar()}})})(0)}
window.audMostrar=function(){if(!D&&!cargando)cargar();else pintar()};zCargar();
window._audPrueba=function(d){D=d;cargando=false;pintar()};   /* para pruebas */
})();
