import type { NextApiRequest, NextApiResponse } from 'next';
import nodemailer from 'nodemailer';

function coalesce<T=any>(obj:any, keys:string[], def?:T): T|undefined {
  for(const k of keys){
    if (obj && typeof obj === 'object' && k in obj) return obj[k];
  }
  return def;
}

export default async function handler(req:NextApiRequest, res:NextApiResponse){
  if (req.method!=='POST') return res.status(405).end();
  try{
    const to = coalesce<string>(req.body, ['to','email','recipient','parent'], '');
    const subject = coalesce<string>(req.body, ['subject','title'], 'Success Tutoring Feedback');
    const text = coalesce<string>(req.body, ['text','body','message'], '');

    const user = process.env.MAIL_USER||'';
    const pass = process.env.MAIL_PASS||'';
    const replyTo = process.env.REPLY_TO || user;
    if (!user || !pass) return res.status(500).json({ ok:false, error:'MAIL_USER/MAIL_PASS missing' });

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass }
    });

    const fromName = process.env.NEXT_PUBLIC_CAMPUS_NAME || 'Success Tutoring';
    const info = await transporter.sendMail({
      from: `${fromName} <${user}>`,
      to,
      subject,
      text,
      replyTo
    });
    res.json({ ok:true, id: info.messageId });
  }catch(e:any){
    res.status(500).json({ ok:false, error:String(e?.message||e) });
  }
}
