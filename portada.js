/* Portada pública de VOF (diseño "Noche de cuadrilla", caja de medidor).
   - Sin clave: se ve la portada (qué es, lo que hace, logros, planes de mejora). No muestra datos de clientes.
   - "Entrar": pide la clave del equipo y abre el panel.
   - Ya dentro: el botón "Inicio" de la barra la vuelve a abrir; los planes se pueden agregar/editar (pide la clave de administrador).
   Datos públicos: https://vof-ordenes.duckdns.org/publico/portada.json (solo totales) y /publico/planes.json,
   los deja el robot al final de cada corrida. Ya dentro, los planes se leen y guardan en vivo (cfg/planes). */
(function(){
var SRV='https://vof-ordenes.duckdns.org/publico/';
var EST={por_hacer:'Por hacer',en_curso:'En curso',hecho:'Hecho'};
var MESES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
var datos={portada:null,planes:null},logueado=false,root=null,tab='inicio';

function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function tira(){var h='';for(var k=0;k<10;k++)h+='<span>'+k+'</span>';return h}
function odo(n,dig,cls,clave){var s=String(Math.max(0,Math.floor(Number(n)||0))).padStart(dig,'0'),h='',lead=true;
 for(var i=0;i<s.length;i++){var last=i===s.length-1;if(s[i]!=='0'||last)lead=false;
  h+='<i class="'+(last?'r':lead?'z':'')+'"><b style="transform:translateY(-'+(Number(s[i])*10)+'%)">'+tira()+'</b></i>'}
 return '<div class="pod '+(cls||'')+'" data-odo="'+(clave||'')+'" data-dig="'+dig+'" role="img" aria-label="'+Number(n||0).toLocaleString('es-CO')+'">'+h+'</div>'}
/* mueve los rodillos al número nuevo (solo cambian los que cambian) */
function ponOdo(el,n){var dig=Number(el.dataset.dig)||5,s=String(Math.max(0,Math.floor(Number(n)||0))).padStart(dig,'0'),is=el.querySelectorAll('i'),lead=true;
 if(is.length!==s.length){el.outerHTML=odo(n,dig,el.className.replace('pod','').trim(),el.dataset.odo);return}
 for(var i=0;i<s.length;i++){var last=i===s.length-1;if(s[i]!=='0'||last)lead=false;is[i].className=last?'r':lead?'z':'';
  is[i].firstChild.style.transform='translateY(-'+(Number(s[i])*10)+'%)'}
 el.setAttribute('aria-label',Number(n||0).toLocaleString('es-CO'))}
function fcorta(iso){if(!iso)return'';var d=new Date(iso+(String(iso).length===10?'T12:00:00':''));if(isNaN(d))return esc(iso);return d.getDate()+' '+MESES[d.getMonth()]}
function n(x){return x==null?'—':Number(x).toLocaleString('es-CO')}

var sondeo=null;
async function refrescar(){try{var r=await fetch(SRV+'portada.json',{cache:'no-store'});if(!r.ok)return;var p=await r.json(),antes=datos.portada||{};datos.portada=p;
 if(!root)return;var cambio=false;
 root.querySelectorAll('[data-odo]').forEach(function(el){var k=el.dataset.odo;if(k&&p[k]!==undefined){if(p[k]!==antes[k])cambio=true;ponOdo(el,p[k])}});
 root.querySelectorAll('[data-num]').forEach(function(el){el.textContent=n(p[el.dataset.num])});
 var v=root.querySelector('.pvivo');if(v)v.hidden=!p.en_vivo;
 if(cambio){var m=root.querySelector('.pmed');if(m){m.classList.remove('pflash');void m.offsetWidth;m.classList.add('pflash')}}}catch(e){}}
async function cargar(){
 try{var r=await fetch(SRV+'portada.json',{cache:'no-store'});if(r.ok)datos.portada=await r.json()}catch(e){}
 if(logueado&&window.vofPuente){try{var j=await window.vofPuente('db_get',{ruta:'cfg/planes'});datos.planes=(j.datos&&j.datos.items)||[]}catch(e){}}
 if(datos.planes==null){try{var r2=await fetch(SRV+'planes.json',{cache:'no-store'});if(r2.ok)datos.planes=((await r2.json()).items)||[]}catch(e){}}
 if(datos.planes==null)datos.planes=[];
 pintar();if(!sondeo)sondeo=setInterval(refrescar,15000)}

function medidor(){var p=datos.portada||{};
 return '<div class="pmed pg"><span class="ptor" style="left:22px;top:22px"></span><span class="ptor" style="right:22px;top:22px"></span>'+
  '<span class="ptor" style="left:22px;bottom:22px"></span><span class="ptor" style="right:22px;bottom:22px"></span>'+
  '<div class="pmarca">Cambios en SIPREM</div><div class="pven">'+
  '<div class="pfila"><div class="pt">Manos de obra<em>pasadas a SI o a NO</em></div>'+odo(p.manos_obra,5,'','manos_obra')+'</div>'+
  '<div class="pfila"><div class="pt">Materiales<em>cobrables corregidos</em></div>'+odo(p.materiales,5,'','materiales')+'</div></div>'+
  '<div class="ppie"><span><span class="pvivo" hidden>● En vivo</span><span data-num="ordenes">'+n(p.ordenes)+'</span> órdenes corregidas</span><span>'+(p.desde?'desde el '+fcorta(p.desde):'')+'</span></div></div>'}

function vInicio(){return '<div class="pini"><div class="ptx"><h1>Las órdenes del día, revisadas mientras duermes.</h1>'+
 '<p class="plead">Un robot en nuestro servidor entra a SIPREM, lee las actas y las fotos, y corrige los cobros. En la mañana el equipo solo mira lo que quedó por revisar.</p>'+
 '<button type="button" class="pbtn" data-entrar>'+(logueado?'Ir al panel':'Ingresar al panel')+'</button></div>'+medidor()+'</div>'}

function vHace(){var pasos=[
 ['Baja de SIPREM','La mano de obra, los materiales y el acta en PDF de cada orden de campaña y PQR.'],
 ['Lee el acta','Saca el estrato, la irregularidad, el medidor y los sellos de cada PDF.'],
 ['Valida el cobro','Revisa con las reglas de campaña y PQR qué se cobra y qué no.'],
 ['Corrige en SIPREM','Pasa a SI o a NO la mano de obra y los materiales mal cobrados. No toca medidores, sellos ni bolsas.'],
 ['Revisa las fotos','Serial del medidor y bolsa por código de barras, lectura de texto y visión; marca de agua y acometida.'],
 ['Publica lo pendiente','Lo que quedó por revisar sale en el panel para el equipo, con el historial de cada cambio.']];
 return '<div class="psec"><h2>Lo que hace en cada corrida</h2><ol class="ppasos">'+pasos.map(function(p,i){
  return '<li class="pg"><b>'+(i+1)+'</b><h3>'+p[0]+'</h3><p>'+p[1]+'</p></li>'}).join('')+'</ol></div>'}

function vLogros(){var p=datos.portada||{};
 return '<div class="psec"><h2>Logros</h2><p class="psub">'+(p.actualizado?'Actualizado el '+esc(p.actualizado)+(/\.$/.test(p.actualizado)?' ':'. '):'')+'Se suman solos en cada corrida del robot.</p>'+
 '<div class="plog"><div class="pg"><span>Cobros cambiados en SIPREM</span>'+odo(p.total,5,'pbig','total')+'<small>'+(p.desde?'desde el '+fcorta(p.desde):'')+'</small></div>'+
 '<div class="pg"><span>Manos de obra</span>'+odo(p.manos_obra,5,'','manos_obra')+'<small>pasadas a SI o a NO según el acta</small></div>'+
 '<div class="pg"><span>Materiales</span>'+odo(p.materiales,5,'','materiales')+'<small>cobrables corregidos</small></div>'+
 '<div class="pg"><span>Órdenes corregidas</span>'+odo(p.ordenes,5,'','ordenes')+'<small>órdenes distintas con al menos un cambio</small></div></div></div>'}

function vPlanes(){var l=(datos.planes||[]).slice().sort(function(a,b){var o={en_curso:0,por_hacer:1,hecho:2};return (o[a.estado]-o[b.estado])||String(a.fecha||'9').localeCompare(String(b.fecha||'9'))});
 var h='<div class="psec"><div class="phead"><div><h2>Planes de mejora</h2><p class="psub">Lo que viene para VOF.'+(logueado?' Toca un plan para editarlo.':'')+'</p></div>'+
  (logueado?'<button type="button" class="pbtn" data-nuevo>Agregar plan</button>':'')+'</div>';
 if(!l.length)h+='<div class="pvacio pg">'+(logueado?'Todavía no hay planes. Con "Agregar plan" pones el primero.':'Todavía no hay planes publicados.')+'</div>';
 else h+='<div class="plst">'+l.map(function(x){return '<div class="prow pg'+(logueado?' ped':'')+'" data-id="'+esc(x.id)+'"><div class="pd">'+
  (x.fecha?'<b>'+new Date(x.fecha+'T12:00:00').getDate()+'</b>'+MESES[new Date(x.fecha+'T12:00:00').getMonth()]:'<b>—</b>sin fecha')+'</div>'+
  '<div class="pcu"><h3>'+esc(x.titulo)+'</h3>'+(x.para?'<p>'+esc(x.para)+'</p>':'')+'</div><span class="ppill p-'+esc(x.estado)+'">'+(EST[x.estado]||'Por hacer')+'</span></div>'}).join('')+'</div>';
 return h+'</div>'}

function pintar(){if(!root)return;
 root.querySelectorAll('.ptabs button').forEach(function(b){b.classList.toggle('on',b.dataset.t===tab);b.setAttribute('aria-selected',b.dataset.t===tab)});
 var c=root.querySelector('.pcont');c.innerHTML=tab==='hace'?vHace():tab==='logros'?vLogros():tab==='planes'?vPlanes():vInicio()}

/* ---- entrar ---- */
function irAlPanel(){if(logueado){root.classList.add('psale');setTimeout(cerrar,420)}else modalEntrar()}
function modalEntrar(){if(logueado){irAlPanel();return}
 var m=root.querySelector('.pmodal');m.hidden=false;m.classList.remove('pok');m.querySelectorAll('input').forEach(function(x){x.value=''});m.querySelector('.perr').textContent='';var i=m.querySelector('.pin1');setTimeout(function(){i.focus()},60)}
function ponRol(r){var m=root.querySelector('.pmodal');m.querySelectorAll('.prol button').forEach(function(x){var on=x.dataset.rol===r;x.classList.toggle('on',on);x.setAttribute('aria-checked',on?'true':'false')});
 m.querySelector('.pc2').hidden=r!=='coord';m.querySelector('.pcampo:not(.pc2)').hidden=r==='coord';
 m.querySelector('.pexp').textContent=r==='coord'?'Escribe la clave de coordinador':'Escribe la clave de grupo';m.querySelector('.perr').textContent='';
 setTimeout(function(){m.querySelector(r==='coord'?'.pin2':'.pin1').focus()},40)}
async function entrar(){var m=root.querySelector('.pmodal'),w=m.querySelector('.pmw'),i=m.querySelector('.pin1'),b=m.querySelector('.pgo'),v=(i.value||'').trim();
 var rol=m.querySelector('.prol .on').dataset.rol,co=rol==='coord',k2=(m.querySelector('.pin2').value||'').trim();
 var mal=function(t,el){b.disabled=false;b.textContent='Entrar';m.querySelector('.perr').textContent=t||'';w.classList.remove('pmal');void w.offsetWidth;w.classList.add('pmal');if(el)el.select()};
 if(co?!k2:!v){mal('');return}
 b.disabled=true;b.textContent='Verificando…';
 if(co){
  if(!(window.vofClaveCoordOk&&await window.vofClaveCoordOk(k2))){mal('La clave de coordinador no es correcta.',m.querySelector('.pin2'));return}
  if(!v){try{v=localStorage.getItem('vof_clave_equipo')||localStorage.getItem('vof_coord_grupo')||''}catch(e){}}
  if(!v){m.querySelector('.pcampo:not(.pc2)').hidden=false;m.querySelector('.pexp').textContent='En este equipo es la primera vez: pon también la clave de grupo';
   mal('Primera vez en este equipo: pon también la clave de grupo. Después solo te pide la de coordinador.',i);i.focus();return}
  }
 try{await window.vofEntrar(v,true);
  if(window.vofPonerRol)window.vofPonerRol(rol);
  m.querySelector('.perr').textContent='';m.classList.add('pok');b.textContent='Listo';try{sessionStorage.setItem('vof_ir_panel','1')}catch(e){}setTimeout(function(){location.reload()},700)}
 catch(e){mal(e&&e.message||'No se pudo entrar.',i)}}

/* ---- editar planes (ya dentro; guardar pide la clave de administrador una vez por sesión) ---- */
function form(x){x=x||{estado:'por_hacer'};var f=root.querySelector('.pform');f.hidden=false;
 f.innerHTML='<div class="pfw pg"><h3>'+(x.id?'Editar plan':'Nuevo plan')+'</h3>'+
 '<label>Qué se va a hacer<input data-k="titulo" maxlength="120" value="'+esc(x.titulo||'')+'"></label>'+
 '<label>Para qué sirve<textarea data-k="para" rows="3" maxlength="400">'+esc(x.para||'')+'</textarea></label>'+
 '<div class="plab">Estado</div><div class="pseg">'+Object.keys(EST).map(function(k){return '<button type="button" data-e="'+k+'" class="'+(x.estado===k?'on':'')+'">'+EST[k]+'</button>'}).join('')+'</div>'+
 '<label>Fecha meta (opcional)<input type="date" data-k="fecha" value="'+esc(x.fecha||'')+'"></label>'+
 '<p class="perr"></p><div class="pacc"><button type="button" class="pbtn" data-g>Guardar plan</button>'+
 (x.id?'<button type="button" class="psec2" data-b>Borrar</button>':'')+'<button type="button" class="psec2" data-c>Cancelar</button></div></div>';
 var est=x.estado;
 f.querySelectorAll('.pseg button').forEach(function(b){b.onclick=function(){est=b.dataset.e;f.querySelectorAll('.pseg button').forEach(function(o){o.classList.toggle('on',o===b)})}});
 f.querySelector('[data-c]').onclick=function(){f.hidden=true};
 f.onclick=function(e){if(e.target===f)f.hidden=true};
 if(x.id)f.querySelector('[data-b]').onclick=function(){if(!window.confirm('¿Borrar el plan "'+x.titulo+'"?'))return;guardar(x.id,null,f)};
 f.querySelector('[data-g]').onclick=function(){var t=f.querySelector('[data-k=titulo]').value.trim();if(!t){f.querySelector('.perr').textContent='Escribe qué se va a hacer.';return}
  guardar(x.id||('p'+Date.now().toString(36)),{titulo:t,para:f.querySelector('[data-k=para]').value.trim(),estado:est,fecha:f.querySelector('[data-k=fecha]').value||''},f)};
 setTimeout(function(){f.querySelector('[data-k=titulo]').focus()},30)}
async function claveAdmin(){var a='';try{a=sessionStorage.getItem('vof_adm')||''}catch(e){}
 if(a)return a;a=window.prompt('Clave de administrador (la misma de "Claves de IA"):','');if(!a)return'';
 var j=await window.vofPuente('admin_ok',{admin:a.trim()});if(!j.valido){window.alert('Esa clave de administrador no es correcta.');return''}
 try{sessionStorage.setItem('vof_adm',a.trim())}catch(e){}return a.trim()}
async function guardar(id,obj,f){var err=f.querySelector('.perr');err.textContent='';
 try{if(!(await claveAdmin()))return;
  var j=await window.vofPuente('db_get',{ruta:'cfg/planes'}),items=((j.datos&&j.datos.items)||[]).filter(function(x){return x.id!==id});
  if(obj){var prev=(datos.planes||[]).filter(function(x){return x.id===id})[0];obj.id=id;obj.creado=prev&&prev.creado||new Date().toISOString().slice(0,10);items.push(obj)}
  await window.vofPuente('db_set',{ruta:'cfg/planes',datos:{items:items}});
  datos.planes=items;f.hidden=true;pintar()}
 catch(e){err.textContent='No se pudo guardar: '+(e.message||e)}}

/* ---- armar ---- */
function armar(){if(root)return;
 root=document.createElement('div');root.id='portada';root.setAttribute('role','dialog');root.setAttribute('aria-label','VOF Órdenes');
 root.innerHTML='<div class="pwall"></div><div class="pin">'+
 '<div class="phd"><div class="plogo">'+vofSello('p')+'<small>Grupo SYM</small></div>'+
 '<nav class="ptabs pg" role="tablist"><button type="button" role="tab" data-t="inicio">Inicio</button><button type="button" role="tab" data-t="hace">Lo que hace</button><button type="button" role="tab" data-t="logros">Logros</button><button type="button" role="tab" data-t="planes">Planes de mejora</button></nav>'+
 '<button type="button" class="pent pg" data-entrar>'+(logueado?'Ir al panel':'Ingresar')+'</button></div>'+
 '<div class="pcont"></div></div>'+
 '<div class="pmodal" hidden><div class="pmw pg"><div class="pmk"><span class="pcand"></span><svg viewBox="0 0 24 24" class="pchk" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h2>Entrar al panel</h2><p class="pexp">Escribe la clave de grupo</p>'+
 '<div class="prol" role="radiogroup" aria-label="Entrar como"><button type="button" data-rol="analista" class="on" role="radio" aria-checked="true">Analista</button><button type="button" data-rol="super" role="radio" aria-checked="false">Supervisor</button><button type="button" data-rol="coord" role="radio" aria-checked="false">Coordinador</button></div>'+
 '<div class="pcampo"><input type="password" class="pin1" autocomplete="current-password" aria-label="Clave de grupo" placeholder="Clave de grupo"><button type="button" class="pver" aria-label="Mostrar clave">Ver</button></div>'+
 '<div class="pcampo pc2" hidden><input type="password" class="pin2" autocomplete="off" aria-label="Clave de coordinador" placeholder="Clave de coordinador"></div>'+
 '<button type="button" class="pgo">Entrar</button><p class="perr" role="alert"></p><button type="button" class="pcer">Volver</button></div></div>'+
 '<div class="pform" hidden></div>';
 document.body.appendChild(root);
 root.addEventListener('click',function(e){var t=e.target.closest('[data-t],[data-entrar],[data-nuevo],.ped');if(!t)return;
  if(t.dataset.t){tab=t.dataset.t;pintar();return}
  if(t.hasAttribute('data-entrar')){modalEntrar();return}
  if(t.hasAttribute('data-nuevo')){form();return}
  if(t.classList.contains('ped')){form((datos.planes||[]).filter(function(x){return x.id===t.dataset.id})[0])}});
 var m=root.querySelector('.pmodal');
 m.querySelector('.pgo').onclick=entrar;
 m.querySelectorAll('input').forEach(function(x){x.onkeydown=function(e){if(e.key==='Enter')entrar();if(e.key==='Escape')m.hidden=true}});
 m.querySelectorAll('.prol button').forEach(function(x){x.onclick=function(){ponRol(x.dataset.rol)}});
 m.querySelector('.pcer').onclick=function(){m.hidden=true};
 m.querySelector('.pver').onclick=function(){var i=m.querySelector('.pin1');i.type=i.type==='password'?'text':'password';this.textContent=i.type==='password'?'Ver':'Ocultar'};
 m.onclick=function(e){if(e.target===m)m.hidden=true};
 pintar();cargar()}
function cerrar(){if(sondeo){clearInterval(sondeo);sondeo=null}if(root){root.remove();root=null}document.documentElement.classList.remove('vof-port','vof-tapa')}

window.vofPortada={
 logueado:function(v){logueado=!!v;if(root){root.querySelectorAll('[data-entrar]').forEach(function(b){b.textContent=b.classList.contains('pent')?(v?'Ir al panel':'Ingresar'):(v?'Ir al panel':'Ingresar al panel')})}},
 mostrar:function(opc){if(root){if(opc&&opc.logueado!==undefined)window.vofPortada.logueado(opc.logueado);return}
  logueado=!!(opc&&opc.logueado);tab=(opc&&opc.tab)||'inicio';document.documentElement.classList.add('vof-port');if(window.vofSrvModo)document.documentElement.classList.add('vof-tapa');armar();
  if(opc&&opc.error&&!logueado){modalEntrar();root.querySelector('.perr').textContent=opc.error}},
 cerrar:cerrar};
})();
