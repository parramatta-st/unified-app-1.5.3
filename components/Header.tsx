import Link from 'next/link';
import { useRouter } from 'next/router';

export default function Header(){
  const r = useRouter();
  const at = (p:string) => r.pathname.startsWith(p);
  return (
    <header className="header">
      <div className="brand">
        Success<br/>Tutoring <span className="accent">Portal</span>
      </div>
      <div className="spacer" />
      <nav className="nav">
        <Link href="/feedback" className={`btn ${at('/feedback')?'btn-ghost':''}`}>Feedback</Link>
        <Link href="/print" className={`btn ${at('/print')?'btn-ghost':''}`}>Print</Link>
        <Link href="/api/logout" className="btn">Logout</Link>
      </nav>
    </header>
  );
}
