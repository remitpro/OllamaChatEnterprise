'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { addMessageToChat, createChat, getChat, updateChatModel as dbUpdateChatModel } from '@/lib/data';
import { type OllamaModel } from '@/lib/definitions';
import { streamChat } from '@/ai/flows/context-aware-chat';
import { createStreamableValue } from 'ai/rsc';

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

export async function sendMessage(chatId: string, messages: { role: 'user' | 'assistant'; content: string }[], messageContent: string) {
  const session = await getSession();
  if (!session.isLoggedIn) throw new Error('Unauthorized');

  const chat = await getChat(chatId, session.userId);
  if (!chat) throw new Error('Chat not found');

  const userMessage = { role: 'user' as const, content: messageContent };
  await addMessageToChat(chatId, userMessage);
  revalidatePath('/', 'layout');

  const stream = createStreamableValue('');

  (async () => {
    try {
      const { stream: responseStream, response: responsePromise } = await streamChat({
        messages: [...messages, userMessage],
      });

      let accumulatedResponse = '';
      for await (const chunk of responseStream) {
        accumulatedResponse += chunk;
        stream.update(chunk);
      }
      
      const assistantMessage = { role: 'assistant' as const, content: accumulatedResponse };
      await addMessageToChat(chatId, assistantMessage);
      revalidatePath('/', 'layout');

      stream.done();
    } catch (error) {
      console.error(error);
      stream.done('Sorry, I encountered an error. Please ensure Ollama is running and the selected model is available.');
    }
  })();
  
  return { stream: stream.value };
}
