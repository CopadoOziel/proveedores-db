// app.js - toda la lógica de la app
function up(s){ return String(s || '').toUpperCase(); }
try{ localStorage.clear(); sessionStorage.clear(); }catch(e){}

async function entrar(){
  var v = document.getElementById('pass').value;
  document.getElementById('error').classList.add('hidden');
  document.getElementById('debug').classList.add('hidden');
  try{
    var r = await fetch('/api/auth', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ password: v }) });
    var d = await r.json().catch(()=>({}));
    if(r.ok && d.ok){
      document.getElementById('login').style.display='none';
      document.getElementById('app').classList.remove('hidden');
      document.getElementById('pass').value='';
      load();
    } else {
      document.getElementById('error').classList.remove('hidden');
      var dbg=document.getElementById('debug');
      dbg.innerText = 'Motivo: ' + (d.reason || d.error || ('status ' + r.status));
      dbg.classList.remove('hidden');
      document.getElementById('pass').value='';
      document.getElementById('pass').focus();
    }
  }catch(e){
    var dbg2=document.getElementById('debug');
    dbg2.innerText = 'No se pudo conectar con /api/auth: ' + e.message;
    dbg2.classList.remove('hidden');
  }
}
function logout(){ try{ localStorage.clear(); sessionStorage.clear(); }catch(e){} location.reload(); }
window.addEventListener('beforeunload', function(){ try{ localStorage.clear(); sessionStorage.clear(); }catch(e){} });
window.addEventListener('pagehide', function(){ try{ localStorage.clear(); sessionStorage.clear(); }catch(e){} });
document.addEventListener('DOMContentLoaded', function(){
  try{ localStorage.clear(); sessionStorage.clear(); }catch(e){}
  document.getElementById('login').style.display='flex';
  document.getElementById('app').classList.add('hidden');
  document.getElementById('pass').value='';
  document.getElementById('btnEntrar').addEventListener('click', entrar);
  document.getElementById('pass').addEventListener('keydown', function(e){ if(e.key==='Enter'){ e.preventDefault(); entrar(); } });
  setTimeout(function(){ var p=document.getElementById('pass'); p.value=''; p.focus(); }, 100);
  document.getElementById('btnConfirmDel').addEventListener('click', async function(){
    var p=cacheProv[delIdx]; if(!p) return;
    await fetch('/api/proveedores?id='+p._id,{method:'DELETE'});
    closeDel(); load();
  });
});

