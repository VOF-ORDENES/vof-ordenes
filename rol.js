/* VOF Órdenes – ROLES (21/12/2026, pedido de Yair)
   · Analista (clave de grupo): ve todo MENOS Auditoría, Criterios y Stock. Disponible sí (28/12), sin crear usuarios.
   · Supervisor (clave de grupo, 24/12): Novedades, Videos, Resumen, Liberadas, Producción, Buscador, Antigüedad y Stock de técnico; no marca verificadas.
   · Coordinador (clave de grupo + clave de coordinador): ve todo.
   El rol queda en este navegador hasta "Salir". La clave de coordinador no está escrita aquí: solo su huella. */
(function(){
var HUELLA='20f74d36d329bc43c0f6d8bc94a781c84ebc1665c2e9bbfbfcdab58f5db5f07e';
var R='analista';try{R=localStorage.getItem('vof_rol');R=R==='coord'||R==='super'?R:'analista'}catch(e){}
window.vofEsCoord=R==='coord';window.vofEsSup=R==='super';
document.documentElement.classList.toggle('vof-super',window.vofEsSup);
document.documentElement.classList.toggle('vof-analista',!window.vofEsCoord);
var css=document.createElement('style');
css.textContent='html.vof-analista #tabs [data-t=aud],html.vof-analista #tabs [data-t=cri],html.vof-analista #tabs [data-t=cal],html.vof-super #tabs [data-t=dis],html.vof-analista #tAud,html.vof-analista #tCri,html.vof-analista:not(.vof-super) #tabs [data-t=stk],html.vof-super #tabs [data-t=his],html.vof-super #tabs [data-t=leg]{display:none!important}'+
 '#ghRol{font-size:12px;font-weight:700;padding:4px 10px;border-radius:99px;background:rgba(127,127,127,.18);cursor:pointer;border:0;color:inherit}#ghRol.co{background:#7c3aed;color:#fff}';
document.head.appendChild(css);
async function huella(k){var b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('vof-coord|'+String(k||'').trim()));
 return Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,'0')}).join('')}
window.vofClaveCoordOk=async function(k){try{var ok=(await huella(k))===HUELLA;if(ok)try{sessionStorage.setItem('vof_adm',String(k).trim())}catch(e){}return ok}catch(e){return false}};
window.vofPonerRol=function(r){try{localStorage.setItem('vof_rol',r==='coord'||r==='super'?r:'analista')}catch(e){}};
window.vofQuitarRol=function(){try{localStorage.removeItem('vof_dis');sessionStorage.removeItem('vof_adm');localStorage.removeItem('vof_rol')}catch(e){}};
/* etiqueta en la barra de abajo: muestra el rol; el analista puede pasar a coordinador con la clave */
function etiqueta(){var bar=document.getElementById('ghBar'),sal=document.getElementById('ghSal');if(!bar||!sal){setTimeout(etiqueta,800);return}
 if(document.getElementById('ghRol'))return;
 var b=document.createElement('button');b.type='button';b.id='ghRol';b.className=window.vofEsCoord?'co':'';
 b.textContent=window.vofEsCoord?'Coordinador':window.vofEsSup?'Supervisor':'Analista';b.title=window.vofEsCoord?'Entraste como coordinador':'Clic para entrar como coordinador';
 b.onclick=async function(){if(window.vofEsCoord){if(confirm('¿Volver a entrar como analista?')){window.vofQuitarRol();location.reload()}return}
  var k=prompt('Clave de coordinador:','');if(k===null)return;
  if(await window.vofClaveCoordOk(k)){window.vofPonerRol('coord');location.reload()}else alert('Esa clave de coordinador no es correcta.')};
 sal.parentNode.insertBefore(b,sal);
 sal.addEventListener('click',function(){
  /* el coordinador que sale deja la clave de grupo recordada SOLO en este equipo: la próxima vez entra con la suya */
  try{if(window.vofEsCoord){var g=localStorage.getItem('vof_clave_equipo');if(g)localStorage.setItem('vof_coord_grupo',g)}else localStorage.removeItem('vof_coord_grupo')}catch(e){}
  window.vofQuitarRol()},true)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',etiqueta);else etiqueta();
})();
