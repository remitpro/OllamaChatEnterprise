// src/app/api/debug-session/route.ts
// src/app/api/debug-session/route.ts
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/authOptions';

export async function GET(request: Request) {
  const cookieHeader = request.headers.get('cookie') ?? '(no cookie header)';
  let session = null;
  let sessionError = null;
  try {
    session = await getServerSession(authOptions);
  } catch (err: any) {
    sessionError = String(err?.stack ?? err);
  }

  return NextResponse.json({
    cookieHeader,
    session,
    sessionError,
  });
}
