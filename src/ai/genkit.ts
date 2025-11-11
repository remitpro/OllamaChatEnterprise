import {genkit, ModelReference} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

const ollamaModel = process.env.OLLAMA_MODEL || 'llama3';

export const ai = genkit({
  plugins: [googleAI()],
  model: `googleai/${ollamaModel}`,
});