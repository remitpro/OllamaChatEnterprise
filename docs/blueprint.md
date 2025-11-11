# **App Name**: OllamaChat Enterprise

## Core Features:

- Model Listing: Fetch and display a list of models from the Ollama server API.
- Streaming Text Generation: Send text generation requests to the Ollama server and display responses in real-time.
- Context Management: Automatically include conversation history in each request to the Ollama API to maintain context using a tool that incorporates historical details in ongoing text generation.
- User Authentication: Authenticate users and manage sessions to persist preferences and history.
- Persistent Chat History: Save and retrieve chat histories tied to user IDs using a REST API backend.
- Model Selection Persistence: Allow users to select and persist their preferred Ollama model for the current session.
- New Conversation: Allow users to start a new chat session with the currently selected model and clear previous conversation history.

## Style Guidelines:

- Primary color: Dark slate blue (#37718E) to evoke trust and enterprise readiness.
- Background color: Very light grayish-blue (#F0F4F8) to keep focus on the UI.
- Accent color: Vivid purple (#A044FF) to indicate interactive elements.
- Body and headline font: 'Inter', a grotesque-style sans-serif, for a neutral, objective feel. 
- Code font: 'Source Code Pro' for displaying code snippets.
- Use a set of simple, professional line icons from a library like FontAwesome or Remix Icon.
- Subtle, professional animations for loading states and transitions to maintain user engagement without being distracting.