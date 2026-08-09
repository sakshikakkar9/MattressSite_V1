import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import * as jose from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'mattress_jwt_secret_phrase';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Let auth API and login screens be publicly accessible
  if (pathname.startsWith('/login') || pathname.startsWith('/api/auth')) {
    return NextResponse.next();
  }

  const adminSession = request.cookies.get('mattress_admin_session');

  // Silent 404 gate: If no session, return a rewrite to Next.js default 404
  if (!adminSession) {
    const url = request.nextUrl.clone();
    url.pathname = '/404';
    return NextResponse.rewrite(url);
  }

  try {
    const token = adminSession.value;
    const secret = new TextEncoder().encode(JWT_SECRET);

    // Verify JWT
    const { payload } = await jose.jwtVerify(token, secret);

    if (payload.role !== 'admin') {
      const url = request.nextUrl.clone();
      url.pathname = '/404';
      return NextResponse.rewrite(url);
    }
  } catch (error) {
    console.error('Admin middleware session validation failed:', error);
    const url = request.nextUrl.clone();
    url.pathname = '/404';
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|images|uploads).*)'],
};
