import { useEffect, useMemo, useRef, useState } from 'react';
import Header from '../components/Header';
import StudentPicker from '../components/StudentPicker';
import { fetchCSV, Row } from '../lib/csv';
import { renderTemplate, subjectLine } from '../lib/tokens';

type TopicRow = {
  Year: string; Subject: string; Strand?: string; Lesson?: string; Topic?: string;
  Template?: string; ['Template 1']?: string; ['Template 2']?: string; ['Template 3']?: string;
};

export default function FeedbackPage(){
  const [student, setStudent] = useState('');
  const [pronouns, setPronouns] = useState('');
  const [year, setYear] = useState('');
  const [subject, setSubject] = useState('');
  const [strand, setStrand] = useState('');
  const [lesson, setLesson] = useState('');
  const [topic, setTopic] = useState('');
  const [template, setTemplate] = useState('Template will load...');
  const [rows, setRows] = useState<TopicRow[]>([]);
  const [preview, setPreview] = useState({ subject:'', body:'' });
  const topRef = useRef<HTMLDivElement>(null);
  const scrollTop = () => topRef.current?.scrollIntoView({ behavior:'smooth' });

  useEffect(()=>{
    const url = process.env.NEXT_PUBLIC_CURRICULUM_CSV_URL || '';
    if(!url) return;
    fetchCSV(url).then((rs:Row[])=>{
      const map = rs.map(r=> ({
        Year: r.Year || r.year || '',
        Subject: r.Subject || r.subject || '',
        Strand: r.Strand || r.strand || '',
        Lesson: r.Lesson || r.lesson || '',
        Topic: r.Topic || r.topic || '',
        Template: r.Template || r['Template 1'] || '',
        ['Template 1']: r['Template 1'] || '',
        ['Template 2']: r['Template 2'] || '',
        ['Template 3']: r['Template 3'] || ''
      }));
      setRows(map);
    }).catch(()=>{});
  },[]);

  const years = useMemo(()=> Array.from(new Set(rows.map(r=>r.Year))).filter(Boolean), [rows]);
  const subjects = useMemo(()=> Array.from(new Set(rows.filter(r=>!year || r.Year===year).map(r=>r.Subject))).filter(Boolean), [rows, year]);
  const strands = useMemo(()=> Array.from(new Set(rows.filter(r=>(!year || r.Year===year) && (!subject || r.Subject===subject)).map(r=>r.Strand))).filter(Boolean), [rows, year, subject]);
  const lessons = useMemo(()=> Array.from(new Set(rows.filter(r=>(!year || r.Year===year) && (!subject || r.Subject===subject) && (!strand || r.Strand===strand)).map(r=>r.Lesson))).filter(Boolean), [rows, year, subject, strand]);
  const topics = useMemo(()=> Array.from(new Set(rows.filter(r=>(!year || r.Year===year) && (!subject || r.Subject===subject) && (!strand || r.Strand===strand) && (!lesson || r.Lesson===lesson)).map(r=>r.Topic))).filter(Boolean), [rows, year, subject, strand, lesson]);

  useEffect(()=>{
    // auto-pick template when topic selected
    const row = rows.find(r =>
      r.Year===year && r.Subject===subject && (!strand || r.Strand===strand) && (!lesson || r.Lesson===lesson) && r.Topic===topic
    );
    const t = row?.Template || row?.['Template 1'] || '';
    if (t) setTemplate(t);
  }, [year, subject, strand, lesson, topic, rows]);

  useEffect(()=>{
    const subj = subjectLine(student, subject, topic);
    const body = renderTemplate(template||'', { name: student, topic, pronouns });
    setPreview({ subject: subj, body });
  }, [student, subject, topic, template, pronouns]);

  async function send(){
    if (!student) return alert('Pick a student first.');
    try{
      const parentEmail = ''; // Optional: include if present in CSV mapping if needed
      const res = await fetch('/api/send-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: parentEmail || process.env.NEXT_PUBLIC_FEEDBACK_TEST_EMAIL || '',
          subject: preview.subject,
          text: preview.body
        })
      });
      const j = await res.json();
      if (!j?.ok) throw new Error(j?.error || 'Send failed');
      alert('Sent to parent.');
    }catch(e:any){ alert(e?.message || 'Send failed'); }
  }

  function clearAll(){
    setStudent(''); setPronouns(''); setYear(''); setSubject(''); setStrand(''); setLesson(''); setTopic(''); setTemplate('Template will load...'); scrollTop();
  }

  return (
    <div>
      <div ref={topRef} />
      <Header />
      <main className="container">
        <section className="panel">
          <div className="panel-title">Feedback Flow</div>
          <div className="row">
            <div>
              <div className="help">Student</div>
              <StudentPicker value={student} onChange={setStudent} onPronouns={setPronouns} required />
            </div>
          </div>

          <div className="row" style={{marginTop:12}}>
            <div>
              <div className="help">Year</div>
              <select className="select" value={year} onChange={e=>setYear(e.target.value)}>
                <option value="">Select year...</option>
                {years.map(y=><option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div>
              <div className="help">Subject</div>
              <select className="select" value={subject} onChange={e=>setSubject(e.target.value)}>
                <option value="">Select subject...</option>
                {subjects.map(s=><option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="row" style={{marginTop:12}}>
            <div>
              <div className="help">Strand</div>
              <select className="select" value={strand} onChange={e=>setStrand(e.target.value)}>
                <option value="">Select strand...</option>
                {strands.map(s=><option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <div className="help">Lesson</div>
              <select className="select" value={lesson} onChange={e=>setLesson(e.target.value)}>
                <option value="">Select lesson...</option>
                {lessons.map(s=><option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="row" style={{marginTop:12}}>
            <div>
              <div className="help">Topic</div>
              <select className="select" value={topic} onChange={e=>setTopic(e.target.value)}>
                <option value="">Will load from curriculum</option>
                {topics.map(t=><option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div style={{marginTop:12}}>
            <div className="help">Template</div>
            <textarea className="input" rows={8} value={template} onChange={e=>setTemplate(e.target.value)} />
          </div>

          <div style={{marginTop:12}}>
            <div className="help">Email Preview</div>
            <div className="panel" style={{background:'#0f0f0f'}}>
              <div style={{fontWeight:700, marginBottom:8}}>{preview.subject || 'Subject will auto-fill'}</div>
              <pre style={{whiteSpace:'pre-wrap', margin:0, fontFamily:'inherit'}}>{preview.body}</pre>
            </div>
          </div>

          <div className="sticky-actions">
            <button className="btn-primary" onClick={send}>Send to Parent</button>
            <button className="btn" onClick={clearAll}>Clear</button>
            <button className="btn" onClick={()=>window.scrollTo({top:0, behavior:'smooth'})}>Return to top</button>
          </div>
        </section>

        <div className="footer">© Success Tutoring Parramatta · Theme: dark/orange</div>
      </main>
    </div>
  );
}
