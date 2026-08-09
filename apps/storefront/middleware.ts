import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect /account and its subroutes (except /account/login)
  if (pathname.startsWith('/account') && pathname !== '/account/login') {
    const sessionCookie = request.cookies.get('mattress_session');

    if (!sessionCookie) {
      const loginUrl = new URL('/account/login', request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/account/:path*'],
};
