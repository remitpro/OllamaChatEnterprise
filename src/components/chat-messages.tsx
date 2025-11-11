'use client';

import { useEffect, useRef } from 'react';
import { Bot, User } from 'lucide-react';
import { useTypewriter } from '@/hooks/use-typewriter';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { type ChatMessage } from '@/lib/definitions';
import { PlaceHolderImages } from '@/lib/placeholder-images';

function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="mt-4 rounded-md bg-secondary p-4">
      <code className="font-code text-secondary-foreground">{code}</code>
    </pre>
  );
}

function ParsedMessage({ content }: { content: string }) {
  const parts = content.split(/```([\s\S]*?)```/g);

  return (
    <div className="prose prose-sm dark:prose-invert max-w-none">
      {parts.map((part, index) => {
        if (index % 2 === 1) {
          // This is a code block
          return <CodeBlock key={index} code={part.trim()} />;
        } else {
          return part.split('\n').map((line, lineIndex) => (
            <p key={`${index}-${lineIndex}`} className="mb-2 last:mb-0">{line}</p>
          ));
        }
      })}
    </div>
  );
}

export function ChatMessages({ messages }: { messages: ChatMessage[] }) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const lastMessage = messages[messages.length - 1];
  const isLastMessageAssistant = lastMessage?.role === 'assistant';
  
  const displayedAssistantResponse = useTypewriter(
    isLastMessageAssistant ? lastMessage.content : '',
    10
  );

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages, displayedAssistantResponse]);

  const userAvatar = PlaceHolderImages.find(img => img.id === 'user-avatar');

  return (
    <div ref={scrollAreaRef} className="flex-1 overflow-y-auto p-6 space-y-6">
      {messages.map((message, index) => {
        const isAssistant = message.role === 'assistant';
        const isLastAndStreaming = isLastMessageAssistant && index === messages.length - 1;
        const displayContent = isLastAndStreaming ? displayedAssistantResponse : message.content;
        
        return (
          <div key={index} className={cn('flex items-start gap-4', isAssistant ? '' : 'justify-end')}>
            {isAssistant && (
              <Avatar className="h-8 w-8 border">
                <AvatarFallback><Bot className="h-5 w-5" /></AvatarFallback>
              </Avatar>
            )}
            <div className={cn(
              "max-w-xl rounded-lg p-4 text-sm",
              isAssistant ? "bg-secondary" : "bg-primary text-primary-foreground"
            )}>
              <ParsedMessage content={displayContent} />
            </div>
            {!isAssistant && (
              <Avatar className="h-8 w-8 border">
                {userAvatar && <AvatarImage src={userAvatar.imageUrl} alt="User avatar" data-ai-hint={userAvatar.imageHint} />}
                <AvatarFallback><User className="h-5 w-5" /></AvatarFallback>
              </Avatar>
            )}
          </div>
        );
      })}
    </div>
  );
}
