'use client';

import { useState, useEffect, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { MessageSquare, MessageSquarePlus, Send } from 'lucide-react';
import { ChatSidebar } from './chat-sidebar';
import { ModelSelector } from './model-selector';
import { ChatMessages } from './chat-messages';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';
import { sendMessage } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { type User, type ChatSession, type OllamaModel, type ChatMessage } from '@/lib/definitions';
import { Card, CardContent } from './ui/card';
import { readStreamableValue } from '@ai-sdk/rsc';

interface ChatUIProps {
  user: User;
  chats: Pick<ChatSession, 'id' | 'title'>[];
  models: OllamaModel[];
  initialChat: ChatSession | null;
}

export function ChatUI({ user, chats, models, initialChat }: ChatUIProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [currentChat, setCurrentChat] = useState(initialChat);
  const [messages, setMessages] = useState<ChatMessage[]>(initialChat?.messages || []);
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    setCurrentChat(initialChat);
    setMessages(initialChat?.messages || []);
  }, [initialChat]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentChat || !input.trim()) return;

    setIsGenerating(true);
    const optimisticMessage: ChatMessage = { role: 'user', content: input };
    const currentMessages = [...messages, optimisticMessage];
    setMessages(currentMessages);
    setInput('');

    try {
      const { stream } = await sendMessage(currentChat.id, messages, input);

      let assistantResponse = '';
      setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

      for await (const delta of readStreamableValue(stream)) {
        assistantResponse += delta;
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1] = { role: 'assistant', content: assistantResponse };
          return newMessages;
        });
      }

      // Refresh chat list if it was a new chat
      const chatId = searchParams.get('chatId');
      if (chatId && !chats.some(c => c.id === chatId)) {
        router.refresh();
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'An error occurred.',
        description: 'Could not get a response from the model.',
      });
      setMessages(prev => prev.slice(0, -1)); // remove optimistic message
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background divide-x">
      <ChatSidebar user={user} chats={chats} models={models} activeChatId={currentChat?.id} />
      <div className="flex flex-col flex-1 h-full relative">
        {currentChat ? (
          <>
            <header className="flex h-16 items-center justify-between px-6 border-b shrink-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-10 w-full">
              <div className="flex flex-col">
                <h2 className="text-sm font-semibold truncate max-w-[200px] md:max-w-md lg:max-w-xl">{currentChat.title}</h2>
                <span className="text-xs text-muted-foreground truncate">{currentChat.modelName}</span>
              </div>
              <div className="flex items-center gap-2">
                <ModelSelector
                  models={models.map(m => m.name)}
                  defaultModel={currentChat.modelName}
                  chatId={currentChat.id}
                />
              </div>
            </header>

            <div className="flex-1 overflow-hidden relative">
              <ChatMessages messages={messages} />
            </div>

            <div className="p-4 shrink-0 bg-gradient-to-t from-background via-background to-transparent pt-10 px-0">
              <div className="max-w-3xl mx-auto px-4">
                <form onSubmit={handleSubmit} className="relative shadow-xl rounded-2xl border bg-background focus-within:ring-1 focus-within:ring-ring">
                  <Textarea
                    name="message"
                    placeholder={`Message ${currentChat.modelName}...`}
                    className="min-h-[60px] w-full resize-none border-0 bg-transparent py-4 pl-4 pr-16 text-base focus-visible:ring-0 placeholder:text-muted-foreground/50"
                    rows={1}
                    value={input}
                    onChange={(e) => {
                      setInput(e.target.value);
                      e.target.style.height = 'auto';
                      e.target.style.height = `${e.target.scrollHeight}px`;
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        (e.target as HTMLTextAreaElement).form?.requestSubmit();
                      }
                    }}
                    disabled={isGenerating}
                    style={{ maxHeight: '200px' }}
                  />
                  <div className="absolute right-3 bottom-3">
                    <Button type="submit" size="icon" disabled={isGenerating || !input.trim()} className="h-8 w-8 rounded-full transition-all">
                      <Send className="h-4 w-4" />
                      <span className="sr-only">Send message</span>
                    </Button>
                  </div>
                </form>
                <p className="text-[10px] text-center text-muted-foreground mt-2 opacity-70">
                  AI can make mistakes. Please double-check important responses.
                </p>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col h-full items-center justify-center p-8 bg-muted/10">
            <div className="w-full max-w-2xl space-y-8 text-center">
              <div className="space-y-4">
                <div className="bg-primary/5 p-4 rounded-full w-20 h-20 mx-auto flex items-center justify-center">
                  <MessageSquare className="h-10 w-10 text-primary" />
                </div>
                <h2 className="text-3xl font-semibold tracking-tight">How can I help you today?</h2>
                <p className="text-muted-foreground text-lg">Select a model and start chatting to get assistance with your tasks.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                {[
                  { title: "Explain a concept", desc: "Learn about complex topics simply", icon: "🎓" },
                  { title: "Write code", desc: "Generate snippets or full functions", icon: "💻" },
                  { title: "Draft content", desc: "Emails, blogs, or reports", icon: "📝" },
                  { title: "Analyze data", desc: "Get insights from patterns", icon: "📊" }
                ].map((card, i) => (
                  <button key={i} onClick={() => {
                    // This would optimally focus the input, but simple redirect for now or handled by parent
                    const form = document.querySelector('form');
                    if (form) {
                      const input = form.querySelector('textarea');
                      if (input) input.focus();
                    }
                  }} className="group p-6 rounded-xl border bg-card hover:bg-muted/50 hover:border-primary/50 transition-all shadow-sm">
                    <div className="flex items-start justify-between">
                      <span className="text-2xl mb-2">{card.icon}</span>
                      <Send className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
                    </div>
                    <h3 className="font-semibold">{card.title}</h3>
                    <p className="text-sm text-muted-foreground">{card.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
