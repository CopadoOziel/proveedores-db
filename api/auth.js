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