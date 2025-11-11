'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { addMessageToChat, createChat, getChat, updateChatModel as dbUpdateChatModel } from '@/lib/data';
import { type OllamaModel } from '@/lib/definitions';
import { contextAwareChat } from '@/ai/flows/context-aware-chat';

const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://localhost:11434';

export async function getOllamaModels(): Promise<OllamaModel[]> {
  try {
    const response = await fetch(`${OLLAMA_HOST}/api/tags`);
    if (!response.ok) {
      throw new Error(`Failed to fetch models: ${response.statusText}`);
    }
    const data = await response.json();
    return data.models || [];
  } catch (error) {
    console.error('Could not connect to Ollama. Please ensure it is running.', error);
    return [];
  }
}

export async function startNewChat(modelName: string) {
  const session = await getSession();
  if (!session.isLoggedIn) {
    redirect('/login');
  }
  const chat = await createChat(session.userId, modelName);
  redirect(`/?chatId=${chat.id}`);
}

export async function updateChatModel(chatId: string, modelName: string) {
  const session = await getSession();
  if (!session.isLoggedIn) {
    throw new Error('Unauthorized');
  }
  await dbUpdateChatModel(chatId, modelName);
  revalidatePath('/');
}

export async function sendMessage(chatId: string, formData: FormData) {
  const messageContent = formData.get('message') as string;
  if (!messageContent) return { error: 'Message is required' };

  const session = await getSession();
  if (!session.isLoggedIn) throw new Error('Unauthorized');

  const chat = await getChat(chatId, session.userId);
  if (!chat) throw new Error('Chat not found');

  const userMessage = { role: 'user', content: messageContent };
  await addMessageToChat(chatId, userMessage);

  revalidatePath('/', 'layout');

  try {
    const aiResponse = await contextAwareChat({
      message: messageContent,
      history: chat.messages.map(m => ({ role: m.role, content: m.content })),
      modelName: chat.modelName,
    });
    
    const assistantMessage = { role: 'assistant' as const, content: aiResponse.response };
    await addMessageToChat(chatId, assistantMessage);

    revalidatePath('/', 'layout');
    return { message: assistantMessage };

  } catch(error) {
    console.error(error);
    const errorMessage = { role: 'assistant' as const, content: 'Sorry, I encountered an error. Please ensure Ollama is running and the selected model is available.' };
    return { message: errorMessage }
  }
}
