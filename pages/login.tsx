import { useMemo, useState } from 'react';
import { useRouter } from 'next/router';

type Campus = { id:string; name:string; contacts?:string; curriculum?:string; tutors?:string[] };

function getCampuses(): Campus[] {
  try { return JSON.parse(process.env.NEXT_PUBLIC_CAMPUSES_JSON || '[]'); }
  catch { return []; }
}

export default function LoginPage() {
  const router = useRouter();
  const campuses = useMemo(() => getCampuses(), []);
  const nextPath = (router.query.next as string) || '/feedback';
  const defaultCampusId = campuses[0]?.id ?? (campuses.length === 0 ? 'default' : '');

  const [campusId, setCampusId] = useState<string>(defaultCampusId);
  const [tutor, setTutor] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campus: campusId, tutor, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) throw new Error(data?.error || 'Login failed');

      try {
        localStorage.setItem('st_tutor', tutor);
        localStorage.setItem('st_campus', (campuses.find(c => c.id === campusId)?.name) || campusId);
      } catch {}

      router.replace(nextPath || '/');
    } catch (err: any) {
      setError(err?.message || 'Login failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container">
      <div className="panel" style={{maxWidth:480, margin:'40px auto'}}>
        <div className="panel-title">Success Tutoring</div>
        <p className="help" style={{marginBottom:16}}>Sign in</p>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="help">Campus</label>
            <select
              value={campusId}
              onChange={(e) => setCampusId(e.target.value)}
              className="select"
              required
            >
              {campuses.length > 0 && (<option value="" disabled>Select campus…</option>)}
              {campuses.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
              {campuses.length === 0 && (<option value="default">Default</option>)}
            </select>
          </div>

          <div>
            <label className="help">Tutor</label>
            <input
              value={tutor}
              onChange={(e) => setTutor(e.target.value)}
              className="input"
              placeholder="Type or pick your name"
              required
            />
          </div>

          <div>
            <label className="help">Password</label>
            <div style={{display:'flex', gap:8}}>
              <input
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input"
                placeholder="Enter site password"
                required
              />
              <button type="button" onClick={() => setShowPwd(v => !v)} className="btn">
                {showPwd ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {error && <div className="help" style={{color:'#fca5a5'}}>{error}</div>}

          <button type="submit" disabled={busy} className="btn-primary">
            {busy ? 'Signing in…' : 'Sign in'}
          </button>

          <p className="help">
            You’ll be redirected to <span style={{color:'#e5e5e5'}}>{nextPath}</span> after login.
          </p>
        </form>
      </div>
    </div>
  );
}
