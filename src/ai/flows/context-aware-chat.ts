'use server';

/**
 * @fileOverview This file defines a Genkit flow for context-aware chat, enabling the AI to remember previous messages in the conversation.
 *
 * - contextAwareChat - A function that handles the chat with context management.
 * - ContextAwareChatInput - The input type for the contextAwareChat function.
 * - ContextAwareChatOutput - The return type for the contextAwareChat function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ContextAwareChatInputSchema = z.object({
  message: z.string().describe('The current user message.'),
  history: z.array(
    z.object({
      role: z.enum(['user', 'assistant']).describe('The role of the message sender.'),
      content: z.string().describe('The content of the message.'),
    })
  ).optional().describe('The conversation history.'),
  modelName: z.string().describe('The name of the selected Ollama model.'),
});
export type ContextAwareChatInput = z.infer<typeof ContextAwareChatInputSchema>;

const ContextAwareChatOutputSchema = z.object({
  response: z.string().describe('The AI response to the user message.'),
  updatedHistory: z.array(
    z.object({
      role: z.enum(['user', 'assistant']).describe('The role of the message sender.'),
      content: z.string().describe('The content of the message.'),
    })
  ).describe('The updated conversation history including the latest user message and AI response.'),
});
export type ContextAwareChatOutput = z.infer<typeof ContextAwareChatOutputSchema>;

export async function contextAwareChat(input: ContextAwareChatInput): Promise<ContextAwareChatOutput> {
  return contextAwareChatFlow(input);
}

const prompt = ai.definePrompt({
  name: 'contextAwareChatPrompt',
  input: {schema: ContextAwareChatInputSchema},
  output: {schema: ContextAwareChatOutputSchema},
  prompt: `You are a helpful AI assistant. Respond to the user message, taking into account the conversation history to provide contextually relevant and coherent responses.\n\nConversation History:\n{{#each history}}\n  {{role}}: {{content}}\n{{/each}}\n\nUser Message: {{message}}`,
});

const contextAwareChatFlow = ai.defineFlow(
  {
    name: 'contextAwareChatFlow',
    inputSchema: ContextAwareChatInputSchema,
    outputSchema: ContextAwareChatOutputSchema,
  },
  async input => {
    const {message, history = []} = input;

    const {output} = await prompt(input);

    const updatedHistory = [...history, {role: 'user', content: message}, {role: 'assistant', content: output!.response}];

    return {
      response: output!.response,
      updatedHistory,
    };
  }
);
