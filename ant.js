/* VOF Órdenes – pestaña ANTIGÜEDAD (26/12, Yair): tabla dinámica de las PQR abiertas en SIPREM (Administrar Órdenes > Descargar Consolidado).
   A la derecha se arma: qué va en filas, columnas, filtros y valores. Al tocar un número se ve qué órdenes son.
   Los datos vienen de RESULTADO/vivo/antiguedad.json (consolidado.py), detrás de la clave. */
(function(){
var X=window.VOFX;if(!X)return;var $=X.$,esc=X.esc,toast=X.toast;
var PA='Por asignar';
/* campos: nombre, cómo se saca de la orden */
var C={br:['Brigada',function(r){return r.t?brig(r.t)||'Sin brigada':PA}],te:['Técnico',function(r){return r.t||PA}],su:['Supervisor',function(r){return r.t?(window.vofSup&&window.vofSup(r.t))||'Sin supervisor':PA}],
 an:['Antigüedad en días',function(r){return r.a}],ra:['Rango de antigüedad',function(r){var a=r.a;return a==null?'Sin dato':a<3?'0 a 2 días':a<6?'3 a 5 días':a<11?'6 a 10 días':a<16?'11 a 15 días':a<31?'16 a 30 días':'Más de 30 días'}],
 to:['Tipo de orden',function(r){return r.to}],es:['Estado',function(r){return r.es}],as:['Asignación',function(r){return r.t?'Con técnico':PA}],mu:['Municipio',function(r){return r.mu}],zo:['Zona',function(r){return r.zo}],
 lo:['Barrio',function(r){return r.lo}],ta:['Estrato o tarifa',function(r){return r.ta}],ss:['Estado del servicio',function(r){return r.ss}]};
var VAL={n:'Cantidad de órdenes',x:'La más vieja (días)',p:'Promedio de días',q:'% del total'};
var RAN=['0 a 2 días','3 a 5 días','6 a 10 días','11 a 15 días','16 a 30 días','Más de 30 días','Sin dato'];
var BR={E:'Para cerrar por escritorio'};
function limpio(v){return v==null||v===''?'(vacío)':v}
function brig(t){return(window.vofBrigNom&&window.vofBrigNom(t))||(function(b){return{L:'Liviana',P:'Pesada',M:'Minicanasta',E:BR.E}[b]||''})((J&&J.brig||{})[t])}
function base(){return{f:['br','te'],c:['an'],l:[],s:{},v:'n',r:2,o:'a'}}
var V=base(),CER={},J=null,D=[],leyendo=false,VT=0,CEL={},ED=true;
try{var g=JSON.parse(localStorage.getItem('vof_ant')||'null');if(g&&Array.isArray(g.f)&&Array.isArray(g.c)&&Array.isArray(g.l)){['f','c','l'].forEach(function(z){g[z]=g[z].filter(function(k){return C[k]})});V=Object.assign(base(),g);V.s=V.s||{}}}catch(e){}
function guarda(){try{localStorage.setItem('vof_ant',JSON.stringify(V))}catch(e){}}

var sec=document.createElement('section');sec.id='tAnt';sec.hidden=true;var ref=$('tCri');ref.parentNode.insertBefore(sec,ref);
sec.innerHTML='<div class="anh"><div><h2>Antigüedad de las PQR</h2><p class="mu" id="anI" role="status">Cargando…</p></div><button class="b" type="button" id="anE" aria-expanded="true" aria-controls="anP">Ocultar editor</button><button class="b" type="button" id="anX">Excel</button></div>'+
 '<div class="ant" id="anT" role="group" aria-label="Tipo de orden"></div><div class="ang" id="anG"><div class="anw" id="anW"><table id="anB"></table></div><aside id="anP" aria-label="Editor de la tabla"></aside></div>'+
 '<dialog id="anD" aria-labelledby="anDt"><div class="anc"><div><h3 id="anDt"></h3><p class="mu" id="anDs"></p></div><button class="b" type="button" data-x="1">Cerrar</button></div><div class="and" id="anDl"></div></dialog>';
var st=document.createElement('style');st.textContent='#tAnt{max-width:1900px;margin:0 auto}.anh{display:flex;align-items:center;gap:8px;margin:0 0 10px}.anh>div{flex:1;min-width:0}.anh h2{margin:0;font-size:20px;letter-spacing:0;text-transform:none}.anh p{margin:2px 0 0;font-size:13px}#tAnt .b{height:38px;padding:0 15px;font-weight:600;font-size:13.5px;cursor:pointer}'+
 '.ant{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}html.glass .ant button{font:500 13px inherit;font-family:inherit;color:var(--tx);background:var(--card);border:1px solid var(--ln);border-radius:10px;padding:7px 12px;cursor:pointer}.ant button b{font-variant-numeric:tabular-nums;margin-left:4px}html.glass .ant button[aria-pressed=true]{border-color:var(--ac);box-shadow:inset 0 0 0 1px var(--ac);color:var(--ac)}'+
 '.ang{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:14px;align-items:start}.ang.sin{grid-template-columns:minmax(0,1fr)}.ang.sin #anP{display:none}'+
 '.anw{overflow:auto;width:max-content;max-width:100%;box-sizing:border-box;max-height:calc(100vh - 190px);background:var(--card);border:1px solid var(--ln);border-radius:12px}#anB{border-collapse:separate;border-spacing:0;width:auto;min-width:min(100%,620px);font-size:14px;font-variant-numeric:tabular-nums}'+
 'html.glass #anB th,html.glass #anB td{padding:0 10px;height:32px;border:0!important;border-right:1px solid var(--ln)!important;border-bottom:1px solid var(--ln)!important;text-align:center;vertical-align:middle!important;white-space:nowrap;letter-spacing:0!important;text-transform:none!important}'+
 'html.glass #anB thead th{background:#0b2a63!important;color:#fff!important;font-size:14px!important;font-weight:700;position:sticky;top:0;z-index:3}html.glass #anB thead tr:nth-child(2) th{top:33px}html.glass #anB thead tr:nth-child(3) th{top:66px}'+
 'html.glass #anB tbody th{background:var(--card)!important;color:var(--tx)!important;font-size:14px!important;font-weight:400;text-align:left;position:sticky;left:0;z-index:2;min-width:220px}html.glass #anB thead th:first-child{left:0;z-index:4;text-align:left}'+
 'html.glass #anB tr.gr th,html.glass #anB tr.gr td,html.glass #anB tr.gr td.tt{background:color-mix(in srgb,#4472c4 34%,var(--card))!important;font-weight:700}html.glass #anB tr.to th,html.glass #anB tr.to td,html.glass #anB tr.to td.tt{background:#0b2a63!important;color:#fff!important;font-weight:700;position:sticky;bottom:0;z-index:3}html.glass #anB tr.to th{z-index:4}html.glass #anB tr.to td.rj{background:#e00b0b!important}'+
 'html.glass #anB td.tt{position:sticky;right:0;z-index:1;background:var(--card)!important;font-weight:700;border-left:1px solid var(--ln)!important}html.glass #anB thead th.tt{right:0;z-index:4}html.glass #anB tr.to td.tt{z-index:4}html.glass #anB button{all:unset;box-sizing:border-box;cursor:pointer;color:inherit;font:inherit}#anB td button{display:block;width:calc(100% + 20px);margin:0 -10px;line-height:32px;min-width:38px;text-align:center}#anB td button:hover{box-shadow:inset 0 0 0 2px var(--ac)}#anB tr.to td button:hover{box-shadow:inset 0 0 0 2px #fff}html.glass #anB button:focus-visible{outline:3px solid var(--ac);outline-offset:-3px}'+
 'html.glass #anB button.mm{display:inline-grid!important;place-items:center;width:18px!important;height:18px;margin-right:7px;border:1px solid currentColor!important;border-radius:4px;line-height:1;vertical-align:-3px;font-weight:700;font-size:13px}#anB .hj{width:25px;display:inline-block}'+
 '#anP{background:var(--card);border:1px solid var(--ln);border-radius:12px;padding:14px;position:sticky;top:80px;max-height:calc(100vh - 110px);overflow:auto;box-sizing:border-box}#anP h3{margin:0;font-size:15px;letter-spacing:0;text-transform:none}#anP p{margin:3px 0 10px;font-size:12.5px;color:var(--mu)}#anP h4{margin:0 0 5px;font-size:12.5px;font-weight:600;color:var(--mu);letter-spacing:0;text-transform:none}'+
 '.anz{border:1px dashed color-mix(in srgb,var(--mu) 55%,transparent);border-radius:10px;padding:8px;margin:0 0 9px;min-height:36px}.anz.sb{border:1px solid var(--ac);background:color-mix(in srgb,var(--ac) 9%,transparent)}.anz>i{font-style:normal;font-size:12.5px;color:var(--mu)}'+
 '.anf{display:flex;flex-wrap:wrap;gap:5px}html.glass .ank{display:flex;align-items:center;justify-content:space-between;gap:6px;font:500 13px inherit;font-family:inherit;color:var(--tx);background:color-mix(in srgb,var(--ac) 11%,var(--card));border:1px solid color-mix(in srgb,var(--ac) 32%,transparent);border-radius:8px;padding:6px 9px;cursor:grab;text-align:left}.anz>.ank{width:100%;box-sizing:border-box}.anz>.ank+.ank,.anz>.anm+.ank{margin-top:5px}html.glass .anf .ank{background:transparent;border-color:var(--ln)}.ank small{color:var(--mu);font-size:11.5px;font-weight:400}.ank:focus-visible,.anm button:focus-visible,.ant button:focus-visible{outline:3px solid var(--ac);outline-offset:1px}'+
 '.anm{display:flex;flex-wrap:wrap;gap:4px;padding:6px 0 2px;width:100%}html.glass .anm button{font:500 12.5px inherit;font-family:inherit;color:var(--tx);background:transparent;border:1px solid var(--ln);border-radius:7px;padding:5px 8px;cursor:pointer}.anm .lv{width:100%;max-height:190px;overflow:auto;border:1px solid var(--ln);border-radius:8px;padding:5px 8px;font-size:13px}.anm .lv label{display:flex;gap:7px;align-items:center;padding:3px 0;cursor:pointer}.anm .lv span{flex:1}.anm .lv b{font-weight:500;color:var(--mu)}'+
 '#anP select,#anP input[type=number]{width:100%;box-sizing:border-box;height:36px;padding:0 9px;font:inherit;font-size:13.5px}.ano{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:2px 0 10px}.ano label{font-size:12.5px;color:var(--mu)}#anP>.b{width:100%}'+
 '#anD{border:1px solid var(--ln);border-radius:14px;background:var(--card);color:var(--tx);width:min(1180px,95vw);max-height:88vh;padding:0;overflow:hidden}#anD[open]{display:flex;flex-direction:column}#anD::backdrop{background:rgba(8,14,26,.6)}.anc{display:flex;gap:12px;align-items:flex-start;padding:15px 18px;border-bottom:1px solid var(--ln)}.anc>div{flex:1}.anc h3{margin:0;font-size:18px;letter-spacing:0;text-transform:none}.anc p{margin:3px 0 0;font-size:13.5px}#anD .b{height:38px;padding:0 15px;font-weight:600;cursor:pointer}'+
 '.and{overflow:auto}.and table{width:100%;border-collapse:collapse;font-size:13.5px}html.glass .and th{position:sticky;top:0;background:var(--card)!important;text-align:left;font-size:12.5px!important;letter-spacing:0!important;text-transform:none!important;padding:8px 10px}.and td{padding:8px 10px;border-top:1px solid var(--ln);vertical-align:top}.and td.nw{white-space:nowrap}.and small{display:block;color:var(--mu);font-size:12px}'+
 '@media (max-width:1000px){.ang{grid-template-columns:minmax(0,1fr)}#anP{position:static;max-height:none}.anw{max-height:70vh}}'+
 '@media (max-width:760px){.anh{flex-wrap:wrap}.anh>div{flex:1 1 100%}.anh .b{flex:1}html.glass #anB tbody th,html.glass #anB thead th:first-child{min-width:150px;max-width:170px;white-space:normal;font-size:12.5px!important;line-height:1.2;padding:5px 8px}#anD{width:100vw;max-width:none;height:100dvh;max-height:none;border-radius:0;border:0}.and thead{display:none}.and tr{display:grid;grid-template-columns:auto 1fr;gap:2px 12px;padding:10px 16px;border-top:1px solid var(--ln)}.and td{border:0!important;padding:0}.and td.an2{grid-column:1/-1}html.glass .ank{padding:10px}html.glass .anm button{padding:9px 11px}}';
st.textContent+='html:has(#tAnt:not([hidden])) #vofRango{display:none}';document.head.appendChild(st);

/* ---------- datos ---------- */
function leer(j){var ix={};j.campos.forEach(function(c,i){ix[c]=i});var L=j.listas,g=function(f,c){var v=f[ix[c]];return L[c]?L[c][v]:v};J=j;
 D=j.filas.map(function(f){var t=g(f,'Técnico');return{o:g(f,'Orden'),nic:g(f,'NIC'),to:g(f,'Tip_Orden'),a:g(f,'Antiguedad'),t:/^no asignado$/i.test(t)?'':t,es:g(f,'Estado'),zo:g(f,'Zona'),mu:g(f,'Municipio'),lo:g(f,'Localidad'),di:g(f,'Direccion'),ta:String(g(f,'Tarifa')||'').replace(/^RESIDENCIAL \| /,'').replace(/^NO RESIDENCIAL \| /,'No residencial, '),ss:g(f,'Estado del Servicio')}})}
async function cargar(){if(leyendo)return;var s=window.vofServidor&&window.vofServidor();if(!s||s.estado!=='ok'){if(!sec.hidden&&!J)setTimeout(cargar,1500);return}leyendo=true;
 try{var j=JSON.parse(new TextDecoder().decode(await X.drBytes('srv:RESULTADO/vivo/antiguedad.json',[123])));if(j.t!==VT){VT=j.t;leer(j);pintar()}}
 catch(e){if(!J)$('anI').textContent='No se pudo cargar el consolidado. Revisa la conexión; se intenta otra vez en un minuto.'}leyendo=false}

/* ---------- cálculo ---------- */
function val(r,k){return limpio(C[k][1](r))}
function orden(k){return function(a,b){if(a===b)return 0;var u=function(x){return x===PA?2:/^(Sin |\(vac)/.test(x)?1:0};if(u(a)!==u(b))return u(a)-u(b);if(k==='an')return a-b;if(k==='ra')return RAN.indexOf(a)-RAN.indexOf(b);return String(a).localeCompare(String(b),'es',{numeric:true})}}
function pasa(r,sin){for(var k in V.s){if(k===sin||!V.s[k])continue;if(V.s[k].indexOf(String(val(r,k)))<0)return false}return true}
function medir(l,tot){if(!l||!l.length)return'';if(V.v==='n')return l.length;if(V.v==='q')return(l.length*100/tot).toLocaleString('es-CO',{maximumFractionDigits:1})+' %';var a=l.map(function(r){return r.a}).filter(function(x){return x!=null});if(!a.length)return'';
 return V.v==='x'?Math.max.apply(null,a):(a.reduce(function(x,y){return x+y},0)/a.length).toLocaleString('es-CO',{maximumFractionDigits:1})}
function armar(){var R=D.filter(function(r){return pasa(r)}),S=String.fromCharCode(1),cols={},T={k:'',h:{},l:R,c:{}};
 R.forEach(function(r){var cp=V.c.map(function(k){return val(r,k)}),ck=cp.join(S);cols[ck]=cp;var nd=T;(nd.c[ck]=nd.c[ck]||[]).push(r);
  V.f.forEach(function(k,i){var v=val(r,k),h=nd.h[v]||(nd.h[v]={k:nd.k+S+v,n:v,f:k,d:i,h:{},l:[],c:{}});h.l.push(r);(h.c[ck]=h.c[ck]||[]).push(r);nd=h})});
 var CO=Object.keys(cols).sort(function(a,b){for(var i=0;i<V.c.length;i++){var x=orden(V.c[i])(cols[a][i],cols[b][i]);if(x)return x}return 0});
 return{T:T,co:V.c.length?CO:[],cols:cols,R:R}}
function txt(k,v){return k==='to'&&J&&J.tipos[v]?v.replace('TO','')+' '+nomT(v):String(v)}
var CORT={TO313:'Revisión (facturación)',TO801:'Revisión (PQR)',TO811:'Daño de medidor o acometida',TO804:'Inspección',TO154:'Normalización',TO818:'Reubicación de medidor',TO157:'Cambio de potencia',TO821:'Reclamo por tarifa',TO543:'Corte o baja'};
function nomT(v){return CORT[v]||String((J&&J.tipos[v])||'').toLowerCase()}

/* ---------- tabla ---------- */
var A=null;
function pintar(){if(sec.hidden||!J)return;A=armar();CEL={};var n=0,tot=A.R.length,cel=function(l,p,ck,cls){if(!l||!l.length)return'<td'+(cls?' class="'+cls+'"':'')+'></td>';var id=++n;CEL[id]={l:l,p:p,c:ck==null?null:A.cols[ck]};var m=medir(l,tot);return'<td'+(cls?' class="'+cls+'"':'')+'><button type="button" data-c="'+id+'" title="Ver qué órdenes son">'+m+'</button></td>'};
 var S=String.fromCharCode(1),nv=Math.max(1,A.co.length?V.c.length:1),h='';
 for(var i=0;i<nv;i++){h+='<tr>'+(i?'':'<th rowspan="'+nv+'" scope="col">'+esc(V.f.map(function(k){return C[k][0]}).join(' / ')||'Total')+'</th>');
  if(A.co.length)for(var j=0;j<A.co.length;){var p=A.cols[A.co[j]].slice(0,i+1).join(S),e=j;while(e<A.co.length&&A.cols[A.co[e]].slice(0,i+1).join(S)===p)e++;var v=A.cols[A.co[j]][i];h+='<th scope="col"'+(e-j>1?' colspan="'+(e-j)+'"':'')+' title="'+esc(C[V.c[i]][0]+': '+txt(V.c[i],v))+'">'+esc(V.c[i]==='to'?String(v).replace('TO',''):v)+'</th>';j=e}
  if(!i)h+='<th class="tt" rowspan="'+nv+'" scope="col">'+(A.co.length?'Total':esc(VAL[V.v]))+'</th>';h+='</tr>'}
 var b='',rec=function(nd,p){if(!V.f.length)return;var k=V.f[nd.d==null?0:nd.d+1];if(!k)return;var L=Object.keys(nd.h).map(function(x){return nd.h[x]}),of=orden(k);
  L.sort(function(x,y){var u=(x.n===PA)-(y.n===PA);return u||(V.o==='n'?y.l.length-x.l.length:0)||of(x.n,y.n)});
  L.forEach(function(x){var hs=Object.keys(x.h),hay=x.d<V.f.length-1&&!(hs.length===1&&hs[0]===x.n),ce=CER[x.k],q=p.concat([[x.f,x.n]]);b+='<tr'+(hay||x.d<V.f.length-1?' class="gr"':'')+'><th scope="row" style="padding-left:'+(10+x.d*16)+'px">'+(hay?'<button type="button" class="mm" data-g="'+esc(x.k)+'" aria-expanded="'+!ce+'" aria-label="'+(ce?'Abrir ':'Cerrar ')+esc(x.n)+'">'+(ce?'+':'−')+'</button>':'')+esc(txt(x.f,x.n))+'</th>'+
   A.co.map(function(c){return cel(x.c[c],q,c)}).join('')+cel(x.l,q,null,'tt')+'</tr>';if(hay&&!ce)rec(x,q)})};
 rec(A.T,[]);var ian=V.c.indexOf('an');
 b+='<tr class="to"><th scope="row">Total general</th>'+A.co.map(function(c){return cel(A.T.c[c],[],c,ian>=0&&V.r!==''&&A.cols[c][ian]>=V.r?'rj':'')}).join('')+cel(A.T.l,[],null,'tt')+'</tr>';
 if(!tot)b='<tr><td style="padding:22px;text-align:left" colspan="2">No hay órdenes con esos filtros. Quita alguno en el editor.</td></tr>';
 $('anB').innerHTML='<thead>'+h+'</thead><tbody>'+b+'</tbody>';
 var d=new Date(J.t),con=A.R.filter(function(r){return r.t}).length;$('anI').textContent=tot+(tot===1?' orden abierta: ':' órdenes abiertas: ')+con+' con técnico y '+(tot-con)+' por asignar. Consolidado de SIPREM del '+d.toLocaleDateString('es-CO',{day:'numeric',month:'long'})+', '+d.toLocaleTimeString('es-CO',{hour:'numeric',minute:'2-digit'}).replace(/\.$/,'')+'.';
 tipos();editor()}
/* botones rápidos por tipo de orden */
function tipos(){var c={},n=0;D.forEach(function(r){if(pasa(r,'to')){c[r.to]=(c[r.to]||0)+1;n++}});var s=V.s.to;
 $('anT').innerHTML='<button type="button" data-to="" aria-pressed="'+!s+'">Todas<b>'+n+'</b></button>'+J.listas.Tip_Orden.slice().sort(function(a,b){return(c[b]||0)-(c[a]||0)}).map(function(t){return'<button type="button" data-to="'+esc(t)+'" aria-pressed="'+!!(s&&s.indexOf(t)>=0)+'">'+esc(t.replace('TO','')+' '+nomT(t))+'<b>'+(c[t]||0)+'</b></button>'}).join('')}

/* ---------- editor ---------- */
var AB='',ZN={l:'Filtros',c:'Columnas',f:'Filas'};
function zona(k){return['l','c','f'].filter(function(z){return V[z].indexOf(k)>=0})[0]||''}
function pone(k,z,i){var de=zona(k);['l','c','f'].forEach(function(q){V[q]=V[q].filter(function(x){return x!==k})});if(z){if(i==null||i<0)V[z].push(k);else V[z].splice(i,0,k)}if(de==='l'&&z!=='l')delete V.s[k];CER={};guarda();pintar()}
function chip(k){var s=V.s[k];return'<button type="button" class="ank" draggable="true" data-k="'+k+'" aria-expanded="'+(AB===k)+'"><span>'+esc(C[k][0])+'</span>'+(s?'<small>'+(s.length===1?esc(txt(k,s[0])).slice(0,20):s.length+' escogidos')+'</small>':'')+'</button>'+(AB===k?menu(k):'')}
function menu(k){var z=zona(k),i=z?V[z].indexOf(k):-1,h='<div class="anm" data-mk="'+k+'">';
 [['f','A filas'],['c','A columnas'],['l','A filtros']].forEach(function(q){if(q[0]!==z)h+='<button type="button" data-mz="'+q[0]+'">'+q[1]+'</button>'});
 if(z&&i>0)h+='<button type="button" data-mi="'+(i-1)+'">Subir</button>';if(z&&i<V[z].length-1)h+='<button type="button" data-mi="'+(i+1)+'">Bajar</button>';if(z)h+='<button type="button" data-mz="">Quitar</button>';
 var c={},s=V.s[k];D.forEach(function(r){if(pasa(r,k)){var v=val(r,k);c[v]=(c[v]||0)+1}});if(s)s.forEach(function(v){if(c[v]==null)c[v]=0});
 var L=Object.keys(c).sort(function(a,b){return orden(k)(k==='an'?+a:a,k==='an'?+b:b)});
 return h+'<button type="button" data-ms="1">'+(s?'Marcar todos':'Desmarcar todos')+'</button><div class="lv">'+L.map(function(v){return'<label><input type="checkbox" value="'+esc(v)+'"'+(!s||s.indexOf(v)>=0?' checked':'')+'><span>'+esc(txt(k,v))+'</span><b>'+c[v]+'</b></label>'}).join('')+'</div></div>'}
function editor(){var P=$('anP'),lv=P.querySelector('.lv'),sc=lv?lv.scrollTop:0,sp=P.scrollTop,fo=document.activeElement&&P.contains(document.activeElement)?document.activeElement:null,fk=fo&&(fo.id||(fo.type==='checkbox'?'v:'+fo.value:fo.getAttribute('data-k')));
 var z=function(q,vac){return'<h4>'+ZN[q]+'</h4><div class="anz" data-z="'+q+'">'+(V[q].map(chip).join('')||'<i>'+vac+'</i>')+'</div>'},lib=Object.keys(C).filter(function(k){return!zona(k)});
 P.innerHTML='<h3>Arma tu tabla</h3><p>Arrastra un campo a donde lo quieras, o tócalo para moverlo o filtrar.</p><h4>Campos</h4><div class="anz" data-z=""><div class="anf">'+(lib.map(chip).join('')||'<i>Ya los pusiste todos</i>')+'</div></div>'+
  z('f','Suelta aquí lo que va hacia abajo')+z('c','Suelta aquí lo que va a lo ancho')+z('l','Suelta aquí para filtrar')+
  '<h4><label for="anV">Valores</label></h4><select id="anV">'+Object.keys(VAL).map(function(v){return'<option value="'+v+'"'+(V.v===v?' selected':'')+'>'+VAL[v]+'</option>'}).join('')+'</select><div class="ano" style="margin-top:10px"><label>Ordenar filas<select id="anO"><option value="a"'+(V.o==='a'?' selected':'')+'>Por nombre</option><option value="n"'+(V.o==='n'?' selected':'')+'>Más órdenes</option></select></label><label>Rojo desde (días)<input type="number" id="anR" min="0" max="999" value="'+esc(V.r)+'"></label></div><button type="button" class="b" id="anZ">Volver a la tabla inicial</button>';
 P.scrollTop=sp;var l2=P.querySelector('.lv');if(l2)l2.scrollTop=sc;if(fk){var e=String(fk).indexOf('v:')===0?[].filter.call(P.querySelectorAll('.lv input'),function(x){return x.value===fk.slice(2)})[0]:P.querySelector('[data-k="'+fk+'"]')||document.getElementById(fk);if(e)e.focus({preventScroll:true})}}
var P=$('anP'),AR='';
P.addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;var m=t.closest('[data-mk]');
 if(m){var k=m.getAttribute('data-mk');if(t.hasAttribute('data-mz')){var z=t.getAttribute('data-mz');if(!z)AB='';pone(k,z)}else if(t.hasAttribute('data-mi'))pone(k,zona(k),+t.getAttribute('data-mi'));else if(t.hasAttribute('data-ms')){if(V.s[k])delete V.s[k];else V.s[k]=[];guarda();pintar()}return}
 if(t.hasAttribute('data-k')){var q=t.getAttribute('data-k');AB=AB===q?'':q;editor()}else if(t.id==='anZ'){V=base();CER={};AB='';guarda();pintar()}});
P.addEventListener('change',function(e){var t=e.target;if(t.id==='anV'){V.v=t.value}else if(t.id==='anO'){V.o=t.value}else if(t.id==='anR'){V.r=t.value===''?'':Math.max(0,Math.round(+t.value)||0)}
 else if(t.type==='checkbox'){var k=t.closest('[data-mk]').getAttribute('data-mk'),c=[].slice.call(t.closest('.lv').querySelectorAll('input')),s=c.filter(function(x){return x.checked}).map(function(x){return x.value});if(s.length===c.length)delete V.s[k];else{V.s[k]=s;if(!zona(k))V.l.push(k)}}else return;guarda();pintar()});
P.addEventListener('dragstart',function(e){var t=e.target.closest&&e.target.closest('[data-k]');if(!t)return;AR=t.getAttribute('data-k');e.dataTransfer.setData('text/plain',AR);e.dataTransfer.effectAllowed='move'});
P.addEventListener('dragover',function(e){var z=e.target.closest('.anz');if(!AR||!z)return;e.preventDefault();e.stopPropagation();[].forEach.call(P.querySelectorAll('.anz'),function(x){x.classList.toggle('sb',x===z)})});
/* si se suelta por fuera del editor, no pasa nada (la página recibe archivos soltados) */
['dragenter','dragover','drop'].forEach(function(n){window.addEventListener(n,function(e){if(AR&&!P.contains(e.target)){e.stopPropagation();if(n==='drop')e.preventDefault()}},true)});
P.addEventListener('dragend',function(){AR='';[].forEach.call(P.querySelectorAll('.sb'),function(x){x.classList.remove('sb')})});
P.addEventListener('drop',function(e){var z=e.target.closest('.anz');if(!AR||!z)return;e.preventDefault();e.stopPropagation();var k=AR,q=z.getAttribute('data-z'),i=null;AR='';AB='';
 if(q){var ch=[].filter.call(z.querySelectorAll(':scope>.ank'),function(x){return x.getAttribute('data-k')!==k});for(var j=0;j<ch.length;j++){var r=ch[j].getBoundingClientRect();if(e.clientY<r.top+r.height/2){i=j;break}}}pone(k,q,i)});

/* ---------- qué es cada número ---------- */
function frase(c){var p=c.p.map(function(x){return C[x[0]][0]+': '+txt(x[0],x[1])}).concat((c.c||[]).map(function(v,i){return C[V.c[i]][0]+': '+txt(V.c[i],v)}));Object.keys(V.s).forEach(function(k){if(V.s[k]&&V.s[k].length&&!c.p.some(function(x){return x[0]===k})&&!(c.c&&V.c.indexOf(k)>=0))p.push(C[k][0]+': '+(V.s[k].length>3?V.s[k].length+' escogidos':V.s[k].map(function(v){return txt(k,v)}).join(', ')))});return p}
function detalle(c){var L=c.l.slice().sort(function(a,b){return(b.a||0)-(a.a||0)||String(a.o).localeCompare(b.o)}),u=c.p.length?c.p[c.p.length-1]:null,con=L.filter(function(r){return r.t}).length;
 $('anDt').textContent=(L.length===1?'1 orden':L.length+' órdenes')+(u?', '+txt(u[0],u[1]):', total general');
 $('anDs').textContent=(frase(c).join('. ')||'Todas las PQR abiertas')+'. '+(con===L.length?'':con?con+' con técnico y '+(L.length-con)+' por asignar. ':'Ninguna tiene técnico. ')+'La más vieja tiene '+Math.max.apply(null,L.map(function(r){return r.a||0}))+' días.';
 $('anDl').innerHTML='<table><thead><tr><th>Orden</th><th>Días</th><th>Tipo</th><th>Técnico</th><th>Estado</th><th>Dirección</th><th>NIC</th></tr></thead><tbody>'+L.map(function(r){var s=r.t&&window.vofSup?window.vofSup(r.t):'';return'<tr><td class="nw"><b>'+esc(r.o)+'</b></td><td class="nw">'+(r.a==null?'':r.a+(r.a===1?' día':' días'))+'</td><td class="an2">'+esc(txt('to',r.to))+'</td><td class="an2">'+esc(r.t||PA)+(r.t?'<small>'+esc([brig(r.t),s].filter(Boolean).join(', '))+'</small>':'')+'</td><td class="an2">'+esc(r.es)+(r.ss&&r.ss!=='Activo'?'<small>Servicio: '+esc(r.ss.toLowerCase())+'</small>':'')+'</td><td class="an2">'+esc(r.di)+'<small>'+esc([r.lo,r.mu].filter(Boolean).join(', '))+'</small></td><td class="nw an2">NIC '+esc(r.nic)+'</td></tr>'}).join('')+'</tbody></table>';
 $('anD').showModal();$('anDl').scrollTop=0}
$('anD').addEventListener('click',function(e){if(e.target===this||e.target.closest('[data-x]'))this.close()});
$('anB').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-g')){var k=b.getAttribute('data-g');CER[k]=!CER[k];pintar();[].forEach.call($('anB').querySelectorAll('[data-g]'),function(x){if(x.getAttribute('data-g')===k)x.focus({preventScroll:true})})}else{var c=CEL[b.getAttribute('data-c')];if(c)detalle(c)}});
$('anT').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var t=b.getAttribute('data-to');if(!t)delete V.s.to;else{var s=V.s.to||[];s=s.indexOf(t)>=0?s.filter(function(x){return x!==t}):s.concat([t]);if(s.length)V.s.to=s;else delete V.s.to}guarda();pintar()});
function edv(v){ED=v;$('anG').classList.toggle('sin',!v);$('anE').textContent=v?'Ocultar editor':'Editar tabla';$('anE').setAttribute('aria-expanded',v)}
$('anE').onclick=function(){edv(!ED);if(ED&&innerWidth<=1000)$('anP').scrollIntoView({behavior:'smooth',block:'start'})};if(innerWidth<=1000)edv(false);
$('anX').onclick=function(){if(!A||!A.R.length||typeof XLSX==='undefined'){toast('No hay órdenes para exportar',true);return}
 var wb=XLSX.utils.book_new(),H=[V.f.map(function(k){return C[k][0]}).concat(A.co.map(function(c){return A.cols[c].map(function(v,i){return txt(V.c[i],v)}).join(', ')}),['Total'])],tot=A.R.length,num=function(l){var m=medir(l,tot);return typeof m==='number'||m===''?m:V.v==='q'?l.length/tot:Number(String(m).replace(/\./g,'').replace(',','.'))};
 var rec=function(nd,p){var L=Object.keys(nd.h).map(function(x){return nd.h[x]});if(!L.length){H.push(p.concat(A.co.map(function(c){return num(nd.c[c])}),[num(nd.l)]));return}L.sort(function(x,y){return orden(x.f)(x.n,y.n)}).forEach(function(x){rec(x,p.concat([txt(x.f,x.n)]))})};if(V.f.length)rec(A.T,[]);
 var pie=V.f.map(function(k,i){return i?'':'Total general'});H.push((pie.length?pie:[]).concat(A.co.map(function(c){return num(A.T.c[c])}),[num(A.T.l)]));
 var w=XLSX.utils.aoa_to_sheet(H);w['!cols']=H[0].map(function(x,i){return{wch:i<V.f.length?34:9}});XLSX.utils.book_append_sheet(wb,w,'Tabla');
 var O=[['Orden','NIC','Tipo','Descripción','Días','Técnico','Brigada','Supervisor','Estado','Municipio','Barrio','Dirección','Estrato o tarifa','Estado del servicio']];A.R.slice().sort(function(a,b){return b.a-a.a}).forEach(function(r){O.push([r.o,r.nic,r.to,nomT(r.to),r.a,r.t||PA,r.t?brig(r.t):'',r.t&&window.vofSup?window.vofSup(r.t):'',r.es,r.mu,r.lo,r.di,r.ta,r.ss])});
 var o=XLSX.utils.aoa_to_sheet(O);o['!cols']=[12,10,8,28,7,34,24,26,14,16,24,36,22,18].map(function(x){return{wch:x}});o['!autofilter']={ref:o['!ref']};XLSX.utils.book_append_sheet(wb,o,'Órdenes');XLSX.writeFile(wb,'antiguedad_pqr.xlsx')};
document.addEventListener('vofbrigadas',function(){if(!sec.hidden)pintar()});
window.antMostrar=function(){pintar();cargar()};setInterval(function(){if(!sec.hidden&&!document.hidden)cargar()},60000);
})();
