/* POR QUÉ SE COBRA O NO SE COBRA cada orden (25/12, Yair). Sale de lo que ya calificó el robot: no decide cobros, solo los explica. */
(function(){
function v(r,k){var x=r[k];return x==null?'':String(x).trim()}
function lim(x){x=x.replace(/\s*\([^)]*\)\s*/g,' ').trim();return x.charAt(0).toLowerCase()+x.slice(1).toLowerCase()}
function lista(a){a=a.filter(function(x,i){return x&&a.indexOf(x)===i});return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1]}
/* las cuatro que solas no cobran en campaña: cambio de tarifa, avance tecnológico, no registrado en SGC y límite de propiedad */
function anom(r){var c=v(r,'IRREGULARIDAD'),t=v(r,'TIPO DE IRRE').split(/\s*\|\s*/),o={si:[],no:[]};if(!c||/^(SIN ANOMAL.A|SIN ACTA|NO SE VALIDA|LIBERADA)$/i.test(c))return o;
 c.split(/\s*\|\s*/).forEach(function(x,i){var y=t[i]||'',n=/CAMBIO DE USO/i.test(x)?'cambio de tarifa':/NO ADECUADO|NO CUMPLE NORMA/i.test(x)?'equipo no adecuado (avance tecnológico)':/NO REGISTRADO EN/i.test(x+' '+y)?'medidor no registrado en SGC':/^OTROS/i.test(x)&&/l[ií]mite de (la )?propiedad/i.test(y)?'equipo dentro del límite de propiedad':'';
  if(n)o.no.push(n);else o.si.push(lim(y||x))});return o}
function porque(r){var c=v(r,'Cobro aplica'),to=v(r,'Tipo Orden'),cat=v(r,'Categoría').split(';').pop().trim(),a=anom(r),t0=/TO(280|826|836)/.exec(to);
 if(!c||/^LIBERADA/.test(v(r,'Resultado')))return'';
 if(c==='?')return'falta el acta para saber el estrato';
 if(t0)return c==='NO'?'las '+t0[0]+' nunca se cobran':'?una '+t0[0];
 if(/PQR/i.test(v(r,'Proceso')))return c==='SI'?'es PQR y en PQR siempre se cobra':'';
 cat=/^\(|SIN ACTA/.test(cat)?'':cat.toLowerCase();var es='es campaña'+(cat?', '+cat:'');
 if(c==='SI')return a.si.length?es+', irregularidad: '+lista(a.si):a.no.length?'?'+lista(a.no):es+', con irregularidad';
 if(/ESTRATO\s*1(?!\d)/i.test(cat))return'es campaña y estrato 1, que no se cobra';
 if(v(r,'Irregularidad AV341/AV342')!=='SI')return'es campaña y no tiene irregularidad';
 return a.no.length&&!a.si.length?'es campaña y solo trae '+lista(a.no)+', que no se cobra':'es campaña y el acta no trae una irregularidad que se cobre'}
/* de toda la orden */
window.vofMotivo=function(r){var p=porque(r),c=v(r,'Cobro aplica');if(!p)return'';if(p.charAt(0)==='?')return p.indexOf('?una ')===0?'Por comprobar: es '+p.slice(1)+', que nunca se cobra.':'Por comprobar: solo trae '+p.slice(1)+', que en campaña no se cobra.';
 return(c==='SI'?'Sí se cobra: ':c==='NO'?'No se cobra: ':'Por comprobar: ')+p+'.'};
/* de una mano de obra o un material mal cobrado */
window.vofMotivoDe=function(r,mat,desc,q){var no=/no deb[ií]a/i.test(q),p=porque(r);
 if(mat&&no&&/BOLSA/i.test(desc))return'las bolsas de custodia no se cobran';if(mat&&no&&/SELLO/i.test(desc))return'los sellos no se cobran';
 if(mat&&no&&v(r,'Cobro aplica')==='SI')return/PQR/i.test(v(r,'Proceso'))?'':'en campaña el medidor no se cobra';
 if(!p||no&&v(r,'Cobro aplica')==='SI')return'';return p.charAt(0)==='?'?'por comprobar, '+(p.indexOf('?una ')===0?'es ':'solo trae ')+p.slice(1):p};
})();
