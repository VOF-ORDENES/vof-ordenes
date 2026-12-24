/* VOF Órdenes – lectura liviana (24/12/2026).
   El robot deja en el servidor, junto a cada Excel, una copia ya leída (.json.gz) con los mismos valores. Aquí se baja esa copia y se
   entrega a XLSX.read / sheet_to_json como si fuera el Excel: el celular no se queda trancado leyéndolo. Si no hay copia, se lee el Excel. */
(function(){
var L=window.XLSX;if(!L||!L.read||!L.utils)return;
var leer=L.read,aFilas=L.utils.sheet_to_json;
L.read=function(b,o){if(!b||!b.hojas)return leer.call(L,b,o);var S={};Object.keys(b.hojas).forEach(function(n){S[n]={'!filas':b.hojas[n]}});return{SheetNames:Object.keys(b.hojas),Sheets:S}};
L.utils.sheet_to_json=function(ws,o){var F=ws&&ws['!filas'];if(!F)return aFilas.call(L.utils,ws,o);o=o||{};
 var txt=o.raw===false,D=o.defval,hd=F[0]||[],n=hd.length,v=function(x){return x===''||x===undefined?D:txt&&typeof x==='number'?String(x):x};
 if(o.header===1)return F.map(function(f){var r=[];for(var i=0;i<n;i++){var x=v(f[i]);if(x!==undefined)r[i]=x}return r});
 var out=[];for(var q=1;q<F.length;q++){var f=F[q];if(!f.length)continue;var r={};for(var i=0;i<n;i++){var x=v(f[i]);if(x!==undefined)r[hd[i]]=x}out.push(r)}return out};
})();
