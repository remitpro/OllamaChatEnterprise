// src/lib/auth.ts
'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { prisma } from './prisma';
import bcrypt from 'bcryptjs'; // Edge-safe pure JS

const COOKIE_NAME = 'ollamachat_session';

export type Session =
  | { isLoggedIn: true; id: string; name?: string | null; email?: string | null }
  | { isLoggedIn: false };

/**
 * getSession - returns session info based on cookie.
 */
export async function getSession(): Promise<Session> {
  const cookieStore = await cookies(); // <- awaited
  const cookie = cookieStore.get(COOKIE_NAME);

  if (!cookie?.value) return { isLoggedIn: false };

  const user = await prisma.user.findUnique({
    where: { id: cookie.value },
    select: { id: true, name: true, email: true },
  });

  if (!user) {
    cookieStore.delete(COOKIE_NAME); // clear invalid cookie
    return { isLoggedIn: false };
  }

  return { isLoggedIn: true, id: user.id, name: user.name, email: user.email };
}

/**
 * signIn - validates credentials and sets a cookie.
 */
export async function signIn(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');

  if (!email || !password) {
    return { error: 'Email and password are required.' };
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, password: true, name: true, email: true },
  });

  if (!user || !user.password) return { error: 'Invalid credentials.' };

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return { error: 'Invalid credentials.' };

  const cookieStore = await cookies(); // <- awaited here too
  cookieStore.set(COOKIE_NAME, user.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7, // 1 week
    path: '/',
  });

  // useful for debugging:
  // console.log('signIn: set cookie for user', user.id);

  redirect('/');
}

/**
 * signOut - clears cookie and redirects to login.
 */
export async function signOut() {
  const cookieStore = await cookies(); // <- awaited
  cookieStore.delete(COOKIE_NAME);
  redirect('/login');
}
