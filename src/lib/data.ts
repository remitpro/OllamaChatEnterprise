import { type ChatMessage, type ChatSession, type User } from './definitions';
import { unstable_noStore as noStore } from 'next/cache';

// Mock Data
export const USERS: User[] = [
  { id: '1', name: 'Admin User', email: 'admin@example.com' },
];

let CHATS: ChatSession[] = [
  {
    id: '1',
    userId: '1',
    title: 'Getting Started with Next.js',
    modelName: 'llama3',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    messages: [
      { role: 'user', content: 'What is Next.js?' },
      { role: 'assistant', content: 'Next.js is a React framework for building full-stack web applications. It’s used by some of the world’s largest companies.' },
    ],
  },
  {
    id: '2',
    userId: '1',
    title: 'History of the Roman Empire',
    modelName: 'mistral',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    messages: [
       { role: 'user', content: 'Tell me about the Roman Empire.' },
       { role: 'assistant', content: 'The Roman Empire was one of the most influential civilizations in world history. It began in Rome in 753 BC.' },
    ],
  }
];

// Data Access Functions
export async function getChats(userId: string): Promise<Pick<ChatSession, 'id' | 'title'>[]> {
  noStore();
  return CHATS
    .filter(chat => chat.userId === userId)
    .map(({ id, title }) => ({ id, title }))
    .sort((a, b) => b.id.localeCompare(a.id));
}

export async function getChat(chatId: string, userId: string): Promise<ChatSession | null> {
  noStore();
  const chat = CHATS.find(chat => chat.id === chatId && chat.userId === userId);
  return chat || null;
}

export async function createChat(userId: string, modelName: string): Promise<ChatSession> {
  noStore();
  const newChat: ChatSession = {
    id: String(CHATS.length + 1),
    userId,
    title: 'New Conversation',
    modelName,
    createdAt: new Date().toISOString(),
    messages: [],
  };
  CHATS.push(newChat);
  return newChat;
}

export async function addMessageToChat(chatId: string, message: ChatMessage): Promise<void> {
  noStore();
  const chatIndex = CHATS.findIndex(chat => chat.id === chatId);
  if (chatIndex !== -1) {
    CHATS[chatIndex].messages.push(message);

    // If this is the first user message, set the title
    if (CHATS[chatIndex].messages.length === 1 && message.role === 'user') {
      const newTitle = message.content.split(' ').slice(0, 5).join(' ');
      CHATS[chatIndex].title = newTitle.length < message.content.length ? `${newTitle}...` : newTitle;
    }
  }
}

export async function updateChatModel(chatId: string, modelName: string): Promise<void> {
  noStore();
  const chatIndex = CHATS.findIndex(chat => chat.id === chatId);
  if (chatIndex !== -1) {
    CHATS[chatIndex].modelName = modelName;
  }
}
