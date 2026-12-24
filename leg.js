/* VOF Órdenes – pestaña LEGALIZADAS: reporte del robot legalizador (tercer trabajador).
   Lee VOF CAMP/RESULTADO/legalizaciones.xlsx. Solo muestra: el robot da LEGALIZAR OS y después busca la orden;
   si ya no sale → EXITOSA, si sigue saliendo → FALLIDA. Visible para analista y coordinador. */
(function(){
var X=window.VOFX;if(!X)return;var $=X.$,esc=X.esc,toast=X.toast,drBytes=X.drBytes,DR=X.DR;
var sec=document.createElement('section');sec.id='tLeg';sec.hidden=true;var ref=$('tCri');ref.parentNode.insertBefore(sec,ref);
sec.innerHTML='<div class="nvh"><b>Legalizadas</b><span class="mu" id="lgInfo">Buscando el reporte del robot legalizador…</span><span style="flex:1"></span>'+
 '<label>Analista <select id="lgAna"><option value="">Todos</option></select></label>'+
 '<label>Estado <select id="lgF"><option value="">Todas</option><option value="PENDIENTE">Pendientes</option><option value="LEGALIZADA">Legalizadas</option><option value="ERROR">Error</option><option value="VALIDAR LEGALIZACIÓN">Validar legalización</option><option value="NO ESTABA">No estaba</option></select></label>'+
 '<input type="search" id="lgQ" placeholder="Buscar orden, NIC o técnico" style="min-width:210px">'+
 '<button class="b s" type="button" id="lgAct">⟳ Actualizar</button><button class="b s" type="button" id="lgX">⬇ Exportar Excel</button></div>'+
 '<div class="nvk" id="lgK"></div>'+
 '<div class="card"><div class="gw" style="max-height:70vh"><table class="nvt" id="lgT"></table></div>'+
 '<p class="mu" style="margin:8px 2px 0;font-size:12px">El robot entra cuando a la orden le faltan 15 minutos o menos para irse de la ventana (hora fin del acta + 24 h). Le da LEGALIZAR OS, recarga y vuelve a buscarla: si ya no sale queda LEGALIZADA; si vuelve a salir queda ERROR. NO ESTABA = no salió al ir a legalizarla y el robot no le dio clic. Nunca toca "Legalizar fallida".</p></div>';
var st=document.createElement('style');st.textContent='#lgT th{position:sticky;top:0;background:var(--bg,#14171a);z-index:1}.lgok{color:#15803d;font-weight:700}.lgpe{color:#b45309;font-weight:700}.lgno{color:#dc2626;font-weight:700}.lgdet{display:block;font-size:11px;color:var(--mu);max-width:320px;white-space:normal}';document.head.appendChild(st);
var COLS=['Orden','NIC','Tipo OS','Técnico','Fecha acta','Hora fin','Hora de legalización','Hora legalizada','Estado','Legalizada el'];
var A=[],meta={id:'',mod:''},busy=false,FR={d:'',h:''};
function rv(r,k){var v=r[k];return v==null?'':String(v).trim()}
function fk(f){var m=/(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(f);return m?m[3]+('0'+m[2]).slice(-2)+('0'+m[1]).slice(-2):''}
function res(r){var v=(rv(r,'Estado')||rv(r,'Resultado')).toUpperCase();return v==='NO ESTABA'||/^VALIDAR/.test(v)?v:/FALLIDA|ERROR/.test(v)?'ERROR':/EXITOSA|LEGALIZADA/.test(v)?'LEGALIZADA':/PROGRAMADA|PENDIENTE|SIMULADA/.test(v)?'PENDIENTE':v}
function filtrar(sinEst){var f=sinEst?'':$('lgF').value,q=($('lgQ').value||'').toLowerCase(),mA=(window.vofAnaMatch?window.vofAnaMatch($('lgAna').value):null);
 return A.filter(function(r){var k=fk(rv(r,'Hora legalizada'))||fk(rv(r,'Fecha acta'));
  if(FR.d&&k&&k<FR.d)return false;if(FR.h&&k&&k>FR.h)return false;
  if(f&&res(r)!==f)return false;
  if(mA&&!mA(rv(r,'Técnico')))return false;if(q&&(rv(r,'Orden')+' '+rv(r,'NIC')+' '+rv(r,'Técnico')).toLowerCase().indexOf(q)<0)return false;return true})}
function pintar(){if(window.vofAnaOpciones)window.vofAnaOpciones($('lgAna'));var T=filtrar(),B=filtrar(true),f=$('lgF').value,n=function(e){return B.filter(function(r){return res(r)===e}).length};
 $('lgK').innerHTML=[['','Total',B.length,''],['PENDIENTE','Pendientes',n('PENDIENTE'),'#b45309'],['LEGALIZADA','Legalizadas',n('LEGALIZADA'),'#15803d'],['ERROR','Error',n('ERROR'),'#dc2626'],['VALIDAR LEGALIZACIÓN','Validar legalización',n('VALIDAR LEGALIZACIÓN'),'#6d28d9'],['NO ESTABA','No estaba',n('NO ESTABA'),'']].map(function(k){return window.vofTarjeta(k[0],k[1],k[2],k[3],f===k[0])}).join('');
 if(!T.length){$('lgT').innerHTML='<tbody><tr><td class="mu" style="padding:14px">'+(A.length?'Nada con este filtro.':'Todavía no hay órdenes en el reporte del robot.')+'</td></tr></tbody>';return}
 $('lgT').innerHTML='<thead><tr>'+COLS.map(function(c){return'<th>'+esc(c)+'</th>'}).join('')+'</tr></thead><tbody>'+
  T.slice(0,1000).map(function(r){return'<tr>'+COLS.map(function(c){var v=rv(r,c);
   if(c==='Orden')return'<td><b>'+esc(v)+'</b><span class="lgdet">'+esc(rv(r,'Tipo trabajo'))+'</span></td>';
   if(c==='Estado'){var x=res(r);return'<td><span class="'+(x==='LEGALIZADA'?'lgok':x==='ERROR'?'lgno':x==='PENDIENTE'?'lgpe':'')+'">'+esc(x||'—')+'</span>'+(rv(r,'Detalle')?'<span class="lgdet">'+esc(rv(r,'Detalle'))+'</span>':'')+'</td>'}
   return'<td>'+esc(v)+'</td>'}).join('')+'</tr>'}).join('')+'</tbody>'}
var reint=0;
async function cargar(manual){if(busy)return;if(!X.mcp()||typeof XLSX==='undefined'){if(reint++<120)setTimeout(function(){cargar(manual)},1000);else $('lgInfo').textContent='No hay conexión con los datos. Recarga la página.';return}reint=0;busy=true;
 try{var l=await X.drLista(DR.leg),fs=l.filter(function(x){return /^legalizaciones\.xlsx$/i.test(x.title||'')});
  if(!fs.length){A=[];pintar();$('lgInfo').textContent='Todavía no hay reporte: aparece cuando el robot legalizador haga su primera legalización.';busy=false;return}
  var f=fs.sort(function(a,b){return String(b.modifiedTime).localeCompare(String(a.modifiedTime))})[0],firma=f.id+String(f.modifiedTime);
  if(manual||firma!==meta.id){var wb=XLSX.read(await drBytes(f.id,[80,75]),{type:'array'}),sh=wb.Sheets['Legalizaciones']||wb.Sheets[wb.SheetNames[0]];
   A=XLSX.utils.sheet_to_json(sh,{defval:'',raw:false});meta={id:firma,mod:String(f.modifiedTime)};pintar();if(manual)toast('Legalizadas al día')}
  $('lgInfo').textContent='Último reporte del robot: '+new Date(meta.mod).toLocaleString('es-CO',{dateStyle:'short',timeStyle:'short'});
 }catch(e){$('lgInfo').textContent='No se pudo leer el reporte: '+X.drMsg(e)}
 busy=false}
$('lgK').onclick=function(e){var k=e.target.closest('[data-kf]');if(!k)return;var v=k.getAttribute('data-kf');$('lgF').value=$('lgF').value===v?'':v;pintar()};
$('lgAna').onchange=$('lgF').onchange=$('lgQ').oninput=pintar;$('lgAct').onclick=function(){cargar(true)};
$('lgX').onclick=function(){var T=filtrar();if(!T.length){toast('No hay filas para exportar',true);return}
 var ws=XLSX.utils.json_to_sheet(T.map(function(r){var o={};COLS.concat(['Tipo trabajo','Detalle']).forEach(function(c){o[c]=c==='Estado'?res(r):rv(r,c)});return o}));
 var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Legalizadas');XLSX.writeFile(wb,'legalizadas.xlsx')};
window.legRango=function(d,h){FR={d:(d||'').replace(/-/g,''),h:(h||d||'').replace(/-/g,'')};pintar()};
document.addEventListener('vofrango',function(e){window.legRango(e.detail.d,e.detail.h)});
var t0=null;window.legMostrar=function(){cargar(false);clearInterval(t0);t0=setInterval(function(){if(!sec.hidden)cargar(false)},5*60*1000)};
pintar();
})();
