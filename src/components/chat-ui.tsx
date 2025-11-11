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
import { readStreamableValue } from 'ai/rsc';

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
    <div className="flex h-full w-full">
      <ChatSidebar user={user} chats={chats} models={models} activeChatId={currentChat?.id} />
      <div className="flex flex-col flex-1 h-full">
        {currentChat ? (
          <>
            <header className="flex items-center justify-between p-4 border-b">
              <h2 className="text-lg font-semibold">{currentChat.title}</h2>
              <ModelSelector
                models={models.map(m => m.name)}
                defaultModel={currentChat.modelName}
                chatId={currentChat.id}
              />
            </header>
            <ChatMessages messages={messages} />
            <div className="p-4 border-t bg-background">
              <form onSubmit={handleSubmit} className="relative">
                <Textarea
                  name="message"
                  placeholder={`Message ${currentChat.modelName}...`}
                  className="pr-20"
                  rows={2}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      (e.target as HTMLTextAreaElement).form?.requestSubmit();
                    }
                  }}
                  disabled={isGenerating}
                />
                <Button type="submit" size="icon" className="absolute right-3 top-1/2 -translate-y-1/2" disabled={isGenerating}>
                  <Send className="h-5 w-5" />
                  <span className="sr-only">Send message</span>
                </Button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <Card className="max-w-md">
              <CardContent className="pt-6">
                <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-2xl font-bold mb-2">OllamaChat Enterprise</h2>
                <p className="text-muted-foreground">
                  Select a conversation from the sidebar or start a new one to begin chatting.
                </p>
                <div className="mt-6">
                  <p className="text-sm text-muted-foreground font-semibold flex items-center justify-center gap-2">
                    <MessageSquarePlus className="h-4 w-4"/>
                    Start a New Chat
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Use the "New Chat" button in the sidebar.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}