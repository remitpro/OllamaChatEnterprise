// File: src/lib/authOptions.ts
import { PrismaAdapter } from '@next-auth/prisma-adapter';
import { prisma } from './prisma';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import type { AuthOptions, SessionStrategy } from 'next-auth';

export const authOptions: AuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: 'jwt' as SessionStrategy, // explicit typing
  },
  cookies: {
    sessionToken: {
      name: `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax', // works across localhost ports in dev
        path: '/',
        secure: process.env.NODE_ENV === 'production', // true only in production
      },
    },
  },
  callbacks: {
    // Persist the user.id to the token right after sign in
    async jwt({ token, user }) {
      if (user?.id) token.id = user.id;
      return token;
    },
    // Make the id available on `session.user`
    async session({ session, token }) {
      if (token?.id) {
        session.user = { ...(session.user ?? {}), id: token.id };
      }
      return session;
    },
  },
  debug: process.env.NODE_ENV !== 'production',
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        try {
          console.log('[NextAuth] authorize called', {
            email: credentials?.email ? '<present>' : '<missing>',
          });

          if (!credentials?.email || !credentials?.password) {
            console.log('[NextAuth] missing credentials');
            return null;
          }

          const user = await prisma.user.findUnique({
            where: { email: credentials.email },
            select: { id: true, name: true, email: true, password: true },
          });

          if (!user) {
            console.log('[NextAuth] user not found for', credentials.email);
            return null;
          }

          if (!user.password) {
            console.log('[NextAuth] user has no password set', user.id);
            return null;
          }

          const valid = await bcrypt.compare(credentials.password, user.password);
          console.log('[NextAuth] password valid?', valid);

          if (!valid) return null;

          return { id: user.id, name: user.name, email: user.email };
        } catch (err) {
          console.error('[NextAuth] authorize error', err);
          return null;
        }
      },
    }),
  ],
  pages: {
    signIn: '/login',
  },
  secret: process.env.NEXTAUTH_SECRET,
};
