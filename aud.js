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
'#tAud .hA{border-top:4px solid #2563eb}#tAud .hS{border-top:4px solid #7c3aed}#tAud .sec{margin-top:14px}#tAud .al{display:flex;gap:12px;align-items:center;padding:9px 4px;border-bottom:1px solid var(--ln,#eef0f4);font-size:12.5px}'+
'#tAud select.auz{font:inherit;font-size:11.5px;padding:2px 6px;border-radius:8px;border:1px solid var(--ln,#d5d9e2);background:transparent;color:inherit;max-width:190px}#tAud .leg{font-size:11px;opacity:.65;margin-top:6px}#tAud .scroll{max-height:420px;overflow:auto}';document.head.appendChild(st);
var D=null,cargando=false,ZONA='',ZM={};try{ZONA=localStorage.getItem('vof_aud_zona')||'';ZM=JSON.parse(localStorage.getItem('vof_aud_zonas')||'{}')||{}}catch(e){}
var ZBASE=['ATLANTICO','MC - ATLANTICO','MAGDALENA','GUAJIRA'];
/* zonas puestas a mano en la página (se guardan en la nube: cfg/zonas) */
function zCargar(n){var d=X.db&&X.db();if(!d){if((n||0)<20)setTimeout(function(){zCargar((n||0)+1)},2000);return}
 d.doc('cfg/zonas').get().then(function(r){if(r.exists){ZM=(r.data()||{}).m||{};try{localStorage.setItem('vof_aud_zonas',JSON.stringify(ZM))}catch(e){}if(!sec.hidden&&D)pintar()}}).catch(function(){})}
function zGuardar(){try{localStorage.setItem('vof_aud_zonas',JSON.stringify(ZM))}catch(e){}var d=X.db&&X.db();
 if(d)d.doc('cfg/zonas').set({m:ZM,t:Date.now()}).catch(function(){X.toast&&X.toast('No se pudo guardar la zona en la nube; quedó en este navegador.',true)})}
function zDe(x){return ZM[x.n]||x.z||''}
function zSel(x){var act=ZM[x.n]||'',ops={};ZBASE.concat(Object.keys(ZM).map(function(k){return ZM[k]})).forEach(function(z){if(z)ops[z]=1});
 return'<select class="auz" data-n="'+esc(x.n)+'" title="Cambia la zona de esta persona"><option value="">'+(x.z?'Auto: '+esc(x.z):'Sin zona')+'</option>'+Object.keys(ops).sort().map(function(z){return'<option'+(z===act?' selected':'')+'>'+esc(z)+'</option>'}).join('')+'<option value="__otra">+ Otra…</option></select>'}
function bar(p,c){return'<div class="bar"><i style="width:'+(p||0)+'%;background:'+c+'"></i></div>'}
function q(p){return p==null?'<span class="pill gry">—</span>':'<span class="pill '+(p>=90?'grn':p>=80?'amb':'red')+'">'+p+'%</span>'}
function fmt(n){return n==null?'—':Number(n).toLocaleString('es-CO')}
function piv(t,c,col,quien){var h='<div class="card '+(col==='#2563eb'?'hA':'hS')+'"><h2><span style="color:'+col+'">■</span>'+t+'</h2>';
 if(!c||!c.filas.length)return h+'<p class="sub">Sin auditorías este mes.</p></div>';
 var fs=c.filas.filter(function(x){return!ZONA||zDe(x)===ZONA});if(!fs.length)return h+'<p class="sub">Nadie de esta zona auditó este mes.</p></div>';
 var T={d:c.dias.map(function(_,i){return fs.reduce(function(a,x){return a+x.d[i]},0)}),h:fs.reduce(function(a,x){return a+x.h},0),m:fs.reduce(function(a,x){return a+x.m},0)};
 if(!ZONA){T.ph=c.tot.ph;T.pm=c.tot.pm}else{var w=function(k,n){var s=0,t=0;fs.forEach(function(x){if(x[k]!=null&&x[n]){s+=x[k]*x[n];t+=x[n]}});return t?Math.round(s/t):null};T.ph=w('ph','h');T.pm=w('pm','m')}
 return h+'<div style="overflow:auto"><table><tr><th>'+quien+'</th><th>Zona</th>'+c.dias.map(function(d){return'<th class="num">'+d+'</th>'}).join('')+'<th class="num hoy">HOY '+c.hoy+'</th><th class="num">Calidad hoy</th><th class="num">Total mes</th><th class="num">Calidad mes</th></tr>'+
 fs.map(function(x){return'<tr><td><b>'+esc(x.n)+'</b></td><td>'+zSel(x)+'</td>'+x.d.map(function(v){return'<td class="num" style="opacity:.75">'+v+'</td>'}).join('')+'<td class="num hoy">'+x.h+'</td><td class="num">'+q(x.ph)+'</td><td class="num"><b>'+x.m+'</b></td><td class="num">'+q(x.pm)+'</td></tr>'}).join('')+
 '<tr class="tot"><td>Total</td><td></td>'+T.d.map(function(v){return'<td class="num">'+v+'</td>'}).join('')+'<td class="num hoy">'+T.h+'</td><td class="num">'+q(T.ph)+'</td><td class="num">'+T.m+'</td><td class="num">'+q(T.pm)+'</td></tr></table></div></div>'}
