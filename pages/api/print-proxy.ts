import type { NextApiRequest, NextApiResponse } from 'next';

async function proxy(req:NextApiRequest, res:NextApiResponse){
  const base = process.env.PRINT_API_URL;
  const token = process.env.PRINT_API_TOKEN;
  const timeout = parseInt(process.env.PRINT_PROXY_TIMEOUT_MS || '15000', 10);
  if (!base) return res.status(500).json({ ok:false, error:'PRINT_API_URL missing' });
  const u = new URL('/api', base);
  const action = String(req.query.action||'').toLowerCase();
  let path = '';
  if (action==='health') path='/api/health';
  else if (action==='catalog') path='/api/catalog';
  else if (action==='print') path='/api/print';
  else if (action==='print-topic') path='/api/print-topic';
  else return res.status(400).json({ ok:false, error:'Unknown action' });

  const target = base.replace(/\/$/,'') + path;
  const controller = new AbortController();
  const id = setTimeout(()=>controller.abort(), timeout);
  try{
    const r = await fetch(target,{
      method: req.method,
      headers: { 'Content-Type': 'application/json', 'X-PRINT-TOKEN': token||'' },
      body: req.method==='POST' ? JSON.stringify(req.body||{}) : undefined,
      signal: controller.signal
    });
    clearTimeout(id);
    const text = await r.text();
    try{
      const data = JSON.parse(text);
      return res.status(r.status).json(data);
    }catch{
      return res.status(r.status).json({ raw:text });
    }
  }catch(e:any){
    clearTimeout(id);
    return res.status(502).json({ ok:false, error:String(e?.message||e) });
  }
}

export default proxy;
