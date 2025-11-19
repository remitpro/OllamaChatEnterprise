import { getServerSession } from 'next-auth/next';
import { authOptions } from './authOptions';
import { prisma } from './prisma';

type SessionReturn =
  | { isLoggedIn: true; userId: string; name?: string | null; email?: string | null }
  | { isLoggedIn: false };

export async function getSession(): Promise<SessionReturn> {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return { isLoggedIn: false };
  }

  // find full user record to return userId
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return { isLoggedIn: false };

  return {
    isLoggedIn: true,
    userId: user.id,
    name: user.name,
    email: user.email,
  };
}
