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
var TEC='',VT=false;   /* 25/12: el supervisor es un filtro; el cuadro con los técnicos se abre con "Ver técnicos" */
window.vofNovPasa=function(t){return window.vofSupPasa(t)&&(!TEC||n(t)===TEC)};
function escoger(v){TEC='';SEL=SEL===v?'':v;try{if(SEL)localStorage.setItem('vof_sup_sel',SEL);else localStorage.removeItem('vof_sup_sel')}catch(e){}
 if(window.novPintar)window.novPintar();aPro();if(!sec.hidden)pintar()}
function aPro(){var e=$('prV');if(!e)return;if(SEL&&![].some.call(e.options,function(o){return o.value===SEL})){var o=document.createElement('option');o.value=o.textContent=SEL;e.appendChild(o)}
 if(e.value!==SEL){e.value=SEL;if(e.onchange)e.onchange()}}

var css=document.createElement('style');css.textContent='.svf{border:1px solid var(--ln);border-radius:14px;padding:12px 14px;margin:0 0 12px}'+
 '.svf .svt{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;margin:0 0 10px}.svf .svt b{font-size:18px}.svf .svl{display:flex;gap:8px;flex-wrap:wrap}'+
 '.svf button.svb{display:inline-flex;align-items:center;gap:9px;font:600 14.5px inherit;font-family:inherit;color:inherit;background:transparent;border:1px solid var(--ln);border-radius:11px;padding:10px 14px;cursor:pointer}'+
 '.svf button.svb i{font-style:normal;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--mu)}.svf button.svb:hover{border-color:var(--ac)}'+
 '.svf button.svb.on{background:var(--ac,#2d7ff9);border-color:var(--ac,#2d7ff9);color:var(--skon,#fff)}.svf button.svb.on i{color:inherit}.svf button.svb:focus-visible{outline:3px solid var(--ac);outline-offset:2px}'+
 '.svf .svv{margin-left:auto}.svg{columns:250px;column-gap:10px}.svg>.svc{break-inside:avoid;margin:0 0 10px}.svl+.svg{margin-top:12px;columns:auto}.svl+.svg>.svc{margin:0}'+
 '.svc{border:1px solid var(--ln);border-radius:12px;padding:6px;min-width:0}.svc p{margin:0 8px 4px;font-size:12px}.svc.uno{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:0 10px}'+
 '.svf button.svh,.svf button.svn{display:flex;width:100%;justify-content:space-between;align-items:center;gap:10px;text-align:left;font-family:inherit;color:inherit;background:transparent;border:0;border-radius:8px;padding:6px 8px;cursor:pointer}'+
 '.svf button.svh{font-size:14.5px}.svf button.svn{font-size:12.5px}.svf .svh i,.svf .svn i{font-style:normal;font-weight:700;font-variant-numeric:tabular-nums}.svf .svn.cero{color:var(--mu)}.svf .svn.cero i{font-weight:400}'+
 '.svf .svh:hover,.svf .svn:hover{background:color-mix(in srgb,var(--ac) 12%,transparent)}.svf .svn.on{background:var(--ac,#2d7ff9);color:var(--skon,#fff)}.svf .svh:focus-visible,.svf .svn:focus-visible{outline:3px solid var(--ac);outline-offset:-2px}'+
 '.svtec{display:block;font-size:11px;color:var(--mu);margin-top:2px}';document.head.appendChild(css);
/* letra blanca o negra sobre el color del tema, la que más se lea */
function contraste(){var d=document.createElement('i');d.style.cssText='position:absolute;visibility:hidden;color:var(--ac)';document.body.appendChild(d);var c=(getComputedStyle(d).color.match(/[\d.]+/g)||[79,107,255]).map(Number);d.remove();
 var l=[0,1,2].reduce(function(a,i){var v=c[i]/255;v=v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);return a+v*[.2126,.7152,.0722][i]},0);var v=l>.26?'#0b1420':'#fff',R=document.documentElement;if(R.style.getPropertyValue('--skon')!==v)R.style.setProperty('--skon',v)}
contraste();setTimeout(contraste,1500);new MutationObserver(function(){setTimeout(contraste,60)}).observe(document.documentElement,{attributes:true,attributeFilter:['class','style','data-tema','data-theme']});
/* pinta el filtro; cuenta = función(supervisor)->número que va al lado del nombre ('' = todos, '-' = sin supervisor) */
function filtro(el,cuenta,que,porTec){if(!VE){el.hidden=true;return}
 var L=window.vofSups?window.vofSups():[];if(SEL&&SEL!=='-'&&L.indexOf(SEL)<0)L=L.concat([SEL]);
 var it=[['','Todos']].concat(L.map(function(s){return[s,s]}));if(cuenta('-')||SEL==='-')it.push(['-','Sin supervisor']);
 var h='<div class="svt"><b>Supervisor'+(SEL?': '+esc(SEL==='-'?'sin supervisor':SEL):'')+'</b><span class="mu">'+(L.length?esc(que):'Cargando la lista de supervisores…')+'</span>'+(porTec&&L.length?'<button type="button" class="b s svv" data-vt="1" aria-expanded="'+VT+'">'+(VT?'Ocultar técnicos':'Ver técnicos')+'</button>':'')+'</div>'+(porTec&&VT&&!SEL?grupos(it,cuenta,porTec):'<div class="svl" role="group" aria-label="Filtrar por supervisor">'+
  it.map(function(x){return'<button type="button" class="svb'+(SEL===x[0]?' on':'')+'" aria-pressed="'+(SEL===x[0])+'" data-sv="'+esc(x[0])+'">'+esc(x[1])+' <i>'+cuenta(x[0])+'</i></button>'}).join('')+'</div>'+(porTec&&VT?'<div class="svg"><div class="svc uno">'+tecs(SEL,porTec)+'</div></div>':''));
 if(el._h!==h){var f=document.activeElement&&el.contains(document.activeElement)?document.activeElement.getAttribute('data-sv'):null;el._h=h;el.innerHTML=h;
  if(f!==null)[].forEach.call(el.querySelectorAll('.svb'),function(b){if(b.getAttribute('data-sv')===f)b.focus()})}el.hidden=false}
/* lista de técnicos de un supervisor; el número son sus órdenes con novedad */
function tecs(s,porTec){var L=(window.vofTecs?window.vofTecs():[]).filter(function(x){return(x.s||'-')===s}),ya={};L.forEach(function(x){ya[n(x.t)]=1});
 if(s==='-')Object.keys(porTec).forEach(function(t){if(!ya[t]&&!(window.vofSup&&window.vofSup(t)))L.push({t:porTec[t].t})});
 return L.length?L.map(function(x){var t=n(x.t),c=porTec[t]?porTec[t].c:0;return'<button type="button" class="svn'+(TEC===t?' on':'')+(c?'':' cero')+'" aria-pressed="'+(TEC===t)+'" data-tn="'+esc(t)+'" data-ts="'+esc(s)+'"><span>'+esc(x.t)+'</span><i>'+c+'</i></button>'}).join(''):'<p class="mu">Sin técnicos asignados</p>'}
