'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { USERS, type User } from './data';

const COOKIE_NAME = 'ollamachat_session';

export type Session = User & {
  isLoggedIn: true;
} | {
  isLoggedIn: false;
};

export async function getSession(): Promise<Session> {
  const cookie = cookies().get(COOKIE_NAME);
  if (!cookie?.value) {
    return { isLoggedIn: false };
  }

  const user = USERS.find(u => u.id === cookie.value);
  if (!user) {
    // Cookie is invalid, clear it
    cookies().delete(COOKIE_NAME);
    return { isLoggedIn: false };
  }

  return { ...user, isLoggedIn: true };
}

export async function signIn(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Email and password are required.' };
  }

  // This is a mock authentication. In a real app, you would validate the password.
  const user = USERS.find(u => u.email === email);

  if (!user) {
    return { error: 'Invalid credentials.' };
  }

  cookies().set(COOKIE_NAME, user.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7, // One week
    path: '/',
  });
  
  redirect('/');
}

export async function signOut() {
  cookies().delete(COOKIE_NAME);
  redirect('/login');
}
