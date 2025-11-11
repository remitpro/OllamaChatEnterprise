import { MessageSquareTerminal } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <MessageSquareTerminal className="h-8 w-8 text-primary" />
      <h1 className="text-xl font-bold tracking-tight">OllamaChat</h1>
    </div>
  );
}
