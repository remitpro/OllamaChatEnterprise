export interface OllamaModel {
  name: string;
  modified_at: string;
  size: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatSession {
  id: string;
  userId: string;
  modelName: string;
  createdAt: string;
  messages: ChatMessage[];
  title: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
}
