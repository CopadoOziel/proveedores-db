export default async function handler(req, res){
  if(req.method!=='POST') return res.status(405).json({ reason:'Method not allowed' });
  try{
    const body = typeof req.body==='string' ? JSON.parse(req.body) : req.body;
    const input = (body.password||'').trim();
    const validas = ['Dagal2026DBProveeñ', 'Dagal2026DBProveen', 'Dagal2026Prv'];
    if(validas.includes(input)) return res.status(200).json({ ok:true });
    return res.status(401).json({ ok:false, reason:'PASSWORD_DIFERENTE' });
  }catch(e){
    return res.status(500).json({ reason:'ERROR_AUTH: ' + String(e.message||e) });
  }
}