function grupos(it,cuenta,porTec){return'<div class="svg">'+it.filter(function(x){return x[0]}).map(function(x){var c=(window.vofTecs?window.vofTecs():[]).filter(function(y){return(y.s||'-')===x[0]}).length;
 return'<div class="svc"><button type="button" class="svh" data-sv="'+esc(x[0])+'"><b>'+esc(x[1])+'</b><i>'+cuenta(x[0])+'</i></button>'+(c?'<p class="mu">'+c+(c===1?' técnico':' técnicos')+'</p>':'')+tecs(x[0],porTec)+'</div>'}).join('')+'</div>'}
function clic(el){el.addEventListener('click',function(e){
 if(e.target.closest('[data-vt]')){VT=!VT;if(!VT)TEC='';if(window.novPintar)window.novPintar();return}
 var q=e.target.closest('[data-tn]');if(q){var t=q.getAttribute('data-tn'),u=q.getAttribute('data-ts'),y=TEC===t;if(SEL!==u)escoger(u);TEC=y?'':t;if(window.novPintar)window.novPintar();return}
 var b=e.target.closest('[data-sv]');if(b){var v=b.getAttribute('data-sv');if(v===''&&!SEL)return;escoger(v||SEL)}})}
/* lo llama Novedades con las órdenes que pasan los demás filtros */
var fNov=document.createElement('div');fNov.className='svf';fNov.id='nvSup';fNov.hidden=true;clic(fNov);
var tn=$('tNov');if(tn&&VE)tn.insertBefore(fNov,tn.firstChild);
function contar(L,tec){var c={'':0,'-':0};L.forEach(function(x){var s=(window.vofSup?window.vofSup(tec(x)):'')||'-';c['']++;c[s]=(c[s]||0)+1});return function(s){return c[s]||0}}
var CU=null;window.vofSupNov=function(L){if(!VE)return;CU=contar(L,function(x){return x.r['Técnico']||''});if(!VT){fNov.hidden=true;return}var T={};L.forEach(function(x){var t=x.r['Técnico']||'',q=n(t);if(q)(T[q]=T[q]||{t:t,c:0}).c++});filtro(fNov,contar(L,function(x){return x.r['Técnico']||''}),'Toca un nombre para ver solo las órdenes de sus técnicos. El número es cuántas tienen novedad.',T)};
window.vofSupSel=function(s,b){var lb=s.closest('label');if(!VE){lb.hidden=true;b.hidden=true;return}
 var L=window.vofSups?window.vofSups():[];if(SEL&&SEL!=='-'&&L.indexOf(SEL)<0)L=L.concat([SEL]);
 var h='<option value="">Supervisor: todos</option>'+L.map(function(x){return'<option value="'+esc(x)+'">'+esc(window.vofCorto?window.vofCorto(x):x)+(CU?' ('+CU(x)+')':'')+'</option>'}).join('')+((CU&&CU('-'))||SEL==='-'?'<option value="-">Sin supervisor'+(CU?' ('+CU('-')+')':'')+'</option>':'');
 if(s._h!==h){s._h=h;s.innerHTML=h}s.value=SEL;b.hidden=false;b.textContent=VT?'Ocultar técnicos':TEC?'Técnico: 1':'Ver técnicos';b.setAttribute('aria-expanded',VT);
 if(!s._ok){s._ok=1;s.onchange=function(){var v=s.value;if(v!==SEL)escoger(v||SEL)};b.onclick=function(){VT=!VT;if(!VT)TEC='';if(window.novPintar)window.novPintar()}}};
document.addEventListener('vofbrigadas',function(){if(window.novPintar)window.novPintar();if(SEL)aPro();if(!sec.hidden)pintar()});

