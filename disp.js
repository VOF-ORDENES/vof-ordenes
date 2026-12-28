/* VOF Órdenes – pestaña DISPONIBLE (27/12, Yair): entra a Siprem Sol con cada técnico y lo deja disponible.
   Coordinador y analista (28/12); crear usuarios, solo el coordinador.
   Habla con disponible/servicio.py en el servidor (/disponible/*): pide la clave del equipo y la de coordinador. La página nunca recibe contraseñas. */
(function(){
var X=window.VOFX;if(!X||window.vofEsSup)return;var $=X.$,esc=X.esc,toast=X.toast;
var SRV=location.origin,J=null,Q='',F='',reloj=null,pide=false;
var EST={disponible:['Disponible','ok'],error:['Error','er'],cola:['En fila','co'],entrando:['Entrando…','co'],'':['Sin colocar hoy','no']};
var sec=document.createElement('section');sec.id='tDis';sec.hidden=true;$('tCri').parentNode.insertBefore(sec,$('tCri'));
sec.innerHTML='<div class="dih"><div><h2>Disponible en Siprem Sol</h2><p class="mu" id="diI" role="status">Cargando…</p><div id="diR" aria-label="Celulares del servidor"></div></div><button class="b" type="button" id="diN" hidden>Crear usuario</button><button class="b p" type="button" id="diT" hidden>Colocar a todos disponibles</button><button class="b" type="button" id="diP" hidden>Parar</button></div>'+
 '<p class="dia" id="diA" role="alert" hidden></p><div id="diK" hidden><p>Este equipo no está autorizado. Sal y vuelve a entrar como coordinador; queda autorizado solo.</p><button class="b" type="button" id="diKs">Salir y entrar otra vez</button></div>'+
 '<div id="diC" hidden><div class="dif"><input id="diQ" type="search" placeholder="Buscar nombre o cédula" aria-label="Buscar nombre o cédula"><div id="diF" role="group" aria-label="Estado"></div></div><div class="diw"><table><thead><tr><th>Técnico</th><th>Cédula</th><th>Empresa</th><th>Estado</th><th>Última vez</th><th></th></tr></thead><tbody id="diB"></tbody></table></div></div>'+
 '<dialog id="diD" aria-labelledby="diDt"><form id="diU" autocomplete="off"><h3 id="diDt">Crear usuario</h3><label>Cédula (es el usuario)<input name="cedula" inputmode="numeric" required maxlength="20"></label><label>Nombre<input name="nombre" required maxlength="80"></label><label>Contraseña<input name="clave" type="password" autocomplete="new-password" required maxlength="60"></label><label class="ve"><input type="checkbox" id="diV"> Ver contraseña</label><label>Código de empresa<input name="empresa" required maxlength="15"></label><p id="diUe" role="alert"></p><div class="dib"><button class="b" type="button" data-x="1">Cancelar</button><button class="b p" id="diUs">Crear</button></div></form></dialog>'+
 '<dialog id="diS" aria-labelledby="diSt"><h3 id="diSt">¿Colocar a todos disponibles?</h3><p id="diSp"></p><div class="dib"><button class="b" type="button" data-x="1">Cancelar</button><button class="b p" type="button" id="diSi">Sí, colocar</button></div></dialog>';
var st=document.createElement('style');st.textContent='#tDis{max-width:1200px;margin:0 auto}.dih{display:flex;align-items:center;gap:8px;margin:0 0 12px}.dih>div{flex:1;min-width:0}.dih h2{margin:0;font-size:20px;letter-spacing:0;text-transform:none}.dih p{margin:2px 0 0;font-size:13.5px}#tDis .b{height:38px;padding:0 15px;font-weight:600;font-size:13.5px;cursor:pointer;white-space:nowrap}html.glass #tDis .b.p{background:var(--ac);color:#fff;border-color:var(--ac)}#tDis .b:disabled{opacity:.5;cursor:default}'+
 '.dan{display:inline-flex;align-items:center;gap:7px;padding:5px 12px;border-radius:99px;font-size:13px;border:1px solid;white-space:nowrap}.dan i{width:9px;height:9px;border-radius:50%;background:currentColor}.dan.on{color:color-mix(in srgb,#16a34a 78%,var(--tx));background:color-mix(in srgb,#16a34a 14%,var(--card))}.dan.of{color:color-mix(in srgb,#dc2626 82%,var(--tx));background:color-mix(in srgb,#dc2626 12%,var(--card))}.dan.pr{color:color-mix(in srgb,#d98a1f 75%,var(--tx));background:color-mix(in srgb,#d98a1f 14%,var(--card))}'+
 '#diR{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin-top:8px}#diR small{font-size:12.5px}'+
 '.dia{margin:0 0 12px;padding:10px 14px;border-radius:10px;border:1px solid #d98a1f;background:color-mix(in srgb,#d98a1f 14%,var(--card));font-size:14px}'+
 '.dif{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 10px}#diQ{flex:1 1 240px;max-width:340px;height:38px;padding:0 12px;font:inherit;font-size:14px}#diF{display:flex;gap:6px;flex-wrap:wrap}html.glass #diF button{font:500 13px inherit;font-family:inherit;color:var(--tx);background:var(--card);border:1px solid var(--ln);border-radius:10px;padding:0 12px;height:38px;cursor:pointer}#diF b{margin-left:4px;font-variant-numeric:tabular-nums}html.glass #diF button[aria-pressed=true]{border-color:var(--ac);color:var(--ac);box-shadow:inset 0 0 0 1px var(--ac)}'+
 '.diw{background:var(--card);border:1px solid var(--ln);border-radius:12px;overflow:auto}.diw table{width:100%;border-collapse:collapse;font-size:14px}html.glass .diw th{text-align:left;font-size:12.5px!important;letter-spacing:0!important;text-transform:none!important;padding:10px 14px;background:var(--card)!important;color:var(--mu)!important}.diw td{padding:8px 14px;border-top:1px solid var(--ln);vertical-align:middle}.diw td:last-child{text-align:right}.diw td small{display:block;color:var(--mu);font-size:12.5px;max-width:340px}.diw .nu{font-variant-numeric:tabular-nums;white-space:nowrap}'+
 '.dic{display:inline-block;padding:3px 10px;border-radius:99px;font-weight:600;font-size:12.5px;white-space:nowrap}.dic.ok{background:color-mix(in srgb,#16a34a 20%,var(--card));color:color-mix(in srgb,#16a34a 70%,var(--tx))}.dic.er{background:color-mix(in srgb,#d98a1f 24%,var(--card));color:color-mix(in srgb,#d98a1f 62%,var(--tx))}.dic.co{background:color-mix(in srgb,var(--ac) 18%,var(--card));color:color-mix(in srgb,var(--ac) 65%,var(--tx))}.dic.no{background:color-mix(in srgb,var(--mu) 16%,var(--card));color:var(--mu)}'+
 '#diK{max-width:460px;background:var(--card);border:1px solid var(--ln);border-radius:12px;padding:18px}#diK p{margin:0 0 14px;font-size:14.5px;line-height:1.5}#diUe{margin:8px 0 0;font-size:13.5px;color:color-mix(in srgb,#d98a1f 70%,var(--tx));min-height:1.2em}'+
 '#diD,#diS{border:1px solid var(--ln);border-radius:14px;background:var(--card);color:var(--tx);width:min(420px,94vw);padding:20px;box-sizing:border-box}#diD::backdrop,#diS::backdrop{background:rgba(8,14,26,.6)}#tDis dialog h3{margin:0 0 12px;font-size:18px;letter-spacing:0;text-transform:none}#diU label{display:block;font-size:13.5px;margin:0 0 10px}#diU label input:not([type=checkbox]){display:block;width:100%;box-sizing:border-box;height:40px;margin-top:4px;padding:0 12px;font:inherit;font-size:15px}#diU .ve{margin-top:-4px;color:var(--mu)}.dib{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}#diS p{margin:0;font-size:14.5px;line-height:1.5}'+
 'html:has(#tDis:not([hidden])) #vofRango{display:none}'+
 '@media (max-width:760px){.dih{flex-wrap:wrap}.dih>div{flex:1 1 100%}.dih .b{flex:1}.diw thead{display:none}.diw tr{display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:12px 14px;border-top:1px solid var(--ln)}.diw td{border:0;padding:0}.diw td:nth-child(1){grid-column:1/-1;font-weight:600}.diw td:nth-child(3),.diw td:nth-child(5){display:none}.diw td:nth-child(4){grid-column:1;grid-row:3}.diw td:last-child{grid-column:2;grid-row:2/4;align-self:center}}';
document.head.appendChild(st);
function adm(){try{return sessionStorage.getItem('vof_adm')||''}catch(e){return''}}
function pase(v){try{if(v===undefined)return localStorage.getItem('vof_dis')||'';if(v)localStorage.setItem('vof_dis',v);else localStorage.removeItem('vof_dis')}catch(e){}return''}
function hex(s){return Array.from(new TextEncoder().encode(s)).map(function(x){return x.toString(16).padStart(2,'0')}).join('')}
async function llama(r,d){var g='';try{g=localStorage.getItem('vof_clave_equipo')||''}catch(e){}
 var c=new AbortController(),t=setTimeout(function(){c.abort()},20000),x;
 try{x=await fetch(SRV+'/disponible/'+r,{method:d?'POST':'GET',headers:Object.assign({'X-VOF-Clave':g,'X-VOF-Coord':r==='pase'?hex(adm()):'','X-VOF-Pase':pase()},d?{'Content-Type':'application/json'}:{}),body:d?JSON.stringify(d):undefined,cache:'no-store',signal:c.signal})}
 catch(e){throw new Error('No hay conexión con el servidor. Revisa el internet; se intenta otra vez.')}finally{clearTimeout(t)}
 var j=null;try{j=await x.json()}catch(e){}
 if(x.status===403){var e=new Error((j&&j.error)||'');e.coord=true;throw e}
 if(x.status===404||x.status===502)throw new Error('El programa de Disponible todavía no está prendido en el servidor.');
 if(!j)throw new Error('El servidor respondió mal ('+x.status+').');if(!x.ok)throw new Error(j.error||'No se pudo.');return j}
function pideClave(){$('diK').hidden=false;$('diC').hidden=$('diN').hidden=$('diT').hidden=$('diP').hidden=true;$('diA').hidden=true;$('diI').textContent=''}
async function trae(){clearTimeout(reloj);if(sec.hidden||pide)return;pide=true;
 try{if(!pase()&&window.vofEsCoord)pase((await llama('pase',{})).pase);J=await llama('lista');$('diK').hidden=true;pinta()}
 catch(e){if(e.coord){var t=pase();pase('');if(t){pide=false;return trae()}pideClave()}else $('diI').textContent=e.message}
 pide=false;clearTimeout(reloj);if(!sec.hidden&&$('diK').hidden)reloj=setTimeout(trae,J&&J.corriendo?2000:20000)}
function cuando(f){if(!f)return'Nunca';var m=f.match(/^(\d+)-(\d+)-(\d+) (\d+):(\d+)/);if(!m)return f;var d=new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]),h=new Date().toDateString()===d.toDateString();return(h?'Hoy':m[3]+'/'+m[2]+'/'+m[1])+', '+d.toLocaleTimeString('es-CO',{hour:'numeric',minute:'2-digit'})}
function A0(J){var a=J.androids||[];return a.indexOf('prendiendo')>=0&&a.indexOf('trabajando')<0}
function pinta(){var L=J.tecnicos,n={};L.forEach(function(x){var k=x.estado==='entrando'?'cola':x.estado;n[k]=(n[k]||0)+1});
 $('diC').hidden=false;$('diN').hidden=!window.vofEsCoord;$('diT').hidden=J.corriendo;$('diP').hidden=!J.corriendo;$('diT').disabled=!L.some(function(x){return x.estado!=='disponible'});
 var va=L.filter(function(x){return x.estado==='entrando'||x.cerrando}).map(function(x){return x.nombre}).join(' y ');
 $('diI').textContent=J.corriendo?(A0(J)?'Prendiendo, demora un poco. ':'')+'Van '+J.hechos+' de '+J.total+(va?'. Ahora: '+va:'')+'. Puedes cerrar la página, sigue solo.':L.length+' técnicos, '+(n.disponible||0)+' disponibles hoy.';
 var A=J.androids||[],AN={apagado:['Apagado','of'],prendiendo:['Prendiendo…','pr'],prendido:['Activo','on'],trabajando:['Trabajando','on']};
 $('diR').innerHTML=A.map(function(a,i){var e=AN[a]||AN.apagado;return'<span class="dan '+e[1]+'"><i></i><b>VOF'+(i+1)+'</b> '+e[0]+'</span>'}).join('')+(J.solos&&A.length&&A.every(function(a){return a==='apagado'})&&!J.corriendo?'<small class="mu">Se prenden solos cuando coloques a alguien; el primero espera a que arranquen.</small>':!J.solos&&A[0]==='apagado'?'<small class="mu">Está apagado: no se puede colocar a nadie hasta prenderlo.</small>':'');
 $('diA').hidden=!J.aviso;$('diA').textContent=J.aviso||'';
 $('diF').innerHTML=[['','Todos',L.length],['disponible','Disponibles',n.disponible||0],['sin','Sin colocar',n['']||0],['error','Con error',n.error||0]].map(function(f){return'<button type="button" data-f="'+f[0]+'" aria-pressed="'+(F===f[0])+'">'+f[1]+'<b>'+f[2]+'</b></button>'}).join('');
 var q=X.nrm(Q),V=L.filter(function(x){return(!F||(F==='sin'?!x.estado:x.estado===F))&&(!q||X.nrm(x.nombre+' '+x.cedula).indexOf(q)>=0)});
 $('diB').innerHTML=V.map(function(x){var e=EST[x.estado]||EST[''],oc=x.estado==='cola'||x.estado==='entrando'||x.cerrando;
  return'<tr><td>'+esc(x.nombre||'Sin nombre')+'</td><td class="nu">'+esc(x.cedula)+'</td><td class="nu">'+esc(x.empresa)+'</td><td><span class="dic '+e[1]+'">'+e[0]+(x.turno?' ('+x.turno+')':'')+'</span>'+(x.cerrando?'<small>Cerrando su sesión…</small>':x.detalle?'<small>'+esc(x.detalle.charAt(0).toUpperCase()+x.detalle.slice(1))+'</small>':!x.clave?'<small>Le falta la contraseña</small>':'')+'</td><td class="nu">'+esc(cuando(x.fecha))+'</td><td><button class="b" type="button" data-c="'+esc(x.cedula)+'"'+(oc||!x.clave?' disabled':'')+'>'+(x.estado==='disponible'?'Colocar otra vez':x.estado==='error'?'Reintentar':'Colocar disponible')+'</button></td></tr>'}).join('')||'<tr><td colspan="6" class="mu">No hay técnicos con ese filtro.</td></tr>'}
