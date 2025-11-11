'use server';

/**
 * @fileOverview This file defines a Genkit flow for context-aware chat, enabling the AI to remember previous messages in the conversation.
 *
 * - streamChat - A function that handles the chat with context management and streams the response.
 * - ChatInput - The input type for the streamChat function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import {type GenerateRequest} from 'genkit/generate';

const ChatInputSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(['user', 'assistant']).describe('The role of the message sender.'),
      content: z.string().describe('The content of the message.'),
    })
  ).optional().describe('The conversation history.'),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

export async function streamChat(input: ChatInput) {
  return contextAwareChatFlow(input);
}

const contextAwareChatFlow = ai.defineFlow(
  {
    name: 'contextAwareChatFlow',
    inputSchema: ChatInputSchema,
    outputSchema: z.any(),
  },
  async input => {
    const history: GenerateRequest['history'] = input.messages?.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      content: [{text: msg.content}]
    })) || [];
    
    return ai.generate({
      history,
      prompt: '', // The prompt is implicitly the last user message in history
      stream: true,
    });
  }
);
