import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  const url = req.nextUrl;
  const isProtected = url.pathname.startsWith('/feedback') || url.pathname.startsWith('/print');
  if (!isProtected) return NextResponse.next();

  const auth = req.cookies.get('st_auth')?.value;
  if (auth !== '1') {
    const login = new URL('/login', url.origin);
    login.searchParams.set('next', url.pathname + url.search);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/feedback/:path*','/print/:path*']
};
