/* VOF Órdenes – pestaña FOTOS: resultado del robot 2 (Tesseract + códigos de barras).
   Lee VOF CAMP/RESULTADO/fotos_verificacion.xlsx: en las órdenes con instalación de medidor,
   ¿el número del medidor instalado y el de la bolsa de custodia se ven en las fotos? */
(function(){
var X=window.VOFX;if(!X)return;var $=X.$,esc=X.esc,toast=X.toast,drMsg=X.drMsg,drBytes=X.drBytes,DR=X.DR;
var DR_FOT='18b0gbG_MGH0YKDzOBpgmHR210RjlmZDV'; /* G:\Mi unidad\VOF CAMP\VALIDACION DE FOTOS */
var sec=document.createElement('section');sec.id='tFot';sec.hidden=true;var ref=$('tCri');ref.parentNode.insertBefore(sec,ref);
sec.innerHTML='<div class="nvh"><b>Fotos: medidor y bolsa</b><span class="mu" id="fInfo">Buscando el resultado del robot de fotos…</span><span style="flex:1"></span>'+
 '<label>Analista <select id="fAna"><option value="">Todos</option></select></label>'+
 '<label>Ver <select id="fF"><option value="REVISAR">Para revisar</option><option value="OK">OK</option><option value="">Todas</option><option value="LIB">Liberadas</option><option value="MAN">Marcadas a mano</option></select></label>'+
 '<label>Medidor <select id="fM"><option value="">Todos</option></select></label>'+
 '<label>Bolsa <select id="fB"><option value="">Todas</option></select></label>'+
 '<input type="search" id="fQ" placeholder="Buscar orden o técnico" style="min-width:200px">'+
 '<button class="b s" type="button" id="fAct">⟳ Actualizar</button><button class="b s" type="button" id="fX">⬇ Exportar Excel</button></div>'+
 '<div class="nvk" id="fK"></div>'+
 '<div class="card"><div class="gw" style="max-height:70vh"><table class="nvt" id="fT"></table></div></div>';
var st=document.createElement('style');st.textContent='#fT th{position:sticky;top:0;background:var(--bg,#14171a);z-index:1}.fok{color:#1e9e55;font-weight:700}.fcl{border-bottom:2px dotted #c4683c}.fno{color:#d9363e;font-weight:700}.fna{color:var(--mu)}.fdi{color:#e8820c;font-weight:700}.fnum{display:block;font-weight:600}#fT tr.flib td{background:color-mix(in srgb,#5aa9ff 22%,transparent)}.fmt{display:block;font-size:11px;color:var(--mu)}#fT select.fman{min-width:110px}';document.head.appendChild(st);
/* 20/12 (Yair): un solo resultado (CONFORME / VALIDAR). Ya no se muestran los resultados por robot ni el medidor
   encontrado; solo lo instalado. Si un seriado nuevo (medidor o bolsa) no está digitado en materiales → alerta. */
var COLS=['Orden','Fecha acta','Técnico','Medidor acta','Medidor en foto','Bolsa acta','Bolsa en foto','Veredicto','Revisado'];
function tit(c){return c==='Veredicto'?'Resultado':c}
function alerta(r){var m=rv(r,'Materiales');if(!m||m==='OK')return'';return m.split(/\s*,\s*/).map(function(x){return x.replace('NO INGRESADA EN MATERIALES','NO DIGITADA').replace('NO INGRESADO EN MATERIALES','NO DIGITADO').replace(', NO EN ACTA','')}).join(' · ')}
/* 09/12: cada orden pasa por 3 métodos (códigos de barras, PaddleOCR, visión); VEREDICTO = CONFORME si 2 o 3 de 3 dicen conforme, VALIDAR si 2 o 3 dicen que está mal */
function ver(r){if(alerta(r))return'VALIDAR';var m=FM[rv(r,'Orden')];if(m)return m.v==='SE VE'?'CONFORME':'VALIDAR';var v=rv(r,'Veredicto')||(rv(r,'Resultado')==='OK'?'CONFORME':'VALIDAR');return/^CONFORME/.test(v)?'CONFORME':/^VALIDAR/.test(v)?'VALIDAR':v}
function rmet(v){var c=/^CONFORME/.test(v)?'#15803d':/^(NO CONFORME|VALIDAR)/.test(v)?'#dc2626':'#8a8a8a';return'<span style="color:'+c+';font-weight:'+(/^(CONFORME|VALIDAR)/.test(v)?700:500)+'">'+esc(v)+'</span>'}
/* lo del medidor ENCONTRADO y un tercer medidor van dentro de la celda Resultado, en un renglón aparte */
function resx(r){var a=alerta(r);return a?'⚠ '+a:''}
var A=[],RES={},meta={id:'',mod:''},busy=false,arr=false,CF={};try{CF=JSON.parse(localStorage.getItem('vof_fotos_cache')||'{}')}catch(e){CF={}}
function rv(r,k){var v=r[k];return v==null?'':String(v).trim()}
/* MANUAL: lo que alguien marcó a mano (Se ve / No se ve). Queda en la base de la página (fman/<orden>) y el robot ya no la revisa */
var FM={};try{FM=JSON.parse(localStorage.getItem('vof_fotos_man')||'{}')||{}}catch(e){FM={}}
function fmSave(){try{localStorage.setItem('vof_fotos_man',JSON.stringify(FM))}catch(e){}}
async function fmCargar(){var db=X.db&&X.db();if(!db)return;
 try{var r=await Promise.race([db.collection('fman').get(),new Promise(function(ok){setTimeout(function(){ok(null)},10000)})]);if(!r)return;
  var N={};r.docs.forEach(function(d){var x=d.data()||{};if(x.v)N[d.id]={v:String(x.v),t:+x.t||0}});
  Object.keys(FM).forEach(function(o){if(FM[o].pend)N[o]=FM[o]});FM=N;fmSave();pintar()}catch(e){}}
function fmPon(o,v){var x={v:v,t:Date.now()};if(v)FM[o]=x;else delete FM[o];fmSave();var db=X.db&&X.db();
 if(db){try{(v?db.doc('fman/'+o).set(x):db.doc('fman/'+o).delete()).then(function(){toast(v?'Orden '+o+' marcada a mano: el robot ya no la revisa':'Orden '+o+' vuelve al robot')},function(){toast('No se pudo guardar en la página; quedó en este navegador.',true)})}catch(e){}}
 pintar()}
function res(r){return ver(r)==='CONFORME'?'OK':'REVISAR'}
function cel(v0){var v=String(v0||''),b=v.replace(/ \((CLAUDE|VISUAL)\)$/,'');if(b!==v)return cel(b).replace(esc(b)+'</span>',esc(v)+'</span>').replace('<span class="','<span title="Revisada a ojo por Claude (foto original en grande)" class="fcl ');
 return v==='SÍ'||v==='SÍ (IA)'||v==='SÍ (borrosa)'||v==='OK'?'<span class="fok">'+esc(v)+'</span>':v==='NO SE VE'||v==='REVISAR'||v==='FALTA BOLSA'||v==='EN FOTO, NO EN ACTA'||v==='SIN SERIAL EN ACTA'?'<span class="fno">'+esc(v)+'</span>':v==='DIFERENTE'?'<span class="fdi">'+esc(v)+'</span>':'<span class="fna">'+esc(v)+'</span>'}
var FR={d:'',h:''};window.fotRango=function(d,h){FR={d:(d||'').replace(/-/g,''),h:(h||d||'').replace(/-/g,'')};pintar()};
function fk(r){var m=/(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(rv(r,'Fecha acta'));return m?m[3]+('0'+m[2]).slice(-2)+('0'+m[1]).slice(-2):''}
function est(v,f){return !f||(f==='SÍ*'?v.indexOf('SÍ')===0:v===f)}
/* los filtros de Medidor y Bolsa se llenan solos con TODAS las notas que hay (con cuántas tiene cada una) */
function opciones(id,col,todos){var el=$(id),cur=el.value,C={},si=0;A.forEach(function(r){var v=rv(r,col);if(!v)return;C[v]=(C[v]||0)+1;if(v.indexOf('SÍ')===0)si++});
 var ks=Object.keys(C).sort(function(a,b){return C[b]-C[a]});
 el.innerHTML='<option value="">'+todos+'</option>'+(si?'<option value="SÍ*">SÍ (todos los SÍ) · '+si+'</option>':'')+ks.map(function(k){return'<option value="'+esc(k)+'">'+esc(k)+' · '+C[k]+'</option>'}).join('');
 el.value=cur;if(el.value!==cur)el.value=''}
function filtradas(sinVer){var k_, f=sinVer?'':$('fF').value,q=$('fQ').value.trim().toUpperCase(),fm=$('fM').value,fb=$('fB').value,mA=(window.vofAnaMatch?window.vofAnaMatch($('fAna').value):null);
 return A.filter(function(r){k_=fk(r);if(FR.d&&k_&&(k_<FR.d||k_>FR.h))return false;if(mA&&!mA(rv(r,'Técnico')))return false;if(!est(rv(r,'Medidor en foto'),fm)||!est(rv(r,'Bolsa en foto'),fb))return false;return(!f||(f==='LIB'?!!rv(r,'Liberada'):f==='MAN'?!!FM[rv(r,'Orden')]:res(r)===f))&&(!q||(rv(r,'Orden')+' '+rv(r,'Técnico')).toUpperCase().indexOf(q)>=0)})}
function pintar(){opciones('fM','Medidor en foto','Todos');opciones('fB','Bolsa en foto','Todas');if(window.vofAnaOpciones)window.vofAnaOpciones($('fAna'));var T=filtradas(),B=filtradas(true),fv=$('fF').value,ok=B.filter(function(r){return res(r)==='OK'}).length,mal=B.length-ok;
 $('fK').innerHTML=window.vofTarjeta('','Revisadas',B.length,'',fv==='')+window.vofTarjeta('OK','OK',ok,'#1e9e55',fv==='OK')+window.vofTarjeta('REVISAR','Para revisar',mal,'#d9363e',fv==='REVISAR')+(RES['Actas sin instalación de medidor (no aplica)']?'<div><span>Sin instalación (no aplica)</span><b>'+esc(RES['Actas sin instalación de medidor (no aplica)'])+'</b></div>':'');
 $('fT').innerHTML='<thead><tr>'+COLS.map(function(c){return'<th>'+esc(tit(c))+'</th>'}).join('')+'<th>PDF</th><th>Manual</th></tr></thead><tbody>'+
  T.slice(0,800).map(function(r){var o=rv(r,'Orden'),m=FM[o];return'<tr'+(rv(r,'Liberada')?' class="flib" title="Orden LIBERADA '+esc(rv(r,'Liberada'))+'"':'')+'>'+COLS.map(function(c){var v=c==='Veredicto'?ver(r):rv(r,c);var nl=c==='Medidor en foto'?rv(r,'Medidor leído'):c==='Bolsa en foto'?rv(r,'Bolsa leída'):'';
   return'<td>'+(nl?'<span class="fnum">'+esc(nl)+'</span>':'')+(/^Resultado \d/.test(c)?rmet(v):c==='Materiales'?(v?'<span style="color:'+(v==='OK'?'#15803d':'#dc2626')+';font-weight:600">'+esc(v)+'</span>':''):c==='Veredicto'?rmet(v)+(resx(r)?'<span class="fdi" style="display:block;font-size:11px;font-weight:700">'+esc(resx(r))+'</span>':''):/en foto/.test(c)?cel(v):c==='Orden'?'<b>'+esc(v)+'</b>'+(rv(r,'Liberada')?'<span class="fmt">LIBERADA '+esc(rv(r,'Liberada').replace(/^SÍ\s*/,''))+'</span>':''):esc(v))+(c==='Resultado'&&m?'<span class="fmt">a mano</span>':'')+'</td>'}).join('')+
  '<td><button class="b s fpdf" type="button" data-o="'+esc(o)+'">PDF</button></td>'+
  '<td><select class="fman" data-o="'+esc(o)+'"><option value="">— Robot —</option><option value="SE VE"'+(m&&m.v==='SE VE'?' selected':'')+'>Se ve</option><option value="NO SE VE"'+(m&&m.v==='NO SE VE'?' selected':'')+'>No se ve</option></select></td></tr>'}).join('')+'</tbody>'}
$('fK').onclick=function(e){var k=e.target.closest('[data-kf]');if(!k)return;var v=k.getAttribute('data-kf');$('fF').value=$('fF').value===v?'':v;pintar()};
async function cargar(manual){if(busy||!X.mcp())return;busy=true;
 try{var l=await X.drLista(DR_FOT),fs=l.filter(function(x){return /^fotos_verificacion\.xlsx$/i.test(x.title||'')});
  if(!fs.length){$('fInfo').textContent='Todavía no hay resultados en VOF CAMP/VALIDACION DE FOTOS (los robots de fotos los crean en su primera vuelta).';busy=false;return}
  var firma=fs.map(function(f){return f.id+String(f.modifiedTime)}).sort().join('|');
  if(manual||firma!==meta.id){
   var M={},NA=0,hechos=0,faltan=fs.filter(function(f){return !CF[f.id+'|'+f.modifiedTime]});
   $('fInfo').textContent='Cargando resultados de los robots… 0 de '+faltan.length;
   async function uno(f){var wb=XLSX.read(await drBytes(f.id,[80,75]),{type:'array'});            // solo los que cambiaron
    CF[f.id+'|'+f.modifiedTime]={f:XLSX.utils.sheet_to_json(wb.Sheets['Fotos'],{defval:'',raw:false}),
     na:wb.Sheets['No aplica']?XLSX.utils.sheet_to_json(wb.Sheets['No aplica'],{defval:''}).length:0};
    hechos++;$('fInfo').textContent='Cargando resultados de los robots… '+hechos+' de '+faltan.length}
   var cola=faltan.slice();await Promise.all([0,1,2,3,4].map(async function(){while(cola.length)await uno(cola.shift())}));   // 5 a la vez
   fs.forEach(function(f){var c=CF[f.id+'|'+f.modifiedTime];if(!c)return;NA+=c.na;
    c.f.forEach(function(r){var o=rv(r,'Orden'),v=M[o];
     function k(x){var m=/(\d+)\/(\d+)\/(\d+)\s+(\d+):(\d+)/.exec(rv(x,'Revisado'));return m?m[3]+m[2].padStart(2,'0')+m[1].padStart(2,'0')+m[4].padStart(2,'0')+m[5]:''}
     if(!v||k(r)>=k(v))M[o]=r})});
   var vivos={};fs.forEach(function(f){vivos[f.id+'|'+f.modifiedTime]=1});Object.keys(CF).forEach(function(k){if(!vivos[k])delete CF[k]});
   try{localStorage.setItem('vof_fotos_cache',JSON.stringify(CF))}catch(e){}
   A=Object.keys(M).map(function(o){return M[o]}).sort(function(a,b){return rv(b,'Orden').localeCompare(rv(a,'Orden'))});
   RES={'Actas sin instalación de medidor (no aplica)':NA};
   meta={id:firma,mod:fs.map(function(f){return String(f.modifiedTime)}).sort().pop()};pintar();if(manual)toast('Fotos al día')}
  $('fInfo').textContent='Última vuelta del robot: '+new Date(meta.mod).toLocaleString('es-CO',{dateStyle:'short',timeStyle:'short'})+' · '+fs.length+' archivo(s) de robots · se revisa cada 30 min';
 }catch(e){$('fInfo').textContent='No se pudo cargar: '+drMsg(e);if(manual)toast('No se pudo cargar: '+drMsg(e),true)}
 busy=false}
window.fotMostrar=function(){if(!arr){arr=true;var M={};Object.keys(CF).forEach(function(k){(CF[k].f||[]).forEach(function(r){M[rv(r,'Orden')]=r})});
 if(Object.keys(M).length){A=Object.keys(M).map(function(o){return M[o]});pintar();$('fInfo').textContent='Mostrando lo último guardado… actualizando'}
 fmCargar();cargar(false);setInterval(function(){if(!sec.hidden&&!document.hidden)fmCargar()},120000);setInterval(function(){if(!sec.hidden&&!document.hidden)cargar(false)},120000)}else pintar()};
$('fAna').onchange=$('fF').onchange=$('fM').onchange=$('fB').onchange=$('fQ').oninput=pintar;$('fAct').onclick=function(){cargar(true)};
sec.addEventListener('change',function(e){var s_=e.target.closest('.fman');if(s_)fmPon(s_.getAttribute('data-o'),s_.value)});
sec.addEventListener('click',function(e){var b=e.target.closest('.fpdf');if(b&&window.novPdf)window.novPdf(b.getAttribute('data-o'))});
$('fX').onclick=function(){var T=filtradas();if(!T.length){toast('No hay filas para exportar');return}
 var CX=['Orden','Fecha acta','Técnico','Medidor acta','Medidor leído','Medidor en foto','Bolsa acta','Bolsa leída','Bolsa en foto','Veredicto','Alerta','Manual','Liberada','Revisado'];
 var ws=XLSX.utils.aoa_to_sheet([CX.map(tit)].concat(T.map(function(r){var m=FM[rv(r,'Orden')];return CX.map(function(c){return c==='Veredicto'?ver(r):c==='Alerta'?alerta(r):c==='Manual'?(m?m.v:''):rv(r,c)})})));ws['!cols']=CX.map(function(){return{wch:18}});
 var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Fotos');XLSX.writeFile(wb,'fotos_'+new Date().toISOString().slice(0,10)+'.xlsx')};
})();