/* ---------- Stock de técnico (24/12, Yair: legible hasta en el celular, por supervisor o por técnico, y exportar como foto) ---------- */
var CARP='15VtXoRfVCENQN6k5TAhoSV1iy3e-wlfZ';
var c2=document.createElement('style');c2.textContent=
 'html:has(#tStk:not([hidden])) #vofRango{display:none}#tStk{max-width:1500px;margin:0 auto}.skb{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:0 0 14px}'+
 '#tStk #skQ{flex:1 1 340px;min-width:0;height:52px;box-sizing:border-box;font-size:17px;padding:0 16px;border-radius:12px}'+
 '.sks{display:flex;border:1px solid var(--ln);border-radius:12px;overflow:hidden;height:52px}.sks button{border:0;background:transparent;color:inherit;font:600 15px inherit;font-family:inherit;padding:0 16px;cursor:pointer}.sks button[aria-pressed=true]{background:var(--ac);color:var(--skon,#fff)}#tStk button.skp,#skF button.skp{background:var(--ac)!important;color:var(--skon,#fff)!important;border-color:var(--ac)!important}'+
 '.skh{display:flex;gap:10px 14px;flex-wrap:wrap;align-items:center;margin:0 0 14px}.skh h2{font-size:24px;line-height:1.2;margin:0;font-weight:700}.skh p{margin:2px 0 0;font-size:14px;color:var(--mu)}.skh>div:first-child{flex:1 1 260px;min-width:0}'+
 '#tStk .skh button{height:46px;padding:0 18px;font-size:15px;border-radius:12px}'+
 '.skg{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}.skg button{display:flex;justify-content:space-between;align-items:center;gap:10px;text-align:left;min-height:72px;padding:12px 16px;border:1px solid var(--ln);border-radius:12px;background:var(--card);color:inherit;font-family:inherit;cursor:pointer}'+
 '.skg b{display:block;font-size:17px;line-height:1.25}.skg span span{display:block;font-size:14px;color:var(--mu);margin-top:3px}.skg button:hover{border-color:var(--ac)}'+
 '.skc{columns:380px;column-gap:14px}.skt{break-inside:avoid;margin:0 0 14px;border:1px solid var(--ln);border-radius:14px;background:var(--card);overflow:hidden}'+
 '.skt .skn{display:flex;align-items:center;gap:10px;padding:14px 16px 12px}.skt .skn div{flex:1;min-width:0}.skt h3{margin:0;font-size:18px;line-height:1.25;font-weight:700}.skt .skn p{margin:3px 0 0;font-size:14px;color:var(--mu)}'+
 '#tStk .skt .skn button{height:42px;padding:0 14px;font-size:14px;border-radius:10px;flex:none}'+
 '.skt ul{list-style:none;margin:0;padding:0}.skt li{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:10px 16px;border-top:1px solid var(--ln);font-size:15.5px;line-height:1.35}.skt li b{font-size:19px;font-variant-numeric:tabular-nums;flex:none}'+
 '.skt li small{display:block;font-size:13px;margin-top:1px}.skt li b{min-width:44px;text-align:center;padding:3px 8px;border-radius:8px;box-sizing:border-box}.skt li.nr b,.skl .nr{background:#c62828;color:#fff}.skt li.no b,.skl .no{background:#ffa726;color:#221300}.skt li.z{padding-top:6px;padding-bottom:6px;font-size:14px;color:var(--mu)}.skt li.z b{font-size:16px}'+
 '.skl{display:flex;flex-wrap:wrap;gap:6px 20px;margin:0 0 14px;font-size:14px}.skl span{display:flex;align-items:center;gap:8px}.skl i{width:18px;height:18px;border-radius:5px;flex:none}'+
 '#tStk #skBS{height:52px;padding:0 20px;font-size:15px;border-radius:12px}#skD{border:1px solid var(--ln);padding:0;border-radius:16px;background:var(--bg);color:var(--tx);width:min(860px,96vw);height:min(900px,92vh);max-height:none;overflow:hidden}#skD[open]{display:flex;flex-direction:column}#skD::backdrop{background:rgba(0,0,0,.6)}'+
 '.sdh{display:flex;justify-content:space-between;align-items:center;padding:14px 16px 10px}.sdh h2{margin:0;font-size:22px;font-weight:700}#skD button{height:44px;padding:0 16px;font-size:15px;border-radius:12px}#skD #skDq{margin:0 16px;height:54px;font-size:19px;padding:0 16px;border-radius:12px;box-sizing:border-box;flex:none}'+
 '.sdf{display:flex;gap:8px;overflow-x:auto;padding:12px 16px;flex:none}.sdf button{border:1px solid var(--ln);background:transparent;color:inherit;font-family:inherit;font-weight:600;white-space:nowrap;cursor:pointer}.sdf button[aria-pressed=true]{background:var(--ac);color:var(--skon,#fff);border-color:var(--ac)}'+
 '.sdr{overflow:auto;padding:0 16px 20px;flex:1}.sdc{border:1px solid var(--ln);border-radius:14px;background:var(--card);padding:14px 16px;margin:0 0 10px}.sdc h3{margin:0;font-size:21px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:.01em;overflow-wrap:anywhere}.sdc h3 mark{background:#ffe08a;color:#221300;border-radius:3px}'+
 '.sdc>div{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap}.sde{font-size:14px;font-weight:700;padding:4px 10px;border-radius:8px;border:1px solid var(--ln)}.sdc .m{margin:2px 0 0;font-size:14.5px;color:var(--mu)}.sdc p{margin:8px 0 0;font-size:15.5px;line-height:1.45}.sdc dl{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin:10px 0 0;font-size:15.5px}.sdc dt{color:var(--mu)}.sdc dd{margin:0;overflow-wrap:anywhere}'+
 '@media (max-width:760px){#skD{width:100vw;height:100dvh;max-width:none;border-radius:0;border:0}#tStk #skBS{flex:1 1 100%}}'+
 '#tStk button:focus-visible,#skD button:focus-visible{outline:3px solid var(--ac);outline-offset:2px}.skv{padding:26px 16px;text-align:center;color:var(--mu);font-size:16px}'+
 '#skF{border:0;padding:0;border-radius:16px;background:var(--card);color:var(--tx);width:min(1000px,94vw);max-height:92vh}#skF::backdrop{background:rgba(0,0,0,.6)}#skF .fi{max-height:calc(92vh - 78px);overflow:auto;background:#dfe5ec}#skF img{display:block;width:100%;height:auto}#skF img+img{margin-top:10px}'+
 '#skF .fb{display:flex;gap:8px;padding:14px}#skF .fb button{flex:1;height:50px;font-size:16px;border-radius:12px}'+
 '@media (max-width:760px){.skb{gap:8px}#tStk #skQ{flex:1 1 100%}.sks{flex:1}.sks button{flex:1;padding:0 8px}.skg{grid-template-columns:1fr 1fr;gap:8px}.skg button{padding:12px;min-height:76px}.skg b{font-size:15.5px}.skc{columns:auto}.skh>div:first-child{flex:1 1 100%}.skh{gap:10px 8px}.skh h2{font-size:22px}#tStk .skh button{flex:1 1 0;padding:0 8px;white-space:nowrap}}';
document.head.appendChild(c2);
var sec=document.createElement('section');sec.id='tStk';sec.hidden=true;var ref=$('tCri');ref.parentNode.insertBefore(sec,ref);
sec.innerHTML='<div class="skb"><input type="search" id="skQ" placeholder="Busca un técnico o un material" aria-label="Buscar un técnico o un material" autocomplete="off">'+
 '<div class="sks" role="group" aria-label="Forma de ver el stock" id="skS"><button type="button" data-ve="tec" aria-pressed="true">Por técnico</button><button type="button" data-ve="gen" aria-pressed="false">General</button></div><button type="button" class="b skp" id="skBS">Buscar serie</button></div><div id="skB"></div>'+
 '<dialog id="skF" aria-label="Foto del stock"><div class="fi"></div><div class="fb"><button type="button" class="b skp" data-f="c">Compartir</button><button type="button" class="b s" data-f="g">Guardar</button><button type="button" class="b s" data-f="x">Cerrar</button></div></dialog>'+
 '<dialog id="skD" aria-labelledby="skDt"><div class="sdh"><h2 id="skDt">Buscar serie</h2><button type="button" class="b s" data-x="1">Cerrar</button></div>'+
 '<input type="search" id="skDq" placeholder="Escribe la serie, una parte o el material" aria-label="Serie o parte de la serie" autocomplete="off" autocapitalize="characters" spellcheck="false"><div class="sdf" id="skDf" role="group" aria-label="Filtrar resultados"></div><div class="sdr" id="skDr" aria-live="polite"></div></dialog>';
