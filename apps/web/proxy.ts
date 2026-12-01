import { NextRequest, NextResponse } from 'next/server';

/**
 * Route protection. Presence of the access cookie is the gate — the API
 * remains the real authority (cookie might be expired; the app then
 * refreshes or redirects to login). Server components make the final call.
 */
const PROTECTED_PREFIXES = ['/me', '/topics', '/practice', '/scenarios', '/lessons', '/studio'];
const AUTH_PAGES = ['/login', '/register'];

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasSession = req.cookies.has('jt_access') || req.cookies.has('jt_refresh');

  if (PROTECTED_PREFIXES.some((p) => pathname.startsWith(p)) && !hasSession) {
    const login = new URL('/login', req.url);
    login.searchParams.set('next', pathname);
    return NextResponse.redirect(login);
  }

  if (AUTH_PAGES.some((p) => pathname.startsWith(p)) && hasSession) {
    return NextResponse.redirect(new URL('/', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/me/:path*', '/topics/:path*', '/practice/:path*', '/scenarios/:path*', '/lessons/:path*', '/studio/:path*', '/login', '/register']
};
