'use client';

import { useEffect, useRef } from 'react';
import { Bot, User } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { type ChatMessage } from '@/lib/definitions';
import { PlaceHolderImages } from '@/lib/placeholder-images';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

function ParsedMessage({ content }: { content: string }) {
  if (!content) {
    return <span className="animate-pulse">▍</span>;
  }

  return (
    <div className="prose prose-sm dark:prose-invert max-w-none break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ node, inline, className, children, ...props }: any) {
            const match = /language-(\w+)/.exec(className || '');
            return !inline && match ? (
              <SyntaxHighlighter
                {...props}
                style={oneDark}
                language={match[1]}
                PreTag="div"
                className="rounded-md"
              >
                {String(children).replace(/\n$/, '')}
              </SyntaxHighlighter>
            ) : (
              <code {...props} className={cn("bg-muted px-1.5 py-0.5 rounded font-mono text-sm", className)}>
                {children}
              </code>
            );
          }
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export function ChatMessages({ messages }: { messages: ChatMessage[] }) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  const userAvatar = PlaceHolderImages.find(img => img.id === 'user-avatar');

  return (
    <div ref={scrollAreaRef} className="h-full overflow-y-auto p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-8">
        {messages.map((message, index) => {
          const isAssistant = message.role === 'assistant';

          return (
            <div key={index} className={cn('flex gap-4', isAssistant ? 'justify-start' : 'justify-end')}>
              {isAssistant && (
                <Avatar className="h-8 w-8 border shrink-0 mt-1">
                  <AvatarFallback className="bg-primary/10 text-primary">AI</AvatarFallback>
                </Avatar>
              )}

              <div className={cn(
                "relative max-w-[85%] px-5 py-3.5 shadow-sm",
                isAssistant
                  ? "bg-card border rounded-2xl rounded-tl-sm text-foreground"
                  : "bg-primary text-primary-foreground rounded-2xl rounded-tr-sm"
              )}>
                <ParsedMessage content={message.content} />
              </div>

              {!isAssistant && (
                <Avatar className="h-8 w-8 border shrink-0 mt-1">
                  {userAvatar
                    ? <AvatarImage src={userAvatar.imageUrl} alt="User" />
                    : <AvatarFallback>U</AvatarFallback>
                  }
                </Avatar>
              )}
            </div>
          );
        })}
        {/* Spacer for scrolling */}
        <div className="h-4" />
      </div>
    </div>
  );
}