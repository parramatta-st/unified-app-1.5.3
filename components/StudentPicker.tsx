import { useEffect, useMemo, useRef, useState } from 'react';

export type Student = { name: string; email?: string; pronouns?: string };

function parseCSV(text:string): Record<string,string>[] {
  // Simple CSV parser with quotes support
  const rows:string[] = [];
  let cur=''; let inQ=false;
  for (let i=0;i<text.length;i++){
    const ch=text[i];
    if (ch==='"'){
      if (inQ && text[i+1]==='"'){ cur+='"'; i++; }
      else inQ=!inQ;
    } else if (ch==='\n' && !inQ){
      rows.push(cur); cur='';
    } else {
      cur+=ch;
    }
  }
  if (cur) rows.push(cur);
  const parsed = rows.map(r=>{
    const cells:string[]=[];
    let c=''; let iq=false;
    for(let i=0;i<r.length;i++){
      const ch=r[i];
      if (ch==='"'){
        if (iq && r[i+1]==='"'){ c+='"'; i++; }
        else iq=!iq;
      } else if (ch===',' && !iq){ cells.push(c); c=''; }
      else { c+=ch; }
    }
    cells.push(c);
    return cells;
  });
  if (!parsed.length) return [];
  const header = parsed[0].map(h=>h.trim());
  return parsed.slice(1).map(cells=>{
    const obj:Record<string,string>={};
    header.forEach((h,idx)=>obj[h]=cells[idx]??'');
    return obj;
  });
}

async function fetchStudents(url:string): Promise<Student[]> {
  const res = await fetch(url, { cache: 'no-store' });
  const text = await res.text();
  const rows = parseCSV(text);
  const list:Student[] = rows.map(r => ({
    name: r.name || r.Name || r.student || r.Student || '',
    email: r.email || r.Email || r.parentEmail || '',
    pronouns: r.pronouns || r.Pronouns || ''
  })).filter(s => s.name);
  // Deduplicate by email or name
  const seen = new Set<string>();
  const dedup:Student[]=[];
  for(const s of list){
    const key = (s.email||s.name).toLowerCase();
    if(!seen.has(key)){ seen.add(key); dedup.push(s); }
  }
  return dedup;
}

export default function StudentPicker(props:{value:string; onChange:(v:string)=>void; onPronouns?:(p:string)=>void; required?:boolean}){
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState<Student[]>([]);
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<Student|null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e:MouseEvent){
      if(!rootRef.current) return;
      if (!rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  },[]);

  useEffect(()=>{
    // fetch on first focus
    if(!open || all.length) return;
    const url = process.env.NEXT_PUBLIC_CONTACTS_CSV_URL || '';
    if (!url) return;
    fetchStudents(url).then(setAll).catch(()=>{});
  }, [open, all.length]);

  useEffect(()=>{
    if (picked){
      props.onChange(picked.name);
      props.onPronouns?.(picked.pronouns||'');
      setQuery('');
    }
  }, [picked]);

  const filtered = useMemo(()=>{
    const q = query.toLowerCase().trim();
    if(!q) return all.slice(0,50);
    return all.filter(s =>
      s.name.toLowerCase().includes(q) || (s.email||'').toLowerCase().includes(q)
    ).slice(0,50);
  }, [query, all]);

  return (
    <div className="studentpicker" ref={rootRef}>
      <input
        className="input"
        placeholder="Search name or email..."
        value={open ? query : (props.value || '')}
        onChange={e => setQuery(e.target.value)}
        onFocus={() => setOpen(true)}
        required={props.required}
      />
      {open && filtered.length>0 && (
        <div className="panel" style={{marginTop:8,maxHeight:220,overflow:'auto'}}>
          {filtered.map(s => (
            <div key={(s.email||s.name)} className="table-row" style={{gridTemplateColumns:'1fr'}} onClick={()=>{ setPicked(s); setOpen(false); }}>
              <div><strong>{s.name}</strong>{s.email?` · ${s.email}`:''}</div>
            </div>
          ))}
        </div>
      )}
      <style jsx>{`
        .studentpicker { position: relative; }
      `}</style>
    </div>
  );
}
