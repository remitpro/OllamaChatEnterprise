'use client';

import Link from 'next/link';
import { MessageSquare, MessageSquarePlus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { UserNav } from './user-nav';
import { Logo } from './logo';
import { startNewChat } from '@/app/actions';
import { type User, type ChatSession, type OllamaModel } from '@/lib/definitions';
import { useFormStatus } from 'react-dom';

interface ChatSidebarProps {
  user: User;
  chats: Pick<ChatSession, 'id' | 'title'>[];
  models: OllamaModel[];
  activeChatId?: string;
}

function NewChatButton({ defaultModel }: { defaultModel: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full justify-start gap-2">
      <MessageSquarePlus className="h-5 w-5" />
      New Chat
    </Button>
  );
}

export function ChatSidebar({ user, chats, models, activeChatId }: ChatSidebarProps) {
  const defaultModel = models.length > 0 ? models[0].name : 'llama3';

  return (
    <aside className="h-full w-full max-w-xs flex flex-col border-r bg-secondary/20 dark:bg-card">
      <div className="p-4 border-b">
        <Logo />
      </div>
      <div className="p-4">
        <form action={() => startNewChat(defaultModel)}>
          <NewChatButton defaultModel={defaultModel} />
        </form>
      </div>
      <ScrollArea className="flex-1 px-4">
        <p className="px-2 text-xs font-semibold text-muted-foreground mb-2">History</p>
        <nav className="grid gap-1">
          {chats.map(chat => (
            <Link key={chat.id} href={`/?chatId=${chat.id}`}>
              <Button
                variant="ghost"
                className={cn(
                  'w-full justify-start gap-2',
                  activeChatId === chat.id && 'bg-primary/10 text-primary hover:bg-primary/10 hover:text-primary'
                )}
              >
                <MessageSquare className="h-4 w-4" />
                <span className="truncate">{chat.title}</span>
              </Button>
            </Link>
          ))}
        </nav>
      </ScrollArea>
      <div className="p-4 border-t">
        <UserNav user={user} />
      </div>
    </aside>
  );
}