async function hacer(r,d,b){if(b)b.disabled=true;try{var j=await llama(r,d);await trae();return j}catch(e){if(e.coord)pideClave(e.message);else toast(e.message,true);if(b)b.disabled=false}}
$('diKs').onclick=function(){var b=$('ghSal');if(b)b.click()};
$('diQ').oninput=function(){Q=this.value;if(J)pinta()};
$('diF').onclick=function(e){var b=e.target.closest('[data-f]');if(b){F=b.getAttribute('data-f');pinta()}};
$('diB').onclick=function(e){var b=e.target.closest('[data-c]');if(b)hacer('poner',{cedulas:[b.getAttribute('data-c')]},b)};
$('diT').onclick=function(){var n=J.tecnicos.filter(function(x){return x.estado!=='disponible'}).length,y=J.tecnicos.length-n;$('diSp').textContent='Se va a entrar a la cuenta de '+n+' técnicos, uno por uno, y todos quedan DISPONIBLE en Siprem.'+(y?(y===1?' El que ya está disponible hoy se salta.':' Los '+y+' que ya están disponibles hoy se saltan.'):'')+' Si alguno está incapacitado, de vacaciones o descansando, colócalos uno por uno mejor.';$('diS').showModal()};
$('diSi').onclick=function(){$('diS').close();hacer('poner',{todos:true},$('diT'))};
$('diP').onclick=function(){hacer('parar',{},this).then(function(){$('diP').disabled=false})};
$('diN').onclick=function(){$('diU').reset();$('diU').clave.type='password';$('diUe').textContent='';listo(false);$('diD').showModal()};
$('diV').onchange=function(){$('diU').clave.type=this.checked?'text':'password'};
var REE=false;function listo(r){REE=r;$('diUs').textContent=r?'Sí, cambiarlo':'Crear'}
$('diU').cedula.oninput=function(){if(REE){listo(false);$('diUe').textContent=''}};
$('diU').onsubmit=async function(e){e.preventDefault();var f=this,b=$('diUs');b.disabled=true;$('diUe').textContent='';
 try{var j=await llama('usuario',{cedula:f.cedula.value,nombre:f.nombre.value,clave:f.clave.value,empresa:f.empresa.value,reemplazar:REE});
  if(j.existe){listo(true);$('diUe').textContent=j.error+' ¿Cambiar sus datos por estos?'}else if(!j.ok)$('diUe').textContent=j.error;else{var n=f.nombre.value.trim();f.reset();$('diD').close();toast(n+' quedó en la lista.');trae()}}
 catch(x){$('diUe').textContent=x.coord?'La clave de coordinador ya no sirve. Cierra y entra otra vez.':x.message}b.disabled=false};
sec.addEventListener('click',function(e){if(e.target.closest('[data-x]'))e.target.closest('dialog').close()});
$('diD').addEventListener('close',function(){$('diU').reset()});
window.disMostrar=trae;document.addEventListener('visibilitychange',function(){if(!document.hidden&&!sec.hidden)trae()});
})();
