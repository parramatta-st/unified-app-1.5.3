export type Row = Record<string,string>;

function parseCSV(text:string): Row[] {
  const rows:string[]=[]; let cur=''; let inQ=false;
  for(let i=0;i<text.length;i++){
    const ch=text[i];
    if(ch==='"'){ if(inQ && text[i+1]==='"'){cur+='"'; i++;} else inQ=!inQ; }
    else if(ch==='\n' && !inQ){ rows.push(cur); cur=''; }
    else cur+=ch;
  }
  if(cur) rows.push(cur);
  const parsed = rows.map(r=>{
    const cells:string[]=[]; let c=''; let iq=false;
    for(let i=0;i<r.length;i++){ const ch=r[i];
      if(ch==='"'){ if(iq && r[i+1]==='"'){ c+='"'; i++; } else iq=!iq; }
      else if(ch===',' && !iq){ cells.push(c); c=''; }
      else c+=ch;
    } cells.push(c); return cells;
  });
  if(!parsed.length) return [];
  const header = parsed[0].map(h=>h.trim());
  return parsed.slice(1).map(cols=>{
    const obj:Row = {}; header.forEach((h,i)=> obj[h]=cols[i]??''); return obj;
  });
}

export async function fetchCSV(url:string): Promise<Row[]> {
  const r = await fetch(url, { cache: 'no-store' });
  const t = await r.text();
  return parseCSV(t);
}
