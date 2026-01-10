import { genkit } from 'genkit';
import { ollama } from 'genkitx-ollama';

const ollamaHost = process.env.OLLAMA_HOST || 'http://localhost:11434';
const ollamaModel = process.env.OLLAMA_MODEL || 'llama3.1';

// We need to initialize Genkit with the list of models available in Ollama.
// Since genkit() is a top-level initialization, we'll try to fetch them synchronously or defaults.
// However, since we can't do top-level await in all envs easily without ESM, 
// we will register a generous list of common models and also trust the plugin might handle others.

// A better approach for this specific "local" app is to just configure the plugin.
// If the plugin requires explicit model registration, we must list them.
// To avoid blocking startup with a fetch, we will pre-register common models 
// AND allow the user to easily add more via env if needed, or we just register a generic set.

// ACTUALLY, checking the docs/types, passing `models` is optional but if provided it acts as an allowlist/registry.
// If we want to support ANY model, we might need to register them.
// Let's create a factory function or just register a large list of known models.

const COMMON_MODELS = [
  'llama2', 'llama2:13b', 'llama2-uncensored',
  'llama3', 'llama3:8b', 'llama3:70b',
  'llama3.1', 'llama3.1:8b', 'llama3.1:70b',
  'llama3.2', 'llama3.2:1b', 'llama3.2:3b',
  'mistral', 'mistral-openorca',
  'codellama', 'codellama:7b', 'codellama:13b', 'codellama:34b', 'codellama:70b',
  'phi', 'phi3',
  'gemma', 'gemma:2b', 'gemma:7b',
  'qwen', 'qwen2', 'qwen2.5-coder',
  'openhermes', 'gpt-oss:120b-cloud',
  'deepseek-coder', 'deepseek-llm',
  // Add common "latest" tags
  'llama3:latest', 'llama3.1:latest', 'llama3.2:latest', 'mistral:latest'
];

export const ai = genkit({
  plugins: [
    ollama({
      serverAddress: ollamaHost,
      models: COMMON_MODELS.map(name => ({ name })),
    }),
  ],
  model: `ollama/${ollamaModel}`,
});