var G=[],VER='tec',meta='',metaG='',mod='',info='',busy=false,re=0,VISTA=null;
function num(v){v=String(v==null?'':v).trim();if(v!==''&&isFinite(+v))return+v;v=v.replace(/\./g,'').replace(',','.');return v!==''&&isFinite(+v)?+v:null}
function fmt(x){return(Math.round(x*100)/100).toLocaleString('es-CO')}
function nom(t){return String(t).toLowerCase().replace(/(^|[\s.(-])(\S)/g,function(_,a,b){return a+b.toUpperCase()}).replace(/ (De|La|Los|Las|Del|Y) (?=\S)/g,function(x){return x.toLowerCase()}).replace(/ (De|La|Los|Las|Del|Y) (?=\S)/g,function(x){return x.toLowerCase()})}
/* filas del Excel -> [{t: técnico, m: [{d: material, q: cantidad}]}]. El encabezado es la fila que trae "Descripción" */
function leer(M){var ih=-1;M.some(function(r,i){if(r.some(function(c){return/^DESCRIPCI/.test(n(c))})){ih=i;return true}});if(ih<0)throw new Error('sin encabezado');
 var N=M[ih].map(n),cT=N.indexOf('TECNICO'),cD=N.findIndex(function(x){return/^DESCRIPCI/.test(x)}),cQ=N.indexOf('STOCK'),cR=N.indexOf('REFERENCIA'),cF=N.indexOf('FAMILIA');if(cQ<0)throw new Error('sin stock');
 var o={};M.slice(ih+1).forEach(function(r){var d=String(r[cD]==null?'':r[cD]).trim(),q=num(r[cQ]);if(!d||!q)return;var t=cT<0?'Todos los técnicos juntos':String(r[cT]).trim(),k=n(t),g=o[k]=o[k]||{t:t,k:k,o:{}},z=cR>=0?String(r[cR]):d;
  if(g.o[z])g.o[z].q+=q;else g.o[z]={z:z,d:d,q:q,f:cF>=0?String(r[cF]):''}});
 return Object.keys(o).sort().map(function(k){var g=o[k];return{t:g.t,k:k,m:Object.keys(g.o).map(function(z){return g.o[z]}).sort(function(a,b){return a.f.localeCompare(b.f,'es')||a.d.localeCompare(b.d,'es')})}})}
/* rojo = alcanza para 3 instalaciones completas o menos (un día de trabajo); naranja = para 4 a 6. Lo que gasta cada instalación lo
   calcula el robot con el consumo real (consumo_instalacion.json). Lo que casi nunca se usa (menos del 5 %) no lleva color. */
var GASTO={},ROJO=3,NAR=6;
function niv(x){var g=GASTO[x.z];if(x.q<0)return{c:'r',n:0};if(!g||g.pct<5||!g.u)return{c:'',n:null};var k=Math.floor(x.q/g.u);return{c:k<=ROJO?'r':k<=NAR?'o':'',n:k}}
function nivT(x){var v=niv(x);return x.q<0?'negativo en SIPREM':v.c&&x.q>0?(v.n?'alcanza para '+plural(v.n,'instalación','instalaciones'):'no alcanza para una instalación'):''}
/* a cada técnico se le ponen todos los materiales que maneja el grupo; los que no tiene van en 0 y de últimos */
function completar(L){var C={};G.forEach(function(g){g.m.forEach(function(x){C[x.z]=x})});var K=Object.keys(C).map(function(z){return C[z]}).sort(function(a,b){return a.f.localeCompare(b.f,'es')||a.d.localeCompare(b.d,'es')});
 return L.map(function(g){if(!g.m.length)return g;var h={};g.m.forEach(function(x){h[x.z]=1});var o=K.filter(function(x){return!h[x.z]}).map(function(x){return{d:x.d,f:x.f,z:x.z,q:0}});
  return{t:g.t,k:g.k,m:g.m.concat(o.filter(function(x){return niv(x).c}),o.filter(function(x){return!niv(x).c})),c:g.m.length}})}
function supDe(t){return(window.vofSup?window.vofSup(t):'')||''}
function sup(v){return v==='-'?'Sin supervisor':nom(v)}
/* técnicos de un supervisor: los que tienen material y los asignados que salen sin nada */
function deSup(v){var L=G.filter(function(g){return(supDe(g.t)||'-')===v}),ya={};L.forEach(function(g){ya[g.k]=1});
 if(v!=='-')(window.vofTecs?window.vofTecs():[]).forEach(function(x){if(x.s===v&&!ya[n(x.t)])L.push({t:x.t,k:n(x.t),m:[]})});
 return L.sort(function(a,b){return(a.m.length?0:1)-(b.m.length?0:1)||a.k.localeCompare(b.k)})}
function plural(c,a,b){return c+' '+(c===1?a:b)}
/* qué se ve ahora: {h: título, p: detalle, L: tarjetas, sup: hay supervisor escogido} o null = escoger supervisor */
function vista(){var V=vista0();if(V&&VER!=='gen'&&!V.mat)V.L=completar(V.L);return V}
function vista0(){var q=n($('skQ').value),W=q.split(' ').filter(Boolean),todas=function(x){return W.every(function(w){return x.indexOf(w)>=0})};
 var mat=function(L){return L.map(function(g){return{t:g.t,k:g.k,m:g.m.filter(function(x){return todas(n(x.d))})}}).filter(function(g){return g.m.length})};
 if(VER==='gen'){var X=q?mat(G):G;return{h:'Stock general',p:X.length?plural(X[0].m.length,'material','materiales'):'',L:X,gen:1}}
 if(q){var P=G.concat((window.vofTecs?window.vofTecs():[]).filter(function(x){var k=n(x.t);return!G.some(function(g){return g.k===k})}).map(function(x){return{t:x.t,k:n(x.t),m:[]}})).filter(function(g){return todas(g.k)});
  if(P.length)return P.length===1?{h:nom(P[0].t),p:'Supervisor: '+sup(supDe(P[0].t)||'-'),L:P,uno:1}:{h:'“'+$('skQ').value.trim()+'”',p:plural(P.length,'técnico','técnicos'),L:P};
  var B=mat(SEL?deSup(SEL):G),tt=B.reduce(function(a,g){return a+g.m.reduce(function(b,x){return b+x.q},0)},0),un={};B.forEach(function(g){g.m.forEach(function(x){un[x.d]=1})});
  return{h:'“'+$('skQ').value.trim()+'”',p:B.length?plural(B.length,'técnico lo tiene','técnicos lo tienen')+(Object.keys(un).length===1?', '+fmt(tt)+' en total':'')+(SEL?' (equipo de '+sup(SEL)+')':''):'',L:B,sup:!!SEL,mat:1}}
 if(SEL){var L=deSup(SEL);return{h:sup(SEL),p:plural(L.length,'técnico','técnicos')+(L.length&&L.every(function(g){return!g.m.length})?', ninguno con material en SIPREM':''),L:L,sup:1}}
 return null}
function tarjeta(g,i,V){return'<article class="skt"><div class="skn"><div><h3>'+esc(V.gen?g.t:nom(g.t))+'</h3><p>'+(g.m.length?plural(g.c||g.m.length,'material','materiales'):'No tiene material en SIPREM')+(V.gen||V.sup||V.uno?'':', '+esc(sup(supDe(g.t)||'-')))+'</p></div>'+
 (g.m.length&&V.L.length>1?'<button type="button" class="b s" data-foto="'+i+'" aria-label="Foto de '+esc(nom(g.t))+'">Foto</button>':'')+'</div>'+(g.m.length?'<ul>'+g.m.map(function(x){var v=V.gen?{c:''}:niv(x),t=V.gen?'':nivT(x);return'<li class="'+(v.c?'n'+v.c:'')+(x.q?'':' z')+'"><span>'+esc(x.d)+(t?'<small>'+t+'</small>':'')+'</span><b>'+fmt(x.q)+'</b></li>'}).join('')+'</ul>':'')+'</article>'}
function pintar(){if(!VE)return;var V=VISTA=vista(),h;
 [].forEach.call($('skS').children,function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-ve')===VER))});
 if(!G.length)h='<p class="skv">'+esc(info||'Cargando el stock…')+'</p>';
 else if(!V){var S=(window.vofSups?window.vofSups():[]).map(function(s){var L=deSup(s);return[s,L.length,L.filter(function(g){return g.m.length}).length]}).filter(function(x){return x[1]}),sn=deSup('-').length;if(sn)S.push(['-',sn,sn]);
  h='<div class="skh"><div><h2>Escoge un supervisor</h2><p>'+esc(info)+'</p></div></div><div class="skg">'+S.map(function(x){return'<button type="button" data-sk="'+esc(x[0])+'"><span><b>'+esc(sup(x[0]))+'</b><span>'+plural(x[1],'técnico','técnicos')+(x[2]?'':', sin material')+'</span></span></button>'}).join('')+'</div>'}
 else h='<div class="skh"><div><h2>'+esc(V.h)+'</h2><p>'+esc(V.p)+(V.p?'. ':'')+esc(info)+'</p></div>'+(V.sup?'<button type="button" class="b s" data-sk="">'+($('skQ').value.trim()?'Buscar en todos':'Cambiar')+'</button>':'')+
   (V.L.some(function(g){return g.m.length})?'<button type="button" class="b skp" data-foto="todo">Exportar foto</button><button type="button" class="b s" data-xl="1">Excel</button>':'')+'</div>'+
   (V.L.length&&!V.gen&&Object.keys(GASTO).length?'<p class="skl"><span><i class="nr"></i>Tiene poco: alcanza para '+ROJO+' instalaciones completas o menos</span><span><i class="no"></i>Se le está acabando: alcanza para '+(ROJO+1)+' a '+NAR+'</span></p>':'')+
   (V.L.length?'<div class="skc">'+V.L.map(function(g,i){return tarjeta(g,i,V)}).join('')+'</div>':'<p class="skv">No encontré ningún técnico ni material con ese nombre.</p>');
 var B=$('skB');if(B._h!==h){B._h=h;B.innerHTML=h}}
/* ---- foto: se dibuja aparte, en claro y con letra grande, para que se lea en WhatsApp ---- */
/* Yair (24/12): UNA sola foto; arriba solo el nombre y debajo los técnicos, todos del mismo tamaño y con letra grande.
   Con más de 9 técnicos se escogen las columnas que dejen la foto más cuadrada, porque WhatsApp la achica según su lado más largo. */
function dibujar(V,L){var F=getComputedStyle(document.body).fontFamily||'sans-serif',cv=document.createElement('canvas'),x=cv.getContext('2d'),CW=610,GA=18,MA=26,CAB=84;
 L=L.filter(function(g){return g.m.length});var solo=L.length===1;
 function partir(t,w){var o=[],l='';t.split(' ').forEach(function(p){var z=l?l+' '+p:p;if(x.measureText(z).width>w&&l){o.push(l);l=p}else l=z});o.push(l);return o}
 var T=L.map(function(g){x.font='800 28px '+F;var N=solo?[]:partir(nom(g.t),CW-36),S=!solo&&!V.sup?sup(supDe(g.t)||'-'):'';x.font='600 21px '+F;
  R=g.m.map(function(m){var z=!m.q;x.font=z?'500 18px '+F:'600 21px '+F;var l=partir(m.d,CW-100);return{l:l,q:fmt(m.q),z:z,c:V.gen?'':niv(m).c,a:z?l.length*21+9:l.length*25+15}}),hc=solo?0:N.length*33+18+(S?26:0);return{N:N,S:S,R:R,hc:hc,al:hc+R.reduce(function(a,r){return a+r.a},0)+2}});
 /* cuadrícula pareja: 4 técnicos de 2 en 2, 9 de 3 en 3… En cada fila todas las tarjetas quedan del mismo alto */
 var N0=T.length,FIJA=[0,1,2,3,2,3,3,4,4,3][N0],mejor=null;
 for(var nc=FIJA||3;nc<=(FIJA||Math.min(N0,7));nc++){var y0=0,ys=[],hs=[];for(var f=0;f<N0;f+=nc){var hf=Math.max.apply(null,T.slice(f,f+nc).map(function(t){return t.al}));ys.push(y0);hs.push(hf);y0+=hf+GA}
  var w=MA*2+nc*CW+(nc-1)*GA,a=CAB+y0-GA+MA,m=Math.max(w,a)*(1+.04*(Math.ceil(N0/nc)*nc-N0));if(!mejor||m<mejor.m)mejor={m:m,w:w,a:a,nc:nc,ys:ys,hs:hs}}
 T.forEach(function(t,i){var f=Math.floor(i/mejor.nc);t.c=i%mejor.nc;t.y=mejor.ys[f];t.al=mejor.hs[f]});
 x.font='800 46px '+F;var tit=partir(V.h,mejor.w-MA*2),mas=(tit.length-1)*52,W=mejor.w,A=mejor.a+mas,es=Math.min(2,Math.sqrt(15e6/(W*A)));
 cv.width=Math.round(W*es);cv.height=Math.round(A*es);x.scale(es,es);x.fillStyle='#e4eaf0';x.fillRect(0,0,W,A);x.fillStyle='#0b1a27';x.font='800 46px '+F;tit.forEach(function(l,i){x.fillText(l,MA,MA+38+i*52)});
 T.forEach(function(t){var X=MA+t.c*(CW+GA),Y=CAB+mas+t.y;x.save();x.beginPath();if(x.roundRect)x.roundRect(X,Y,CW,t.al,12);else x.rect(X,Y,CW,t.al);x.fillStyle='#fff';x.fill();x.clip();
  if(t.hc){x.fillStyle='#123a5c';x.fillRect(X,Y,CW,t.hc);x.fillStyle='#fff';x.font='800 28px '+F;t.N.forEach(function(l,i){x.fillText(l,X+18,Y+36+i*33)});if(t.S){x.fillStyle='#d5e4f0';x.font='600 19px '+F;x.fillText('Supervisor: '+t.S,X+18,Y+t.N.length*33+30)}}
  var y=Y+t.hc;t.R.forEach(function(r,k){if(k%2){x.fillStyle='#eef3f7';x.fillRect(X,y,CW,r.a)}x.fillStyle=r.z?'#4b5b69':'#0b1a27';x.font=r.z?'500 18px '+F:'600 21px '+F;r.l.forEach(function(l,i){x.fillText(l,X+18,y+(r.z?21+i*21:27+i*25))});
   x.font='800 '+(r.z?20:28)+'px '+F;var aw=Math.max(x.measureText(r.q).width+18,r.z?40:52),ah=Math.min(r.a-5,34);if(r.c){x.fillStyle=r.c==='r'?'#c62828':'#ffa726';x.beginPath();if(x.roundRect)x.roundRect(X+CW-10-aw,y+(r.a-ah)/2,aw,ah,7);else x.rect(X+CW-10-aw,y+(r.a-ah)/2,aw,ah);x.fill();x.fillStyle=r.c==='r'?'#fff':'#221300'}x.textAlign='center';x.fillText(r.q,X+CW-10-aw/2,y+r.a/2+(r.z?7:10));x.textAlign='left';y+=r.a});x.restore();
  x.strokeStyle='#b9c6d2';x.lineWidth=1.5;x.beginPath();if(x.roundRect)x.roundRect(X,Y,CW,t.al,12);else x.rect(X,Y,CW,t.al);x.stroke()});
 return[cv]}
var FOTOS=[],URLS=[];
async function foto(V,L){if(L.length>40){toast('Son muchos técnicos para una foto. Escoge un supervisor o busca un técnico.',true);return}
 try{if(document.fonts&&document.fonts.ready)await document.fonts.ready;var C=dibujar(V,L),bs=[];for(var i=0;i<C.length;i++){bs.push(await new Promise(function(ok){C[i].toBlob(ok,'image/png')}));C[i].width=0}
  if(bs.some(function(b){return!b}))throw 0;var viejas=URLS;setTimeout(function(){viejas.forEach(function(u){URL.revokeObjectURL(u)})},60000);URLS=bs.map(function(b){return URL.createObjectURL(b)});
  var bn='stock '+n(V.h).toLowerCase().replace(/[^a-z0-9 ]/g,'').trim();FOTOS=bs.map(function(b,i){return new File([b],bn+(bs.length>1?' '+(i+1):'')+'.png',{type:'image/png'})});
  var d=$('skF'),cs=false;try{cs=!!(navigator.canShare&&navigator.canShare({files:FOTOS}))}catch(e){}d.querySelector('[data-f=c]').hidden=!cs;var g=d.querySelector('[data-f=g]');g.classList.toggle('skp',!cs);g.textContent=bs.length>1?'Guardar '+bs.length+' fotos':'Guardar';
  d.querySelector('.fi').innerHTML=URLS.map(function(u,i){return'<img alt="Foto '+(i+1)+' del stock de '+esc(V.h)+'" src="'+u+'">'}).join('');await Promise.all([].map.call(d.querySelectorAll('img'),function(m){return m.decode?m.decode().catch(function(){}):0}));d.showModal();d.querySelector('.fi').scrollTop=0}catch(e){toast('No se pudo hacer la foto. Intenta otra vez.',true)}}
$('skF').addEventListener('click',function(e){var b=e.target.closest('[data-f]');if(!b){if(e.target===this)this.close();return}var f=b.getAttribute('data-f');
 if(f==='x')this.close();else if(f==='c')navigator.share({files:FOTOS}).catch(function(x){if(x&&x.name!=='AbortError')toast('No se pudo compartir. Usa Guardar.',true)});
 else{var ns=FOTOS.map(function(x){return x.name});URLS.forEach(function(u,i){setTimeout(function(){var a=document.createElement('a');a.href=u;a.download=ns[i];document.body.appendChild(a);a.click();a.remove()},i*400)});toast(URLS.length>1?'Se guardan '+URLS.length+' fotos en Descargas':'Foto guardada en Descargas')}});
$('skB').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-sk')){var v=b.getAttribute('data-sk');if(v)$('skQ').value='';if(v!==SEL)escoger(v||SEL);else pintar();scrollTo(0,0);return}
 if(b.hasAttribute('data-foto')){var i=b.getAttribute('data-foto'),V=VISTA;if(i==='todo')foto(Object.assign({det:V.p},V),V.L);else{var g=V.L[+i];foto({h:nom(g.t),sup:1,det:'Supervisor: '+sup(supDe(g.t)||'-')},[g])}return}
 if(b.hasAttribute('data-xl')){var A=VER==='gen'?[['Material','Stock']]:[['Supervisor','Técnico','Material','Stock','Alcanza para (instalaciones)','Aviso']];VISTA.L.forEach(function(g){g.m.forEach(function(x){A.push(VER==='gen'?[x.d,x.q]:[supDe(g.t)||'Sin supervisor',g.t,x.d,x.q,niv(x).n===null?'':niv(x).n,{r:'Tiene poco',o:'Se le está acabando'}[niv(x).c]||''])})});
  var ws=XLSX.utils.aoa_to_sheet(A);ws['!cols']=VER==='gen'?[{wch:46},{wch:10}]:[{wch:26},{wch:36},{wch:46},{wch:10},{wch:26},{wch:20}];var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Stock');XLSX.writeFile(wb,'stock_tecnicos.xlsx')}});
async function cargar(){if(busy||!VE)return;if(!X.mcp()||typeof XLSX==='undefined'){if(re++<120)setTimeout(cargar,1000);else{info='No hay conexión con los datos. Recarga la página.';pintar()}return}re=0;busy=true;var pide=VER;
 try{var l=await X.drLista(CARP),de=function(x){return l.filter(function(f){return x.test(f.title||'')}).sort(function(a,b){return String(b.modifiedTime).localeCompare(String(a.modifiedTime))})[0]};
  var f=de(pide==='gen'?/^stock_tecnicos\.(xlsx?|csv)$/i:/^stock_por_tecnico\.xlsx$/i);
  var fg=de(/^consumo_instalacion\.json$/i);if(fg&&fg.id+fg.modifiedTime!==metaG)try{GASTO=JSON.parse(new TextDecoder().decode(await X.drBytes(fg.id,[]))).m||{};metaG=fg.id+fg.modifiedTime}catch(e){}
  if(!f){G=[];meta='';info=pide==='gen'?'Todavía no ha llegado el stock general.':'Todavía no ha llegado el stock por técnico. El robot lo baja en la próxima corrida.'}
  else if(f.id+f.modifiedTime!==meta){var u=await X.drBytes(f.id,[]),wb=XLSX.read(u,{type:'array'});G=leer(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:''}));meta=f.id+f.modifiedTime;mod=f.modifiedTime;
   info='SIPREM, '+new Date(mod).toLocaleString('es-CO',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}
 }catch(e){if(!G.length)info='No se pudo leer el stock. Se vuelve a intentar en un momento.'}busy=false;pintar();if(pide!==VER)cargar()}
$('skS').onclick=function(e){var b=e.target.closest('[data-ve]');if(!b||b.getAttribute('data-ve')===VER)return;VER=b.getAttribute('data-ve');G=[];meta='';info='';pintar();cargar()};
var tq;$('skQ').oninput=function(){clearTimeout(tq);tq=setTimeout(pintar,150)};
/* ---------- buscar serie: series.json.gz lo arma el robot (series.py). Se baja al abrir el buscador por primera vez ---------- */
var SE=null,seId='',seOc=null,EST={I:'Instalada',T:'La tiene un técnico',B:'En bodega',E:'Encontrada en una visita'},seF='',seN=30;
async function seBajar(){var l=await X.drLista(CARP),f=l.filter(function(x){return/^series\.json\.gz$/i.test(x.title||'')}).sort(function(a,b){return String(b.modifiedTime).localeCompare(String(a.modifiedTime))})[0];
 var fa=l.filter(function(x){return/^series_antes\.json\.gz$/i.test(x.title||'')})[0];if(!f)throw new Error('falta');SV=fa||null;if(SE&&seId===f.id+f.modifiedTime)return;var j=await seLeer(f);SE=j;seId=f.id+f.modifiedTime;SVl=0}
/* lo instalado antes del acumulado de mano de obra viene en otro archivo: se baja solo cuando se pide */
var SV=null,SVl=0;
async function seViejas(){var j=await seLeer(SV),m=SE.mat.length,t=SE.tec.length,b=SE.bar.length;SE.mat=SE.mat.concat(j.mat);SE.tec=SE.tec.concat(j.tec);SE.bar=SE.bar.concat(j.bar);
 Object.keys(j.o).forEach(function(k){if(SE.o[k])return;var o=j.o[k];if(o[2]>=0)o[2]+=b;if(o[4]>=0)o[4]+=t;SE.o[k]=o});j.s.forEach(function(x,i){x[1]+=m;SE.s.push(x);SE.k.push(j.k[i])});SE.desde=j.desde;SVl=2}
async function seLeer(f){var u=await X.drBytes(f.id,[]),j=JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
 j.k=j.s.map(function(x){return n(x[0]).replace(/[^A-Z0-9]/g,'')});return j}
function seFecha(x){var m=/^(\d{4})-(\d\d)-(\d\d)/.exec(x||'');return m?new Date(+m[1],m[2]-1,+m[3]).toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long',year:'numeric'}):''}
function seMarca(s,q){var i=0,j=0,a=-1,b=-1,t=n(s),p=t.replace(/[^A-Z0-9]/g,'').indexOf(q);if(p<0||t.length!==s.length)return esc(s);for(;i<s.length;i++){if(!/[A-Z0-9]/.test(t[i]))continue;if(j===p)a=i;if(j===p+q.length-1){b=i;break}j++}return esc(s.slice(0,a))+'<mark>'+esc(s.slice(a,b+1))+'</mark>'+esc(s.slice(b+1))}
/* ---------- histórico (27/12, Yair): lo de antes del acumulado, por años (historico.py). De cada año se baja la lista de series como un solo
   texto (serie|material|estado|orden) y los detalles de la orden solo cuando se van a ver, así el celular no carga todo ---------- */
var HI={e:0,Y:[],P:150,D:{},R:{}},HD='RESULTADO/stock/historico/';
async function hiGz(ruta){var u=new Uint8Array(await(await window.vofSrvGet(HD+ruta)).arrayBuffer());
 return JSON.parse(u[0]===31&&u[1]===139?await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text():new TextDecoder().decode(u))}
async function hiBajar(){if(HI.e||!window.vofSrvGet)return;HI.e=1;sePintar();
 try{var x=await(await window.vofSrvGet(HD+'indice.json')).json();HI.P=x.p;HI.T=x.anos;
  for(var i=0;i<x.anos.length;i++){var a=x.anos[i],g=await hiGz(a.d+'/series.json.gz');HI.Y.push({a:a,mat:g.mat,s:g.s,k:g.s.toUpperCase()});sePintar()}HI.e=2;sePintar()}
 catch(e){HI.e=0;if(!HI.Y.length&&/404/.test(e&&e.message||'')){HI.e=3;if(SV&&!SVl){SVl=1;sePintar();seViejas().catch(function(){SVl=0}).then(sePintar)}}else{HI.Y=[];HI.err=1;sePintar()}}}
function hiDet(a,o){var k=a.d+'/'+(Math.abs(+o)%HI.P);if(!HI.D[k])HI.D[k]=hiGz(k+'.json.gz').then(function(j){HI.R[k]=j;return j}).catch(function(e){delete HI.D[k];throw e});return HI.D[k]}
function hiYa(a,o){var j=HI.R[a.d+'/'+(Math.abs(+o)%HI.P)];return j&&j[o]}
/* ¿lo que se escribió es el nombre de un material? (bolsa, sello, medidor…) */
function seMats(L,t){var m={},h=0;if(/^[A-Z ]{4,}$/.test(t))L.forEach(function(x,i){if(n(x).toUpperCase().indexOf(t)>=0){m[i]=1;h=1}});return h?m:null}
var TOPE=1500;
function seBusca(q,t){var o=[],c={},g={},pon=function(z,m,e,r,y){c[e]=(c[e]||0)+1;var k=z.length<=t.length+3?n(z).replace(/[^A-Z0-9]/g,''):z.toUpperCase(),p=k===q?0:k.indexOf(q)===0?1:2;if(p){g[e]=(g[e]||0)+1;if(g[e]>TOPE)return}o.push({z:z,m:m,e:e,r:r,y:y,p:p,i:o.length})};
 var M=seMats(SE.mat,t),i;for(i=0;i<SE.k.length;i++){var x=SE.s[i];if(SE.k[i].indexOf(q)>=0||M&&M[x[1]])pon(x[0],SE.mat[x[1]]||'',x[2],x[3],null)}
 HI.Y.forEach(function(Y){var K=Y.k,S=Y.s,F=function(a,b){var l=S.slice(a,b).split('|');pon(l[0],Y.mat[+l[1]]||'',l[2],l[3],Y.a)},M=seMats(Y.mat,t),a,b,p,h=-2;
  if(M){for(a=0;a<K.length;a=b+1){b=K.indexOf('\n',a);if(b<0)b=K.length;p=K.indexOf('|',a);if(h!==-1&&h<a)h=K.indexOf(q,a);if(M[+K.slice(p+1,K.indexOf('|',p+1))]||h>=0&&h<p)F(a,b)}return}
  var Q=t.replace(/ /g,'');[q].concat(Q!==q&&Q.length>2?[Q]:[]).forEach(function(w){for(p=K.indexOf(w);p>=0;p=K.indexOf(w,b)){a=K.lastIndexOf('\n',p)+1;b=K.indexOf('\n',p);if(b<0)b=K.length;if(K.lastIndexOf('|',p)<a&&p+w.length<=K.indexOf('|',a))F(a,b)}})});
 var ord={I:0,T:1,B:2,E:3};o.sort(function(a,b){return a.p-b.p||ord[a.e]-ord[b.e]||(a.y?+a.y.a:9999)*-1+(b.y?+b.y.a:9999)||(a.z<b.z?-1:a.z>b.z?1:a.i-b.i)});return{L:o,c:c}}
function seOrden(r,f,dir,bar,nic,tec,tra,mat,q){var d=[['Orden',r]];if(f)d.push(['Día',seFecha(f)]);if(dir)d.push(['Dirección',dir]);if(bar)d.push(['Barrio',nom(bar)]);if(nic)d.push(['NIC',nic]);if(tec)d.push(['Técnico',nom(tec)]);if(tra)d.push(['Trabajo',tra.charAt(0)+tra.slice(1).toLowerCase()]);if(mat)d.push(['Material instalado',mat]);
 return'<dl>'+d.map(function(y){return'<dt>'+y[0]+'</dt><dd>'+esc(y[1])+'</dd>'}).join('')+'</dl>'+(q?'<p><b>Qué pasó:</b> '+esc(q)+'</p>':dir?'':'<p class="mu">SIPREM no dio la dirección de esta orden.</p>')}
function hiHtml(x){var o=hiYa(x.y,x.r);return o?seOrden(x.r,o[0],o[1],o[2],o[3],o[4],o[5],o[7],o[6]):''}
function seFila(x,q){var e=x.e,h='';
 if(x.y)h='<div data-hi="'+x.y.d+'|'+x.r+'">'+(hiHtml(x)||'<p class="mu">Orden '+x.r+'. Cargando qué se hizo…</p>')+'</div>';
 else if(e==='T'){var t=SE.tec[x.r]||'Sin nombre';h='<p><b>'+esc(nom(t))+'</b> la tiene y todavía no la ha instalado. '+(supDe(t)?'Supervisor: '+esc(sup(supDe(t))):'No tiene supervisor asignado')+'.</p>'}
 else if(e==='B')h='<p>Está en la bodega principal, sin entregar a ningún técnico.</p>';
 else{var o=SE.o[x.r];if(o)h=seOrden(x.r,o[0],o[1],o[2]>=0?SE.bar[o[2]]:'',o[3],o[4]>=0?SE.tec[o[4]]:'',o[5],'',o[6])}
 return'<article class="sdc"><div><div><h3>'+seMarca(x.z,q)+'</h3><p class="m">'+esc(x.m)+'</p></div><span class="sde">'+EST[e]+'</span></div>'+h+'</article>'}
/* los detalles que falten de lo que está en pantalla */
function hiTraer(V){V.forEach(function(x){if(x.y&&!hiYa(x.y,x.r))hiDet(x.y,x.r).then(function(){return hiHtml(x)||'<p class="mu">Orden '+x.r+'.</p>'},function(){return'<p class="mu">Orden '+x.r+'. No se pudo cargar el detalle; vuelve a buscar.</p>'}).then(function(h){
  [].forEach.call($('skDr').querySelectorAll('[data-hi="'+x.y.d+'|'+x.r+'"]'),function(d){d.innerHTML=h})})})}
function mesTx(m){return new Date(m+'-15T12:00').toLocaleDateString('es-CO',{month:'long',year:'numeric'})}
function hiPie(){return HI.e===1?'<p class="skv">Buscando también en los años anteriores…</p>':HI.err&&!HI.e?'<button type="button" class="b s" data-hr="1" style="width:100%;margin-top:8px">No cargaron los años anteriores. Intentar otra vez</button>':''}
function sePintar(){var R=$('skDr'),t=n($('skDq').value).toUpperCase().trim(),q=t.replace(/[^A-Z0-9]/g,'');if(!SE){$('skDf').innerHTML='';return}
 if(q.length<3){$('skDf').innerHTML='';var tot=SE.s.length,de=SE.desde?SE.desde.slice(0,7):'';HI.Y.forEach(function(Y){tot+=Y.a.n;if(!de||Y.a.de<de)de=Y.a.de});
  R.innerHTML='<p class="skv">Escribe por lo menos 3 números o letras de la serie, o el material: bolsa, sello, medidor. Hay '+tot.toLocaleString('es-CO')+' series'+(de?' desde '+mesTx(de):'')+', actualizadas el '+new Date(SE.t).toLocaleString('es-CO',{day:'numeric',month:'long',hour:'numeric',minute:'2-digit'}).replace(/\.$/,'')+'.</p>'+hiPie();return}
 var B=seBusca(q,t),c=B.c,tt=0;Object.keys(c).forEach(function(e){tt+=c[e]});if(seF&&!c[seF])seF='';
 $('skDf').innerHTML=tt?[['','Todas',tt]].concat(['I','T','B','E'].filter(function(e){return c[e]}).map(function(e){return[e,{I:'Instaladas',T:'Con técnicos',B:'En bodega',E:'Encontradas'}[e],c[e]]})).map(function(x){return'<button type="button" data-e="'+x[0]+'" aria-pressed="'+(seF===x[0])+'">'+x[1]+' '+x[2].toLocaleString('es-CO')+'</button>'}).join(''):'';
 var V=seF?B.L.filter(function(x){return x.e===seF}):B.L,W=V.slice(0,seN);
 R.innerHTML=(V.length?W.map(function(x){return seFila(x,q)}).join('')+(V.length>seN?'<button type="button" class="b s" data-mas="1">Ver más</button>':(seF?c[seF]:tt)>V.length?'<p class="skv">Son muchas. Escribe más números para encontrar la que buscas.</p>':''):HI.e===1?'':'<p class="skv">Ninguna serie tiene '+esc($('skDq').value.trim())+'. Revisa el número o escribe solo una parte.</p>')+hiPie()+
  (SV&&SVl===1?'<p class="skv">Buscando en meses anteriores…</p>':'');hiTraer(W)}
$('skBS').onclick=async function(){var d=$('skD');d.showModal();$('skDq').focus();if(!SE)$('skDr').innerHTML='<p class="skv">Cargando las series…</p>';sePintar();
 try{await(seOc=seOc||seBajar());sePintar();hiBajar()}catch(e){if(!SE)$('skDr').innerHTML='<p class="skv">'+(e&&e.message==='falta'?'Las series todavía no han llegado. El robot las baja en la próxima corrida.':'No se pudieron cargar las series. Cierra y vuelve a abrir el buscador.')+'</p>'}seOc=null};
var tse;$('skDq').oninput=function(){clearTimeout(tse);tse=setTimeout(function(){seN=30;$('skDr').scrollTop=0;sePintar()},220)};
$('skD').addEventListener('click',function(e){var b=e.target.closest('button');if(!b){if(e.target===this)this.close();return}if(b.hasAttribute('data-x'))this.close();else if(b.hasAttribute('data-e')){seF=b.getAttribute('data-e');seN=30;sePintar();$('skDr').scrollTop=0}else if(b.hasAttribute('data-hr')){HI.err=0;hiBajar()}else if(b.hasAttribute('data-mas')){seN+=30;var y=$('skDr').scrollTop;sePintar();$('skDr').scrollTop=y}});
var t0=null;window.stkMostrar=function(){pintar();cargar();clearInterval(t0);t0=setInterval(function(){if(!sec.hidden&&!document.hidden)cargar()},5*60*1000)};
if(window.novPintar)window.novPintar();if(SEL)setTimeout(aPro,0);
})();
