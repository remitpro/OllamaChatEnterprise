'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { addMessageToChat, createChat, getChat, updateChatModel as dbUpdateChatModel } from '@/lib/data';
import { type OllamaModel } from '@/lib/definitions';
import { streamChat } from '@/ai/flows/context-aware-chat';
import { createStreamableValue } from '@ai-sdk/rsc';

const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://localhost:11434';

export async function getOllamaModels(): Promise<OllamaModel[]> {
  try {
    const response = await fetch(`${OLLAMA_HOST}/api/tags`, {
      next: { revalidate: 60 }, // Cache model list for 60 seconds
      signal: AbortSignal.timeout(5000), // 5 second timeout
    });

    if (!response.ok) {
      console.error(`Ollama health check failed: ${response.status} ${response.statusText}`);
      return [];
    }

    const data = await response.json();

    if (!data.models || !Array.isArray(data.models)) {
      console.warn('Ollama returned invalid model data format:', data);
      return [];
    }

    // Sort models alphabetically for better UX
    return data.models.sort((a: any, b: any) => a.name.localeCompare(b.name));

  } catch (error) {
    // Only log the full error in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Failed to connect to Ollama:', error);
    } else {
      console.error('Ollama connection failed (check OLLAMA_HOST or service status).');
    }
    return [];
  }
}

export async function startNewChat(modelName: string) {
  const userId = 'default-user';
  const chat = await createChat(userId, modelName);
  redirect(`/?chatId=${chat.id}`);
}

export async function updateChatModel(chatId: string, modelName: string) {
  await dbUpdateChatModel(chatId, modelName);
  revalidatePath('/');
}

export async function sendMessage(chatId: string, messages: { role: 'user' | 'assistant'; content: string }[], messageContent: string) {
  const userId = 'default-user';
  const chat = await getChat(chatId, userId);
  if (!chat) throw new Error('Chat not found');

  const userMessage = { role: 'user' as const, content: messageContent };
  await addMessageToChat(chatId, userMessage);
  revalidatePath('/', 'layout');

  const stream = createStreamableValue('');

  // Initialize Ollama client
  const { Ollama } = await import('ollama'); // dynamic import to avoid potential build issues if not present
  const ollama = new Ollama({ host: OLLAMA_HOST });

  (async () => {
    try {
      // Use the official Ollama SDK for reliable streaming
      const responseStream = await ollama.chat({
        model: chat.modelName,
        messages: messages.map(m => ({ role: m.role, content: m.content })).concat([{ role: 'user', content: messageContent }]),
        stream: true,
      });

      let accumulatedResponse = '';
      for await (const part of responseStream) {
        const text = part.message.content;
        accumulatedResponse += text;
        stream.update(text);
      }

      const assistantMessage = { role: 'assistant' as const, content: accumulatedResponse };
      await addMessageToChat(chatId, assistantMessage);
      revalidatePath('/', 'layout');

      stream.done();
    } catch (error: any) {
      console.error('Streaming error during Ollama chat:', error);
      const errorMessage = error.message || 'Unknown error occurred.';
      stream.done(`Error: ${errorMessage}. \n\nCheck that Ollama is running and model '${chat.modelName}' is installed.`);
    }
  })();

  return { stream: stream.value };
}
