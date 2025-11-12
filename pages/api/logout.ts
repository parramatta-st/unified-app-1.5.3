import type { NextApiRequest, NextApiResponse } from 'next';
import { serialize } from 'cookie';

export default function handler(req:NextApiRequest, res:NextApiResponse) {
  res.setHeader('Set-Cookie', serialize('st_auth','',{ path:'/', maxAge:-1 }));
  res.redirect('/login');
}
