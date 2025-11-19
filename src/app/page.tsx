// src/app/page.tsx
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/authOptions';
import { getChat, getChats } from '@/lib/data';
import { getOllamaModels } from './actions';
import { ChatUI } from '@/components/chat-ui';
import { redirect } from 'next/navigation';

export default async function Home({
  searchParams,
}: {
  searchParams?: { chatId?: string };
}) {
  // Wait for the logged-in session
  const session = await getServerSession(authOptions);
  if (!session) return redirect('/login');

  const userId = (session.user as any)?.id;
  if (!userId) return redirect('/login');

  // Fetch chats and models
  const chats = await getChats(userId);
  const models = await getOllamaModels();

  let initialChat = null;

  // Await searchParams before using it (Next.js requires this)
  const params = await searchParams;
  const chatId = params?.chatId;

  if (chatId) {
    initialChat = await getChat(chatId, userId);

    // If initialChat exists but has no title or a default placeholder, set it from first message
    if (initialChat) {
      const titleIsMissingOrPlaceholder =
        !initialChat.title ||
        /^new conversation$/i.test(initialChat.title) ||
        initialChat.title.trim().length === 0;

      if (titleIsMissingOrPlaceholder) {
        // Prefer the first user message as a title, otherwise first message
        const firstUserMessage = initialChat.messages?.find((m) => m.role === 'user');
        const firstMessage = firstUserMessage ?? initialChat.messages?.[0];

        if (firstMessage && firstMessage.content) {
          // Trim to a sensible length
          initialChat.title = firstMessage.content.trim().slice(0, 50);
        }
      }
    }
  }

  // Merge initialChat into chats array so the title appears correctly
  const chatsList = initialChat
    ? chats.map((c) => (c.id === initialChat!.id ? initialChat! : c))
    : chats;

  // Shape user object for ChatUI
  const sessionUser = {
    id: userId,
    name: (session.user as any)?.name ?? null,
    email: (session.user as any)?.email ?? null,
  };

  return (
    <main className="h-screen w-screen overflow-hidden">
      <ChatUI
        user={sessionUser as any}
        chats={chatsList}
        models={models}
        initialChat={initialChat}
      />
    </main>
  );
}