var cacheProv=[], cacheMarcas=[], cacheTipos=[];
var editingId=null, selectedMarcas=new Set(), marcaSearch='';
var tempContactos=[], tempCatalogos=[], delIdx=-1;
var tipoColors={ 'automatizadora':'bg-purple-100 text-purple-800','control - media y alta':'bg-blue-100 text-blue-800','controles - baja y media':'bg-teal-100 text-teal-800','electronico':'bg-yellow-100 text-yellow-800','hidraulica':'bg-indigo-100 text-indigo-800','logistica y aduana':'bg-orange-100 text-orange-800','material':'bg-green-100 text-green-800','mecanico':'bg-red-100 text-red-800','neumatico':'bg-pink-100 text-pink-800','productos generales':'bg-zinc-100 text-zinc-600'};
function colorTipo(t){ return tipoColors[(t||'').toLowerCase()]||'bg-zinc-100 text-zinc-700'; }
function colorHex(t){ var m={purple:'#a855f7',blue:'#3b82f6',teal:'#14b8a6',yellow:'#eab308',indigo:'#6366f1',orange:'#f97316',green:'#22c55e',red:'#ef4444',pink:'#ec4899',gray:'#6b7280'}; return m[(t||'gray').toLowerCase()]||'#6b7280'; }
function esc(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function toArray(x){ if(Array.isArray(x)) return x; if(x && Array.isArray(x.data)) return x.data; if(x && Array.isArray(x.proveedores)) return x.proveedores; if(x && Array.isArray(x.marcas)) return x.marcas; if(x && Array.isArray(x.tipos)) return x.tipos; return []; }
async function fetchArray(url){
  try{
    var ctrl = new AbortController();
    var timer = setTimeout(function(){ ctrl.abort(); }, 8000);
    var r = await fetch(url, { signal: ctrl.signal });
    clearTimeout(timer);
    var txt = await r.text();
    try{ var j = JSON.parse(txt); return { ok:r.ok, status:r.status, data:toArray(j), raw:txt }; }
    catch(e){ return { ok:false, status:r.status, data:[], raw:txt.slice(0,1000) }; }
  }catch(e){
    if(e.name==='AbortError') return { ok:false, status:0, data:[], raw:'TIMEOUT 8s - la API se quedó colgada, no contestó' };
    return { ok:false, status:0, data:[], raw:String(e.message) };
  }
}
async function probarConexion(){
  var box=document.getElementById('debugApi');
  box.classList.remove('hidden');
  box.innerText='Probando /api/proveedores...';
  var p = await fetchArray('/api/proveedores');
  box.innerText = 'Status: '+p.status+' | ok: '+p.ok+' | cantidad: '+p.data.length+'\n\nPrimeros 2000 caracteres:\n'+String(p.raw).slice(0,2000);
  var err=document.getElementById('loadError');
  err.innerText = 'Prueba: /api/proveedores status '+p.status+' trajo '+p.data.length+' proveedores.';
}
async function load(){
  var box=document.getElementById('loadError');
  box.innerText='Cargando proveedores...';
  var q=document.getElementById('q') ? document.getElementById('q').value : '';
  var f=document.getElementById('fTipo') ? document.getElementById('fTipo').value : 'todos';
  var params=new URLSearchParams(); if(q) params.set('q',q); if(f&&f!=='todos') params.set('tipo',f);
  var results = await Promise.all([
    fetchArray('/api/marcas'),
    fetchArray('/api/proveedores?'+params.toString()),
    fetchArray('/api/tipos')
  ]);
  var m = results[0], p = results[1], t = results[2];
  cacheMarcas = m.data; cacheProv = p.data;
  var tipos = t.data;
  if(!tipos.length) tipos=['automatizadora','control - media y alta','controles - baja y media','electronico','hidraulica','logistica y aduana','material','mecanico','neumatico','productos generales'];
  cacheTipos=tipos;
  document.getElementById('badgeMarcas').innerText=cacheMarcas.length+' marcas';
  document.getElementById('badgeProv').innerText=cacheProv.length+' proveedores';
  document.getElementById('badgeTipos').innerText=tipos.length+' tipos';
    if(!p.ok){
    box.classList.remove('hidden');
    box.innerText='ERROR: /api/proveedores status '+p.status+' - '+String(p.raw).slice(0,500);
  } else if(p.data.length===0){
    box.classList.remove('hidden');
    box.innerText='La API contestó OK pero trajo 0 proveedores.';
  } else {
    box.classList.add('hidden');
  }
  var sel=document.getElementById('fTipo'); var cur=sel.value;
  sel.innerHTML='<option value="todos">Todos los tipos</option>'+tipos.map(function(tt){ var n=typeof tt==='string'?tt:(tt.nombre||tt); return '<option value="'+esc(n)+'">'+esc(n)+'</option>'; }).join(''); sel.value=cur;
  document.getElementById('tiposList').innerHTML=tipos.map(function(tt){ var n=typeof tt==='string'?tt:(tt.nombre||tt); return '<button onclick="filtrarTipo(\''+esc(n).replace(/'/g,'')+'\')" class="text-[12px] font-medium px-3 py-1.5 rounded-full '+colorTipo(n)+'">• '+esc(n)+'</button>'; }).join('');
  renderGrid();
}
function filtrarTipo(t){ document.getElementById('fTipo').value=t; load(); }
function getContactos(p){
  if(p.contactos && p.contactos.length) return p.contactos;
  return [{ puesto: p.puesto || '', nombre: p.contacto || '', telefono: p.telefono || '', email: p.correo || p.email || '' }];
}
function renderGrid(){
  var grid=document.getElementById('provGrid');
  if(cacheProv.length===0){ grid.innerHTML=''; document.getElementById('emptyMsg').classList.remove('hidden'); return; }
  document.getElementById('emptyMsg').classList.add('hidden');
  grid.innerHTML=cacheProv.map(function(p,i){
    var nombre=p.nombreProveedor||p.nombre||'-'; var tipo=p.tipo||''; var ciudad=p.ciudad||'Tijuana';
    var c=getContactos(p)[0]||{}; var marcas=p.marcas||[];
    var show=marcas.slice(0,4); var rest=marcas.length-4;
    var marcasHtml=show.map(function(mm){ return '<span class="text-[12px] bg-zinc-100 px-2.5 py-1 rounded-full">🏷️ '+esc(mm)+'</span>'; }).join('');
    if(rest>0) marcasHtml+='<span class="text-[12px] bg-black text-white px-2.5 py-1 rounded-full">+'+rest+' más</span>';
    var cat=(p.catalogos||[]).length;
    var catHtml=cat>0?'<span class="text-[12px] bg-red-100 text-red-700 px-2.5 py-1 rounded-full cursor-pointer" onclick="verCatalogoDe('+i+',0)">📄 '+cat+' catálogo(s)</span>':'';
    return '<div class="bg-white border border-zinc-100 rounded-2xl p-5 shadow-sm">'
      +'<div class="flex justify-between gap-2 items-start"><h3 class="font-bold text-[16px] leading-tight">'+esc(nombre)+'</h3>'+(tipo?'<span class="text-[11px] font-medium px-2.5 py-1 rounded-full whitespace-nowrap '+colorTipo(tipo)+'">• '+esc(tipo)+'</span>':'')+'</div>'
      +'<p class="text-[12px] text-zinc-400">'+esc(ciudad)+'</p>'
      + '<div class="mt-3 space-y-1 text- text-zinc-700"><p class="font-bold uppercase">💼 '+esc(up(c.puesto)||'—')+'</p><p>👤 <b class="uppercase">'+esc(up(c.nombre)||'—')+'</b></p>'
      +'<div class="flex flex-wrap gap-1.5 mt-3">'+marcasHtml+' '+catHtml+'</div>'
      +'<div class="flex gap-2 mt-4"><button onclick="verProveedor('+i+')" class="flex-1 border rounded-full py-2 text-[13px] font-medium">Ver</button><button onclick="openModificar('+i+')" class="flex-1 border rounded-full py-2 text-[13px] font-medium">Modificar</button><button onclick="askEliminar('+i+')" class="flex-1 border border-red-200 text-red-600 rounded-full py-2 text-[13px] font-medium">Eliminar</button></div></div>';
  }).join('');
}
function verProveedor(i){
  var p=cacheProv[i]; var contactos=getContactos(p); var marcas=p.marcas||[];
  var c0 = contactos[0] || {};
  document.getElementById('modalTitle').innerText=p.nombreProveedor||p.nombre||'Proveedor';
  var html='<div class="flex justify-between"><span></span><span class="text- font-medium px-3 py-1 rounded-full '+colorTipo(p.tipo)+'">• '+esc(p.tipo||'')+'</span></div>'
    // CONTACTO a la izquierda (donde estaba CIUDAD), CIUDAD a la derecha
    +'<div class="grid grid-cols-2 gap-x-6 gap-y-3 mt-2 text-">'
    +'<div><p class="text- tracking-wider text-zinc-400 font-semibold">PUESTO</p><p class="font-bold uppercase">'+esc(up(c0.puesto)||'—')+'</p></div>'
    +'<div><p class="text- tracking-wider text-zinc-400 font-semibold">CIUDAD</p><p>'+esc(p.ciudad||'Tijuana')+'</p></div>'
    +'<div><p class="text- tracking-wider text-zinc-400 font-semibold">CONTACTO</p><p class="font-bold uppercase">'+esc(up(c0.nombre)||'—')+'</p></div>'
    +'<div><p class="text- tracking-wider text-zinc-400 font-semibold">TELÉFONO</p><p class="underline">'+esc(c0.telefono||'—')+'</p></div>'
    +'<div class="col-span-2"><p class="text- tracking-wider text-zinc-400 font-semibold">CORREO</p><p><a class="text-red-500 underline" href="mailto:'+esc(c0.email||'')+'">'+esc(c0.email||'—')+'</a></p></div>'
    +'<div class="col-span-2"><p class="text- tracking-wider text-zinc-400 font-semibold">UBICACIÓN / DIRECCIÓN</p><p class="underline">'+esc(p.ubicacion||p.direccion||'')+'</p></div></div>'
    +(contactos.length>1?'<div class="mt-4"><p class="text- tracking-wider text-zinc-400 font-semibold mb-2">OTROS CONTACTOS ('+(contactos.length-1)+')</p>'+contactos.slice(1).map(function(c){ return '<div class="border rounded-xl p-3 bg-zinc-50 mb-2 text-"><b class="uppercase">'+esc(up(c.puesto))+'</b> — <b class="uppercase">'+esc(up(c.nombre))+'</b> — '+esc(c.telefono||'')+' — '+esc(c.email||'')+'</div>'; }).join('')+'</div>':'')
    +'<div class="bg-[#f9f5ee] rounded-xl p-4 mt-4"><p class="text-[11px] tracking-wider text-zinc-500 font-semibold">DATOS DE CRÉDITO Y ENVÍO</p><div class="grid grid-cols-2 gap-3 mt-2 text-[13px]"><div><p class="text-zinc-500 text-[11px]">TIEMPO CRÉDITO</p><p>'+esc(p.tiempoCredito||p.credito||'—')+'</p></div><div><p class="text-zinc-500 text-[11px]">MONTO CRÉDITO</p><p>'+esc(p.montoCredito??'0')+'</p></div><div><p class="text-zinc-500 text-[11px]">MONTO ENVÍO</p><p>'+esc(p.montoEnvio??'0')+'</p></div><div><p class="text-zinc-500 text-[11px]">INCOTERM</p><p>'+(p.incoterm?'<span class="bg-black text-white text-[11px] px-2.5 py-1 rounded-full">'+esc(p.incoterm)+'</span>':'—')+'</p></div></div></div>'
    +'<p class="text-[11px] tracking-wider text-zinc-400 font-semibold mt-4 mb-2">MARCAS ('+marcas.length+')</p><div class="border rounded-xl p-3 flex flex-wrap gap-1.5">'+marcas.map(function(mm){ return '<span class="text-[12px] bg-zinc-100 px-2.5 py-1 rounded-full">'+esc(mm)+'</span>'; }).join('')+'</div>'
    +'<p class="text-[11px] tracking-wider text-zinc-400 font-semibold mt-4 mb-2">CATÁLOGOS ('+(p.catalogos||[]).length+')</p>'+(((p.catalogos||[]).length)?p.catalogos.map(function(c,ci){ return '<button onclick="verCatalogoDe('+i+','+ci+')" class="block w-full text-left border rounded-xl px-3 py-2 mb-1 text-[13px] hover:bg-zinc-50">📄 '+esc(c.nombre)+' — Ver en popup</button>'; }).join(''):'<p class="text-zinc-400 text-[13px]">Sin catálogos</p>')
    +'<div class="flex gap-2 mt-5"><button onclick="closeModal()" class="flex-1 border rounded-full py-2.5 font-semibold">Cerrar</button><button onclick="closeModal();openModificar('+i+')" class="flex-1 bg-[#ff4d00] text-white rounded-full py-2.5 font-bold">Modificar</button></div>';
  document.getElementById('modalBody').innerHTML=html; document.getElementById('modal').classList.remove('hidden');
}
function openAgregar(){ editingId=null; selectedMarcas=new Set(); marcaSearch=''; tempContactos=[{nombre:'',telefono:'',email:''}]; tempCatalogos=[]; showForm('Proveedor',null); }
function openModificar(i){ var p=cacheProv[i]; editingId=p._id; selectedMarcas=new Set(p.marcas||[]); marcaSearch=''; tempContactos=JSON.parse(JSON.stringify(getContactos(p))); tempCatalogos=p.catalogos?JSON.parse(JSON.stringify(p.catalogos)):[]; showForm('Proveedor',p); }
function showForm(title,p){
  document.getElementById('modalTitle').innerText=title;
  var isEdit=!!p;
  var tipoOpts=cacheTipos.map(function(t){ var n=typeof t==='string'?t:(t.nombre||t); return '<option value="'+esc(n)+'" '+(isEdit&&p.tipo===n?'selected':'')+'>'+esc(n)+'</option>'; }).join('');
  var html='<div class="grid grid-cols-1 md:grid-cols-2 gap-3">'
    +'<div class="md:col-span-2"><label class="text-[12px] font-semibold">nombreProveedor *</label><input id="fNombre" value="'+esc(isEdit?(p.nombreProveedor||p.nombre||''):'')+'" class="w-full border border-zinc-200 rounded-xl px-4 py-2.5 text-[14px] mt-1"></div>'
    +'<div><label class="text-[12px] font-semibold">TIPO *</label><select id="fTipoInput" class="w-full border border-zinc-200 rounded-xl px-4 py-2.5 text-[14px] mt-1 bg-white">'+tipoOpts+'</select></div>'
    +'<div><label class="text-[12px] font-semibold">ciudad</label><input id="fCiudad" value="'+esc(isEdit?(p.ciudad||''):'Tijuana')+'" placeholder="Tijuana, Ensenada..." class="w-full border border-zinc-200 rounded-xl px-4 py-2.5 text-[14px] mt-1"></div></div>'
    +'<div id="contactosForm" class="mt-3"></div>'
    +'<div class="mt-3"><label class="text-[12px] font-semibold">ubicación / dirección</label><input id="fDireccion" value="'+esc(isEdit?(p.ubicacion||p.direccion||''):'')+'" placeholder="Blvd. Industrial #123, Tijuana, BC" class="w-full border border-zinc-200 rounded-xl px-4 py-2.5 text-[14px] mt-1"></div>'
    +'<div class="bg-[#f9f5ee] rounded-xl p-4 mt-4"><p class="text-[12px] font-bold">💳 DATOS DE CRÉDITO Y ENVÍO</p><div class="grid grid-cols-2 gap-3 mt-3">'
    +'<div><label class="text-[12px] font-medium">tiempo de crédito</label><select id="fCredito" class="w-full border bg-white rounded-xl px-3 py-2.5 text-[14px] mt-1"><option>Sin crédito</option><option>15 días</option><option>30 días</option><option>45 días</option><option>60 días</option><option>90 días</option></select></div>'
    +'<div><label class="text-[12px] font-medium">monto de crédito</label><input id="fMontoCredito" value="'+esc(isEdit?(p.montoCredito??'0'):'$ 0.00 MXN / USD')+'" class="w-full border bg-white rounded-xl px-3 py-2.5 text-[14px] mt-1"></div>'
    +'<div><label class="text-[12px] font-medium">monto de envío</label><input id="fMontoEnvio" value="'+esc(isEdit?(p.montoEnvio??'0'):'$ 0.00')+'" class="w-full border bg-white rounded-xl px-3 py-2.5 text-[14px] mt-1"></div>'
    +'<div><label class="text-[12px] font-medium">Incoterm</label><select id="fIncoterm" class="w-full border bg-white rounded-xl px-3 py-2.5 text-[14px] mt-1"><option value="">Seleccionar</option><option>EXW</option><option>FCA</option><option>CPT</option><option>CIP</option><option>DAP - Entregado en lugar</option><option>DAP</option><option>DDP</option><option>FOB</option><option>CIF</option></select></div></div></div>'
    +'<div class="flex justify-between items-center mt-4"><p class="text-[12px] font-bold">marcas (selecciona de marcas existentes) - scroll</p><span id="countMarcas" class="text-[11px] bg-zinc-100 px-2.5 py-1 rounded-full">'+selectedMarcas.size+' seleccionadas</span></div>'
    +'<input oninput="marcaSearch=this.value;renderMarcasPicker()" placeholder="🔍 Buscar marca... ej: 【entity-Siemens¦canonical_name=Siemens】, 【entity-3M¦canonical_name=3M】, 【entity-ABB¦canonical_name=ABB】" class="w-full border border-zinc-200 rounded-xl px-4 py-2.5 text-[14px] mt-2">'
    +'<div id="marcasPicker" class="marcas-scroll border border-zinc-100 rounded-xl p-2 mt-2 flex flex-wrap gap-1.5"></div><p class="text-[11px] text-zinc-400 mt-1">Scroll para ver todas • Usa el buscador para filtrar • Solo se muestran 4 en la tarjeta</p>'
    +'<div class="border-t mt-4 pt-4"><div class="flex justify-between"><p class="font-bold text-[14px]">📄 Catálogos PDF - Google Drive</p><button type="button" onclick="handleCatalogoUpload(event)" class="bg-zinc-100 border text-[12px] px-3 py-1 rounded-full cursor-pointer">+ Agregar PDF desde Drive</button></div><div id="catalogosForm" class="mt-2"></div><p class="text-[11px] text-zinc-400 mt-1">Sube el PDF a Drive, compártelo con “Cualquier persona con el enlace” y pega el link aquí. En Mongo solo se guarda el link, no el archivo.</p></div>'
    +'<div class="flex gap-2 mt-5 sticky bottom-0 bg-white py-2"><button onclick="closeModal()" class="flex-1 border rounded-full py-2.5 font-semibold">Cancelar</button><button onclick="guardar()" class="flex-1 bg-[#ff4d00] text-white rounded-full py-2.5 font-bold">Guardar</button></div>';
  document.getElementById('modalBody').innerHTML=html;
  if(isEdit){ document.getElementById('fCredito').value=p.tiempoCredito||'Sin crédito'; document.getElementById('fIncoterm').value=p.incoterm||''; }
  renderContactosForm(); renderMarcasPicker(); renderCatalogosForm();
  document.getElementById('modal').classList.remove('hidden');
}
function renderContactosForm(){
  var c=document.getElementById('contactosForm'); if(!c) return;
  var h='';
  tempContactos.forEach(function(ct,idx){
    h+='<div class="border border-zinc-100 rounded-xl p-3 mb-2 bg-zinc-50/50 relative"><p class="text-[11px] font-bold text-zinc-500 mb-2">'+(idx===0?'CONTACTO PRINCIPAL':'CONTACTO '+(idx+1))+'</p><div class="grid grid-cols-2 gap-2">'
      +'<div><label class="text-[12px] font-medium">puesto</label><input value="'+esc(ct.puesto||'')+'" oninput="tempContactos['+idx+'].puesto=this.value" placeholder="EJ: VENTAS, GERENTE" style="text-transform:uppercase" class="w-full border bg-white rounded-xl px-3 py-2 text-[13px] mt-1"></div>'
      +'<div><label class="text-[12px] font-medium">contacto</label><input value="'+esc(ct.nombre||'')+'" oninput="tempContactos['+idx+'].nombre=this.value" placeholder="Nombre del contacto" style="text-transform:uppercase" class="w-full border bg-white rounded-xl px-3 py-2 text-[13px] mt-1"></div>'
      +'<div><label class="text-[12px] font-medium">telefono</label><input value="'+esc(ct.telefono||'')+'" oninput="tempContactos['+idx+'].telefono=this.value" placeholder="664..." class="w-full border bg-white rounded-xl px-3 py-2 text-[13px] mt-1"></div>'
      +'<div><label class="text-[12px] font-medium">correo '+(idx===0?'*':'')+'</label><input value="'+esc(ct.email||'')+'" oninput="tempContactos['+idx+'].email=this.value" placeholder="ventas@proveedor.com" class="w-full border bg-white rounded-xl px-3 py-2 text-[13px] mt-1"></div></div>'
      +(idx>0?'<button onclick="tempContactos.splice('+idx+',1);renderContactosForm()" class="absolute top-2 right-2 text-red-500 text-[12px]">✕</button>':'')+'</div>';
  });
  h+='<button onclick="tempContactos.push({puesto:\'\',nombre:\'\',telefono:\'\',email:\'\' });renderContactosForm()" class="text-[12px] bg-black text-white px-3 py-1.5 rounded-full">+ Agregar otro contacto</button>';
  c.innerHTML=h;
}
function renderMarcasPicker(){
  var c=document.getElementById('marcasPicker'); if(!c) return;
  var list=cacheMarcas.map(function(m){ return typeof m==='string'?m:(m.nombreMarca||m.nombre||''); }).filter(Boolean);
  if(marcaSearch) list=list.filter(function(n){ return n.toLowerCase().includes(marcaSearch.toLowerCase()); });
  c.innerHTML=list.map(function(n){ var on=selectedMarcas.has(n); return '<button onclick="toggleMarca(\''+esc(n).replace(/'/g,'')+'\')" class="text-[12px] px-2.5 py-1 rounded-full border '+(on?'chip-on':'bg-zinc-50')+'">'+esc(n)+'</button>'; }).join('')||'<p class="text-zinc-400 text-[12px]">Sin marcas</p>';
  var cnt=document.getElementById('countMarcas'); if(cnt) cnt.innerText=selectedMarcas.size+' seleccionadas';
}
function toggleMarca(n){ if(selectedMarcas.has(n)) selectedMarcas.delete(n); else selectedMarcas.add(n); renderMarcasPicker(); }
function renderCatalogosForm(){
  var c=document.getElementById('catalogosForm'); if(!c) return;
  if(!tempCatalogos.length){ c.innerHTML='<p class="text-zinc-400 text-[12px]">Sin catálogos</p>'; return; }
  c.innerHTML=tempCatalogos.map(function(cat,idx){ return '<div class="flex justify-between border rounded-xl px-3 py-2 bg-zinc-50 mb-1"><span class="text-[12px] truncate">📄 '+esc(cat.nombre)+'</span><div class="flex gap-2"><button onclick="verCatalogoTemp('+idx+')" class="text-[11px] bg-black text-white px-2 py-1 rounded-full">Ver</button><button onclick="tempCatalogos.splice('+idx+',1);renderCatalogosForm()" class="text-[11px] border px-2 py-1 rounded-full">Eliminar</button></div></div>'; }).join('');
}
function handleCatalogoUpload(e){
  if(e) e.preventDefault();
  var url = prompt('Pega el link de Google Drive del PDF:');
  if(!url) return;
  var nombre = prompt('Nombre del catálogo:', 'Catalogo.pdf') || 'Catalogo.pdf';
  var id = '';
  var m = url.match(/\/d\/([^\/]+)/);
  if(m) id = m[1];
  var preview = id ? 'https://drive.google.com/file/d/' + id + '/preview' : url;
  tempCatalogos.push({ nombre: nombre, url: preview, driveId: id });
  renderCatalogosForm();
}
function verCatalogoTemp(i){ openCatalogoViewer(tempCatalogos[i].nombre, tempCatalogos[i].url || tempCatalogos[i].data); }
async function verCatalogoDe(i, ci){
  var p = cacheProv[i];
  var cat = p.catalogos[ci];
  // Si es catálogo nuevo de Drive, ya trae url. Si es viejo con base64, pedimos el proveedor completo.
  if(cat && cat.url){
    openCatalogoViewer(cat.nombre, cat.url);
    return;
  }
  try{
    var r = await fetch('/api/proveedores?id=' + p._id);
    var full = await r.json();
    var c2 = (full.catalogos || [])[ci];
    if(c2) openCatalogoViewer(c2.nombre, c2.url || c2.data);
  }catch(e){ alert('No se pudo cargar el catálogo'); }
}
function openCatalogoViewer(nombre, data){
  document.getElementById('catalogoTitle').innerText='📄 '+nombre;
  document.getElementById('catalogoViewer').src=data;
  var dl=document.getElementById('catalogoDownload'); dl.href=data; dl.setAttribute('download',nombre);
  document.getElementById('modalCatalogo').classList.remove('hidden');
}
function closeCatalogo(){ document.getElementById('modalCatalogo').classList.add('hidden'); document.getElementById('catalogoViewer').src=''; }
function closeModal(){ document.getElementById('modal').classList.add('hidden'); }
function closeDel(){ document.getElementById('modalDel').classList.add('hidden'); }
async function guardar(){
  var c0=tempContactos[0]||{};
  var data={ nombreProveedor:document.getElementById('fNombre').value.trim(), nombre:document.getElementById('fNombre').value.trim(), tipo:document.getElementById('fTipoInput').value, ciudad:document.getElementById('fCiudad').value.trim(), contacto:c0.nombre||'', telefono:c0.telefono||'', correo:c0.email||'', email:c0.email||'', ubicacion:document.getElementById('fDireccion').value.trim(), direccion:document.getElementById('fDireccion').value.trim(), tiempoCredito:document.getElementById('fCredito').value, montoCredito:document.getElementById('fMontoCredito').value, montoEnvio:document.getElementById('fMontoEnvio').value, incoterm:document.getElementById('fIncoterm').value, marcas:Array.from(selectedMarcas), contactos:tempContactos.filter(function(x){ return x.nombre||x.telefono||x.email; }), catalogos:tempCatalogos };
  if(!data.nombreProveedor){ alert('Nombre obligatorio'); return; }
  if(editingId){ await fetch('/api/proveedores',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({_id:editingId,...data})}); }
  else { await fetch('/api/proveedores',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}); }
  closeModal(); load();
}
function askEliminar(i){ delIdx=i; document.getElementById('modalDel').classList.remove('hidden'); }
var editMarcaId=null;
function gestionarMarcas(){
  editMarcaId=null;
  document.getElementById('modalTitle').innerText='Gestionar marcas';
  var html='<div class="grid grid-cols-3 gap-2"><input id="mNombre" placeholder="Nombre marca *" class="border rounded-xl px-3 py-2.5 text-[14px]"><input id="mCategoria" placeholder="Categoría" class="border rounded-xl px-3 py-2.5 text-[14px]"><input id="mPais" placeholder="País" class="border rounded-xl px-3 py-2.5 text-[14px]"></div>'
    +'<button onclick="guardarMarca()" class="w-full bg-[#ff4d00] text-white font-bold rounded-full py-2.5 mt-3 text-[14px]">+ Guardar marca</button>'
    +'<div class="mt-4 space-y-2 max-h-[50vh] overflow-auto">'+cacheMarcas.map(function(m,idx){ var n=typeof m==='string'?m:(m.nombreMarca||m.nombre||''); var cat=typeof m==='object'?(m.categoria||''):''; var pais=typeof m==='object'?(m.pais||''):''; return '<div class="bg-[#f9f5ee] rounded-xl px-4 py-3 flex justify-between items-center"><div><b>'+esc(n)+'</b> <span class="text-zinc-500 text-[12px]">'+esc(cat)+(cat&&pais?' · ':'')+esc(pais)+'</span></div><div class="flex gap-2"><button onclick="editarMarca('+idx+')" class="bg-white border rounded-full px-3 py-1 text-[12px]">Editar</button><button onclick="borrarMarca('+idx+')" class="bg-white border border-red-200 text-red-500 rounded-full px-3 py-1 text-[12px]">X</button></div></div>'; }).join('')+'</div>'
    +'<button onclick="closeModal()" class="w-full border rounded-full py-2.5 mt-4 font-semibold">Cerrar</button>';
  document.getElementById('modalBody').innerHTML=html; document.getElementById('modal').classList.remove('hidden');
}
function editarMarca(idx){ var m=cacheMarcas[idx]; var n=typeof m==='string'?m:(m.nombreMarca||m.nombre||''); document.getElementById('mNombre').value=n; document.getElementById('mCategoria').value=(typeof m==='object'&&m.categoria)||''; document.getElementById('mPais').value=(typeof m==='object'&&m.pais)||''; editMarcaId=(typeof m==='object'&&m._id)||null; }
async function guardarMarca(){
  var nombre=document.getElementById('mNombre').value.trim(); if(!nombre) return alert('Nombre marca obligatorio');
  var data={ nombreMarca:nombre, nombre:nombre, categoria:document.getElementById('mCategoria').value.trim(), pais:document.getElementById('mPais').value.trim() };
  if(editMarcaId) await fetch('/api/marcas',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({_id:editMarcaId,...data})});
  else await fetch('/api/marcas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  await load(); gestionarMarcas();
}
async function borrarMarca(idx){ var m=cacheMarcas[idx]; var id=typeof m==='object'?m._id:null; if(!confirm('¿Eliminar marca?')) return; if(id) await fetch('/api/marcas?id='+id,{method:'DELETE'}); await load(); gestionarMarcas(); }
var editTipoId=null;
function gestionarTipos(){
  editTipoId=null;
  document.getElementById('modalTitle').innerText='Gestionar tipos';
  var html='<div class="grid grid-cols-2 gap-2"><select id="tColor" class="border rounded-xl px-3 py-2.5 text-[14px] bg-white"><option value="gray">⚪ Gris - General</option><option value="purple">🟣 Morado</option><option value="blue">🔵 Azul</option><option value="teal">🟢 Verde menta</option><option value="yellow">🟡 Amarillo</option><option value="indigo">🔵 Índigo</option><option value="orange">🟠 Naranja</option><option value="green">🟢 Verde</option><option value="red">🔴 Rojo</option><option value="pink">🩷 Rosa</option></select><input id="tNombre" placeholder="Nombre tipo * (ej: neumatico)" class="border rounded-xl px-3 py-2.5 text-[14px]"></div>'
    +'<input id="tDesc" placeholder="Descripción opcional" class="w-full border rounded-xl px-3 py-2.5 text-[14px] mt-2">'
    +'<button onclick="guardarTipo()" class="w-full bg-[#ff4d00] text-white font-bold rounded-full py-2.5 mt-3 text-[14px]">+ Guardar tipo</button>'
    +'<div class="mt-4 space-y-2 max-h-[50vh] overflow-auto">'+cacheTipos.map(function(t,idx){ var n=typeof t==='string'?t:(t.nombre||t); var col=typeof t==='object'?t.color:'gray'; return '<div class="bg-[#f9f5ee] rounded-xl px-4 py-3 flex justify-between items-center"><span class="text-[12px] font-medium px-2.5 py-1 rounded-full" style="background:'+colorHex(col)+'22;color:'+colorHex(col)+'">• '+esc(n)+'</span><div class="flex gap-2"><button onclick="editarTipo('+idx+')" class="bg-white border rounded-full px-3 py-1 text-[12px]">Editar</button><button onclick="borrarTipo('+idx+')" class="bg-white border border-red-200 text-red-500 rounded-full px-3 py-1 text-[12px]">X</button></div></div>'; }).join('')+'</div>'
    +'<button onclick="closeModal()" class="w-full border rounded-full py-2.5 mt-4 font-semibold">Cerrar</button>';
  document.getElementById('modalBody').innerHTML=html; document.getElementById('modal').classList.remove('hidden');
}
function editarTipo(idx){ var t=cacheTipos[idx]; var n=typeof t==='string'?t:(t.nombre||t); document.getElementById('tNombre').value=n; document.getElementById('tColor').value=(typeof t==='object'&&t.color)||'gray'; document.getElementById('tDesc').value=(typeof t==='object'&&t.descripcion)||''; editTipoId=(typeof t==='object'&&t._id)||null; }
async function guardarTipo(){
  var nombre=document.getElementById('tNombre').value.trim(); if(!nombre) return alert('Nombre tipo obligatorio');
  var data={ nombre:nombre, color:document.getElementById('tColor').value, descripcion:document.getElementById('tDesc').value.trim() };
  if(editTipoId) await fetch('/api/tipos',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({_id:editTipoId,...data})});
  else await fetch('/api/tipos',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  await load(); gestionarTipos();
}
async function borrarTipo(idx){ var t=cacheTipos[idx]; var id=typeof t==='object'?t._id:null; if(!confirm('¿Eliminar tipo?')) return; if(id) await fetch('/api/tipos?id='+id,{method:'DELETE'}); await load(); gestionarTipos(); }
