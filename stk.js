/* VOF Órdenes – (24/12/2026, pedido de Yair)
   1) FILTRO GRANDE POR SUPERVISOR en Novedades (coordinador y supervisor). Lo que se escoge queda en este equipo y también
      filtra Producción y Stock de técnico. El supervisor de cada técnico sale de brig.js (window.vofSup).
   2) Pestaña STOCK DE TÉCNICO: lee stock_tecnicos (lo baja el robot 1 en cada corrida). Se muestran las columnas que traiga SIPREM. */
(function(){
var X=window.VOFX;if(!X)return;var $=X.$,esc=X.esc,toast=X.toast;
var VE=window.vofEsCoord||window.vofEsSup;           /* el analista no ve ni el filtro ni la pestaña */
function n(s){return String(s==null?'':s).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim()}

/* ---------- supervisor escogido ---------- */
var SEL='';if(VE)try{SEL=localStorage.getItem('vof_sup_sel')||''}catch(e){}
window.vofSupSel=function(){return SEL};
/* true si el técnico es del supervisor escogido */
window.vofSupPasa=function(t){if(!SEL)return true;var s=window.vofSup?window.vofSup(t):'';return SEL==='-'?!s:s===SEL};
/* técnico escogido en la lista de Novedades (n() = nombre sin tildes) y si la lista de técnicos está abierta */
var TEC='',VT=innerWidth>760;try{var v0=localStorage.getItem('vof_ver_tec');if(v0)VT=v0==='1'}catch(e){}
window.vofNovPasa=function(t){return window.vofSupPasa(t)&&(!TEC||n(t)===TEC)};
function escoger(v){TEC='';SEL=SEL===v?'':v;try{if(SEL)localStorage.setItem('vof_sup_sel',SEL);else localStorage.removeItem('vof_sup_sel')}catch(e){}
 if(window.novPintar)window.novPintar();aPro();if(!sec.hidden)pintar()}
function aPro(){var e=$('prV');if(!e)return;if(SEL&&![].some.call(e.options,function(o){return o.value===SEL})){var o=document.createElement('option');o.value=o.textContent=SEL;e.appendChild(o)}
 if(e.value!==SEL){e.value=SEL;if(e.onchange)e.onchange()}}

var css=document.createElement('style');css.textContent='.svf{border:1px solid var(--ln);border-radius:14px;padding:12px 14px;margin:0 0 12px}'+
 '.svf .svt{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;margin:0 0 10px}.svf .svt b{font-size:18px}.svf .svl{display:flex;gap:8px;flex-wrap:wrap}'+
 '.svf button.svb{display:inline-flex;align-items:center;gap:9px;font:600 14.5px inherit;font-family:inherit;color:inherit;background:transparent;border:1px solid var(--ln);border-radius:11px;padding:10px 14px;cursor:pointer}'+
 '.svf button.svb i{font-style:normal;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--mu)}.svf button.svb:hover{border-color:var(--ac)}'+
 '.svf button.svb.on{background:var(--ac,#2d7ff9);border-color:var(--ac,#2d7ff9);color:#fff}.svf button.svb.on i{color:#fff}.svf button.svb:focus-visible{outline:3px solid var(--ac);outline-offset:2px}'+
 '.svf .svv{margin-left:auto}.svg{columns:250px;column-gap:10px}.svg>.svc{break-inside:avoid;margin:0 0 10px}.svl+.svg{margin-top:12px;columns:auto}.svl+.svg>.svc{margin:0}'+
 '.svc{border:1px solid var(--ln);border-radius:12px;padding:6px;min-width:0}.svc p{margin:0 8px 4px;font-size:12px}.svc.uno{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:0 10px}'+
 '.svf button.svh,.svf button.svn{display:flex;width:100%;justify-content:space-between;align-items:center;gap:10px;text-align:left;font-family:inherit;color:inherit;background:transparent;border:0;border-radius:8px;padding:6px 8px;cursor:pointer}'+
 '.svf button.svh{font-size:14.5px}.svf button.svn{font-size:12.5px}.svf .svh i,.svf .svn i{font-style:normal;font-weight:700;font-variant-numeric:tabular-nums}.svf .svn.cero{color:var(--mu)}.svf .svn.cero i{font-weight:400}'+
 '.svf .svh:hover,.svf .svn:hover{background:color-mix(in srgb,var(--ac) 12%,transparent)}.svf .svn.on{background:var(--ac,#2d7ff9);color:#fff}.svf .svh:focus-visible,.svf .svn:focus-visible{outline:3px solid var(--ac);outline-offset:-2px}'+
 '.svtec{display:block;font-size:11px;color:var(--mu);margin-top:2px}#skT th{position:sticky;top:0;z-index:1;background:var(--bg,#14171a)}#skT td.n,#skT th.n{text-align:right;font-variant-numeric:tabular-nums}';document.head.appendChild(css);
/* pinta el filtro; cuenta = función(supervisor)->número que va al lado del nombre ('' = todos, '-' = sin supervisor) */
function filtro(el,cuenta,que,porTec){if(!VE){el.hidden=true;return}
 var L=window.vofSups?window.vofSups():[];if(SEL&&SEL!=='-'&&L.indexOf(SEL)<0)L=L.concat([SEL]);
 var it=[['','Todos']].concat(L.map(function(s){return[s,s]}));if(cuenta('-')||SEL==='-')it.push(['-','Sin supervisor']);
 var h='<div class="svt"><b>Supervisor'+(SEL?': '+esc(SEL==='-'?'sin supervisor':SEL):'')+'</b><span class="mu">'+(L.length?esc(que):'Cargando la lista de supervisores…')+'</span>'+(porTec&&L.length?'<button type="button" class="b s svv" data-vt="1" aria-expanded="'+VT+'">'+(VT?'Ocultar técnicos':'Ver técnicos')+'</button>':'')+'</div>'+(porTec&&VT&&!SEL?grupos(it,cuenta,porTec):'<div class="svl" role="group" aria-label="Filtrar por supervisor">'+
  it.map(function(x){return'<button type="button" class="svb'+(SEL===x[0]?' on':'')+'" aria-pressed="'+(SEL===x[0])+'" data-sv="'+esc(x[0])+'">'+esc(x[1])+' <i>'+cuenta(x[0])+'</i></button>'}).join('')+'</div>'+(porTec&&(VT||(porTec===PTS&&SEL))?'<div class="svg"><div class="svc uno">'+tecs(SEL,porTec)+'</div></div>':''));
 if(el._h!==h){var f=document.activeElement&&el.contains(document.activeElement)?document.activeElement.getAttribute('data-sv'):null;el._h=h;el.innerHTML=h;
  if(f!==null)[].forEach.call(el.querySelectorAll('.svb'),function(b){if(b.getAttribute('data-sv')===f)b.focus()})}el.hidden=false}
/* lista de técnicos de un supervisor; el número son sus órdenes con novedad */
function tecs(s,porTec){var TA=porTec===PTS?n($('skTec').value):TEC,L=(window.vofTecs?window.vofTecs():[]).filter(function(x){return(x.s||'-')===s}),ya={};L.forEach(function(x){ya[n(x.t)]=1});
 if(s==='-')Object.keys(porTec).forEach(function(t){if(!ya[t]&&!(window.vofSup&&window.vofSup(t)))L.push({t:porTec[t].t})});
 return L.length?L.map(function(x){var t=n(x.t),c=porTec[t]?porTec[t].c:0;return'<button type="button" class="svn'+(TA===t?' on':'')+(c?'':' cero')+'" aria-pressed="'+(TA===t)+'" data-tn="'+esc(t)+'" data-ts="'+esc(s)+'"><span>'+esc(x.t)+'</span><i>'+c+'</i></button>'}).join(''):'<p class="mu">Sin técnicos asignados</p>'}
function grupos(it,cuenta,porTec){return'<div class="svg">'+it.filter(function(x){return x[0]}).map(function(x){var c=(window.vofTecs?window.vofTecs():[]).filter(function(y){return(y.s||'-')===x[0]}).length;
 return'<div class="svc"><button type="button" class="svh" data-sv="'+esc(x[0])+'"><b>'+esc(x[1])+'</b><i>'+cuenta(x[0])+'</i></button>'+(c?'<p class="mu">'+c+(c===1?' técnico':' técnicos')+'</p>':'')+tecs(x[0],porTec)+'</div>'}).join('')+'</div>'}
function clic(el){el.addEventListener('click',function(e){
 if(e.target.closest('[data-vt]')){VT=!VT;try{localStorage.setItem('vof_ver_tec',VT?'1':'0')}catch(x){}if(!VT)TEC='';if(window.novPintar)window.novPintar();if(!sec.hidden)pintar();return}
 var q=e.target.closest('[data-tn]');if(q){var t=q.getAttribute('data-tn'),u=q.getAttribute('data-ts'),y;if(el.id==='skSup'){var sl=$('skTec'),op=[].filter.call(sl.options,function(o){return o.value&&n(o.value)===t})[0];if(op){sl.value=sl.value===op.value?'':op.value;pintar();if(sl.value&&innerWidth<=760)$('skK').scrollIntoView({block:'start'})}else toast('Ese técnico no tiene material en SIPREM');return}
  y=TEC===t;if(SEL!==u)escoger(u);TEC=y?'':t;if(window.novPintar)window.novPintar();return}
 var b=e.target.closest('[data-sv]');if(b){var v=b.getAttribute('data-sv');if(v===''&&!SEL)return;escoger(v||SEL)}})}
/* lo llama Novedades con las órdenes que pasan los demás filtros */
var fNov=document.createElement('div');fNov.className='svf';fNov.id='nvSup';fNov.hidden=true;clic(fNov);
var tn=$('tNov');if(tn&&VE)tn.insertBefore(fNov,tn.firstChild);
function contar(L,tec){var c={'':0,'-':0};L.forEach(function(x){var s=(window.vofSup?window.vofSup(tec(x)):'')||'-';c['']++;c[s]=(c[s]||0)+1});return function(s){return c[s]||0}}
window.vofSupNov=function(L){if(!VE)return;var T={};L.forEach(function(x){var t=x.r['Técnico']||'',q=n(t);if(q)(T[q]=T[q]||{t:t,c:0}).c++});filtro(fNov,contar(L,function(x){return x.r['Técnico']||''}),'Toca un nombre para ver solo las órdenes de sus técnicos. El número es cuántas tienen novedad.',T)};
document.addEventListener('vofbrigadas',function(){if(window.novPintar)window.novPintar();if(SEL)aPro();if(!sec.hidden)pintar()});

/* ---------- Stock de técnico ---------- */
var CARP='15VtXoRfVCENQN6k5TAhoSV1iy3e-wlfZ';
var sec=document.createElement('section');sec.id='tStk';sec.hidden=true;var ref=$('tCri');ref.parentNode.insertBefore(sec,ref);
sec.innerHTML='<div class="svf" id="skSup" hidden></div><div class="nvh"><b>Stock de técnico</b><span class="mu" id="skInfo">Cargando…</span><span style="flex:1"></span>'+
 '<label id="skVL">Ver <select id="skV"><option value="tec">Por técnico</option><option value="gen">General (todos juntos)</option></select></label><label id="skTL">Técnico <select id="skTec"><option value="">Todos</option></select></label><input type="search" id="skQ" placeholder="Buscar material, código o técnico" style="min-width:230px">'+
 '<button class="b s" type="button" id="skAct">⟳ Actualizar</button><button class="b s" type="button" id="skX">⬇ Exportar Excel</button></div>'+
 '<div class="nvk" id="skK"></div><div class="card"><div class="gw" style="max-height:70vh"><table class="nvt" id="skT"></table></div><p class="mu" id="skP" style="margin:8px 2px 0;font-size:12px"></p></div>';
clic($('skSup'));
var PTS=null,H=[],D=[],cT=-1,cC=-1,meta='',mod='',busy=false,re=0,TOPE=600;
function num(v){v=String(v==null?'':v).trim();if(!/^-?[\d.,]+$/.test(v))return null;
 v=/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(v)?v.replace(/\./g,'').replace(',','.'):/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(v)?v.replace(/,/g,''):v.replace(',','.');var x=parseFloat(v);return isNaN(x)?null:x}
/* el encabezado es la primera fila con más celdas de texto (SIPREM a veces pone un título arriba) */
function leer(M){M=M.filter(function(r){return r.some(function(c){return String(c).trim()!==''})});var ih=0,mx=0;
 M.slice(0,15).forEach(function(r,i){var t=r.filter(function(c){return String(c).trim()!==''&&num(c)===null}).length;if(t>mx){mx=t;ih=i}});
 var cab=(M[ih]||[]).map(function(c){return String(c).trim()}),usa=cab.map(function(c,i){return i}).filter(function(i){return cab[i]!==''||M.slice(ih+1,ih+50).some(function(r){return String(r[i]==null?'':r[i]).trim()!==''})});
 H=usa.map(function(i){return cab[i]||'Columna '+(i+1)});D=M.slice(ih+1).map(function(r){return usa.map(function(i){return String(r[i]==null?'':r[i]).trim()})});
 var N=H.map(n),bus=function(rs){for(var k=0;k<rs.length;k++)for(var i=0;i<N.length;i++)if(rs[k].test(N[i]))return i;return-1};
 cT=bus([/^(NOMBRE )?(DEL )?(TECNICO|FUNCIONARIO)$/,/NOMBRE.*(TECNICO|FUNCIONARIO)/,/^(?!.*(COD|CEDULA|DOCUMENTO|ID)).*(TECNICO|FUNCIONARIO)/,/RESPONSABLE|EMPLEADO|OPERARIO/]);
 cC=bus([/^(CANTIDAD|CANT\.?|STOCK|SALDO|EXISTENCIA)S?$/,/CANTIDAD|STOCK|SALDO|EXISTENCIA/])}
function filtrar(sinSup){var q=n($('skQ').value),t=$('skTec').value;return D.filter(function(r){if(cT>=0){if(!sinSup&&!window.vofSupPasa(r[cT]))return false;if(t&&r[cT]!==t)return false}
 return !q||n(r.join(' ')).indexOf(q)>=0})}
function fmt(x){return (Math.round(x*100)/100).toLocaleString('es-CO')}
function pintar(){if(!VE)return;$('skTL').hidden=cT<0;
 if(cT>=0){PTS={};D.forEach(function(r){var t=r[cT],q=n(t);if(q)(PTS[q]=PTS[q]||{t:t,c:0}).c++});
  var c={'':0,'-':0};Object.keys(PTS).forEach(function(q){var s=(window.vofSup?window.vofSup(PTS[q].t):'')||'-';c['']++;c[s]=(c[s]||0)+1});
  filtro($('skSup'),function(s){return c[s]||0},'Toca un técnico para ver lo que tiene. Al lado del supervisor, cuántos técnicos con material; al lado del técnico, cuántos materiales distintos.',PTS)}else $('skSup').hidden=true;
 if(cT>=0){var s=$('skTec'),v=s.value,o={};D.forEach(function(r){if(r[cT]&&window.vofSupPasa(r[cT]))o[r[cT]]=1});var h='<option value="">Todos</option>'+Object.keys(o).sort().map(function(x){return'<option value="'+esc(x)+'">'+esc(x)+'</option>'}).join('');if(s._h!==h){s._h=h;s.innerHTML=h;s.value=v;if(s.selectedIndex<0)s.value=''}}
 var L=filtrar(),tc={};if(cT>=0)L.forEach(function(r){if(r[cT])tc[r[cT]]=1});
 var K=[];if(cT>=0)K.push(['Técnicos',fmt(Object.keys(tc).length)]);K.push(['Filas',fmt(L.length)]);var cR=H.map(n).indexOf('REFERENCIA');if(cR<0)cR=H.map(n).indexOf('DESCRIPCION');if(cR>=0){var mt={};L.forEach(function(r){mt[r[cR]]=1});K[K.length-1]=['Materiales distintos',fmt(Object.keys(mt).length)]}
 $('skK').innerHTML=D.length?K.map(function(k){return'<div>'+k[0]+'<b>'+k[1]+'</b></div>'}).join(''):'';
 if(!L.length){$('skT').innerHTML='<tbody><tr><td class="mu" style="padding:14px">'+(D.length?'No hay material con estos filtros.':'Todavía no ha llegado el stock. El robot lo baja en cada corrida, más o menos cada hora.')+'</td></tr></tbody>';$('skP').textContent='';return}
 $('skT').innerHTML='<thead><tr>'+H.map(function(c,i){return'<th'+(i===cC?' class="n"':'')+'>'+esc(c)+'</th>'+(i===cT?'<th>Supervisor</th>':'')}).join('')+'</tr></thead><tbody>'+L.slice(0,TOPE).map(function(r){
  return'<tr>'+r.map(function(c,i){return'<td'+(i===cC?' class="n"':'')+(i===cT?'':' data-l="'+esc(H[i])+'"')+'>'+(i===cT?'<b>'+esc(c)+'</b>':esc(c))+'</td>'+(i===cT?'<td data-l="Supervisor">'+(window.vofSup&&window.vofSup(c)?esc(window.vofSup(c)):'<span class="mu">Sin supervisor</span>')+'</td>':'')}).join('')+'</tr>'}).join('')+'</tbody>';
 $('skP').textContent=L.length>TOPE?'Se muestran '+TOPE+' de '+fmt(L.length)+' filas. Filtra o exporta el Excel para verlas todas.':''}
async function cargar(manual){if(busy||!VE)return;if(!X.mcp()||typeof XLSX==='undefined'){if(re++<120)setTimeout(function(){cargar(manual)},1000);else $('skInfo').textContent='No hay conexión con los datos. Recarga la página.';return}re=0;busy=true;
 try{var l=[];try{l=await X.drLista(CARP)}catch(e){l=[]}
  var de=function(re){return l.filter(function(x){return re.test(x.title||'')}).sort(function(a,b){return String(b.modifiedTime).localeCompare(String(a.modifiedTime))})[0]},
   pt=de(/^stock_por_tecnico\.xlsx$/i),ge=de(/^stock_tecnicos\.(xlsx?|csv)$/i),f=$('skV').value==='gen'?ge||pt:pt||ge;$('skVL').hidden=!(pt&&ge);
  if(!f){if(!D.length)$('skInfo').textContent='Todavía no ha llegado';pintar();busy=false;return}
  var fi=f.id+f.modifiedTime;if(manual||fi!==meta){var u=await X.drBytes(f.id,[]),wb=XLSX.read(u,{type:'array'});leer(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:'',raw:false}));meta=fi;mod=f.modifiedTime;pintar();if(manual)toast('Stock al día')}
  $('skInfo').textContent=(f===ge&&!pt?'Stock general. El detalle por técnico llega en la próxima corrida. ':'')+'Bajado de SIPREM: '+new Date(mod).toLocaleString('es-CO',{dateStyle:'short',timeStyle:'short'});
 }catch(e){$('skInfo').textContent='No se pudo leer el stock. Se vuelve a intentar en un momento.'}busy=false}
$('skTec').onchange=pintar;$('skV').onchange=function(){$('skTec').value='';meta='';cargar(false)};var tq;$('skQ').oninput=function(){clearTimeout(tq);tq=setTimeout(pintar,180)};$('skAct').onclick=function(){cargar(true)};
$('skX').onclick=function(){var L=filtrar();if(!L.length){toast('No hay filas para exportar',true);return}
 var A=[H.reduce(function(a,c,i){a.push(c);if(i===cT)a.push('Supervisor');return a},[])].concat(L.map(function(r){return r.reduce(function(a,c,i){a.push(i===cC&&c!==''&&isFinite(+c)?+c:c);if(i===cT)a.push(window.vofSup?window.vofSup(c):'');return a},[])}));
 var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(A),'Stock');XLSX.writeFile(wb,'stock_tecnicos.xlsx')};
var t0=null;window.stkMostrar=function(){pintar();cargar(false);clearInterval(t0);t0=setInterval(function(){if(!sec.hidden&&!document.hidden)cargar(false)},5*60*1000)};
if(window.novPintar)window.novPintar();if(SEL)setTimeout(aPro,0);
})();
