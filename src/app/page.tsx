import { getSession } from '@/lib/auth';
import { getChat, getChats } from '@/lib/data';
import { getOllamaModels } from './actions';
import { ChatUI } from '@/components/chat-ui';

export default async function Home({ searchParams }: { searchParams: { chatId?: string } }) {
  const session = await getSession();
  const chats = await getChats(session.userId);
  const models = await getOllamaModels();

  const chat = searchParams.chatId ? await getChat(searchParams.chatId, session.userId) : null;

  return (
    <main className="h-screen w-screen overflow-hidden">
      <ChatUI
        user={session}
        chats={chats}
        models={models}
        initialChat={chat}
      />
    </main>
  );
}
