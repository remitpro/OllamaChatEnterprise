// src/middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

// Middleware that protects routes using NextAuth's JWT
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Skip public assets and API routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next();
  }

  // Read token from cookies
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  console.log('🔐 Middleware check', { pathname, hasToken: !!token });

  // 1. If user not logged in and not already on /login, redirect there
  if (!token && pathname !== '/login') {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('callbackUrl', req.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. If user IS logged in and tries to access /login, redirect to /
  if (token && pathname === '/login') {
    return NextResponse.redirect(new URL('/', req.url));
  }

  // 3. Otherwise, continue
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next|favicon.ico|api).*)'],
};
