import type { NextApiRequest, NextApiResponse } from 'next';
import { serialize } from 'cookie';

export default function handler(req:NextApiRequest, res:NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();
  const { password } = req.body || {};
  const ok = (password && process.env.TUTOR_PASSWORD && password === process.env.TUTOR_PASSWORD);
  if (!ok) return res.status(401).json({ ok:false, error:'Invalid password' });
  res.setHeader('Set-Cookie', serialize('st_auth','1',{ path:'/', httpOnly:false, sameSite:'lax', maxAge:60*60*12 }));
  res.json({ ok:true });
}