function pintar(){
 var cab='<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><b style="font-size:18px">Auditoría Analista × Supervisor × VOF</b><span class="sub" id="auInfo">'+(D?'Corte: '+esc(D.corte):cargando?'Buscando el tablero en VOF CAMP/RESULTADO…':'')+'</span><span style="flex:1"></span><button type="button" class="b s" id="auAct">⟳ Actualizar</button></div>';
 if(!D){sec.innerHTML=cab+'<div class="card"><p class="sub">'+(cargando?'Cargando…':'Todavía no hay tablero. Se crea cuando corre la auditoría (CORRIDA.bat en el PC o la corrida del servidor) y queda en VOF CAMP/RESULTADO/tablero_auditoria.json.')+'</p></div>';$('auAct').onclick=cargar;return}
 var k=D.k,o=cab;
 o+='<div class="row">'+[['Órdenes VOF del mes',fmt(k.vmes),''],['Auditadas por analistas',fmt(k.a),'A'],['Auditadas por supervisores',fmt(k.s),'S'],['Revisadas por VOF',fmt(k.v),'V'],['Efectividad del cruce',k.efect==null?'—':k.efect+'%',''],['Prioritarias sin auditar',fmt(k.prio),'x'],['VOF reporta y nadie verificó',fmt(k.nadie),'x']].map(function(x){return'<div class="card k"><span>'+x[0]+'</span><b class="'+x[2]+'" style="'+(x[2]==='x'?'color:#e5484d':'')+'">'+x[1]+'</b></div>'}).join('')+'</div>';
 var zs={};[D.ca,D.cs].forEach(function(c){(c&&c.filas||[]).forEach(function(x){var z=zDe(x);if(z)zs[z]=1})});
 o+='<div class="sec"><h2 style="font-size:17px">Cumplimiento por día <span class="sub">(últimos 7 días · la columna amarilla es HOY)</span><span style="flex:1"></span><label class="sub">Zona <select id="auZona"><option value="">Todas</option>'+Object.keys(zs).sort().map(function(z){return'<option'+(z===ZONA?' selected':'')+'>'+esc(z)+'</option>'}).join('')+'</select></label></h2><div style="display:flex;flex-direction:column;gap:12px">'+piv('Analistas',D.ca,'#2563eb','Analista')+piv('Supervisores',D.cs,'#7c3aed','Supervisor')+'</div><div class="leg">La zona se cambia aquí mismo en cada persona (Auto = la delegación donde más audita) y queda guardada para todos. Cada número = órdenes que esa persona auditó ese día. % Calidad = auditadas que quedaron Conformes ÷ auditadas con resultado. Verde ≥ 90 % · Amarillo 80–89 % · Rojo &lt; 80 %.</div></div>';
 o+='<div class="row sec"><div class="card" style="flex:1;min-width:280px"><h2>Cobertura de las órdenes VOF del mes</h2>'+[['Analistas',D.cob.a,'#2563eb'],['Supervisores',D.cob.s,'#7c3aed'],['VOF',D.cob.v,'#0f9d58']].map(function(x){return'<div style="margin:10px 0 4px;font-size:12.5px;display:flex;justify-content:space-between"><span>'+x[0]+'</span><b>'+x[1]+'%</b></div>'+bar(x[1],x[2])}).join('')+((D.fallan||[]).length?'<div style="margin-top:14px;font-size:12px"><b>Dónde más fallan:</b><br>'+D.fallan.map(esc).join(' · ')+'</div>':'')+'</div>'+
 '<div class="card" style="flex:2;min-width:480px"><h2>Prioritarias sin auditar <span class="sub">(más viejas primero)</span></h2>'+((D.prio||[]).length?'<div class="scroll"><table><tr><th>Orden</th><th>Técnico</th><th>Analista asignado</th><th>Fecha</th><th>Días</th><th>VOF dice</th></tr>'+D.prio.map(function(x){var d=x.dias;return'<tr><td><b>'+esc(x.o)+'</b></td><td>'+esc(x.tec)+'</td><td>'+esc(x.ana)+'</td><td>'+esc(x.f)+'</td><td><span class="pill '+(d>5?'red':d>2?'amb':'grn')+'">'+(d==null?'—':d+' d')+'</span></td><td>'+esc(x.vof||'—')+'</td></tr>'}).join('')+'</table></div>':'<p class="sub">No hay prioritarias pendientes.</p>')+'</div></div>';
 o+='<div class="card sec"><h2>Bandeja de alertas: VOF reporta y nadie verifica <span class="sub">(lo más grave arriba)</span></h2>'+((D.alertas||[]).length?'<div class="scroll" style="max-height:600px">'+D.alertas.map(function(x){return'<div class="al"><span class="pill '+x.nivel+'" style="min-width:150px;text-align:center;white-space:normal">'+esc(x.que||'No cumple')+'</span><b style="min-width:105px">'+esc(x.o)+'</b><span style="opacity:.65;min-width:46px">'+esc(x.f)+'</span><span style="flex:1">'+esc(x.det)+'</span><span style="font-size:11.5px;opacity:.8;max-width:300px">'+esc(x.est)+'</span></div>'}).join('')+'</div>':'<p class="sub">Sin alertas.</p>')+'</div>';
 sec.innerHTML=o;$('auAct').onclick=cargar;$('auZona').onchange=function(){ZONA=this.value;try{localStorage.setItem('vof_aud_zona',ZONA)}catch(e){}pintar()};
 sec.querySelectorAll('select.auz').forEach(function(el){el.onchange=function(){var n=el.dataset.n,v=el.value;
  if(v==='__otra'){v=(prompt('Zona para '+n+':')||'').trim().toUpperCase();if(!v){pintar();return}}
  if(v)ZM[n]=v;else delete ZM[n];zGuardar();pintar()}})}
function cargar(){cargando=true;pintar();(function cc(n){if(!X.drLista||!X.DR||!X.mcp||!X.mcp()){if(n<30)setTimeout(function(){cc(n+1)},2000);else{cargando=false;pintar()}return}
 X.drLista(X.DR.res).then(function(l){var f=(l||[]).filter(function(t){return (t.title||'').toLowerCase()==='tablero_auditoria.json'})[0];if(!f){cargando=false;pintar();return}
  return X.drBytes(f.id,[123]).then(function(u){D=JSON.parse(new TextDecoder().decode(u))||null;cargando=false;pintar()})}).catch(function(){if(n<30)setTimeout(function(){cc(n+1)},5000);else{cargando=false;pintar()}})})(0)}
window.audMostrar=function(){if(!D&&!cargando)cargar();else pintar()};zCargar();
window._audPrueba=function(d){D=d;cargando=false;pintar()};   /* para pruebas */
})();
