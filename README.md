
# **OllamaChat Enterprise**

### *Modern, Secure, Enterprise-Ready Chat Interface for Ollama Models*

OllamaChat Enterprise is a cross-platform AI chat application designed for secure enterprise deployments. It communicates directly with an Ollama server, supports authenticated multi-user access, real-time streaming responses, persistent conversation history, and flexible model selection.

The application is optimized for organizations that want to expose AI model capabilities to employees while retaining full control of data, context management, user preferences, and policy compliance.

---

# **📦 Core Features**

## **1. Model Listing**

The app fetches and displays all available models from the Ollama Server using the `/api/tags` endpoint.
Users can:

* View available models
* Select a default model per session
* Persist selection on the server

## **2. Streaming Text Generation**

Supports real-time, token-streaming responses from the Ollama `/api/generate` endpoint.

Features:

* Streamed response display with smooth animations
* Graceful interruption handling (cancel generation)
* Auto-scroll to latest messages

## **3. Context Management**

OllamaChat Enterprise maintains deep conversational context using:

* The full message history per conversation
* Automatic inclusion of prior messages in API requests
* A background context tool that retrieves historical chat data and auto-injects it into prompts

Context management ensures continuity, coherent reasoning, and better LLM output.

## **4. User Authentication**

A secure authentication system handles:

* Email/password or OAuth login
* Session management
* Token-based request authorization
* Server-side verification
* User preference persistence (default model, theme, etc.)

Auth is required to access any chat features.

## **5. Persistent Chat History**

All chat messages are saved per user via a REST API backend.

Users can:

* Retrieve previous chats
* Continue old conversations
* Delete conversations
* Start new ones

The backend ensures concurrency-safe writes and fast retrieval.

## **6. Model Selection Persistence**

After login, users can choose a model from Ollama:

* Model preference is stored in the backend
* Auto-selected on next login/session
* Can be changed anytime during a conversation

## **7. New Conversation**

Users can start a fresh chat session:

* Clears the UI message list
* Initializes an empty history object
* Continues using the selected model
* Ensures old context is not sent accidentally

---

# **🛠 Technology Overview**

| Layer          | Technology                      | Purpose                                 |
| -------------- | ------------------------------- | --------------------------------------- |
| **Frontend**   | React / Expo                    | Cross-platform UI (Web + Mobile)        |
| **Backend**    | Node.js / REST API              | Authentication, user + chat persistence |
| **LLM Engine** | Ollama Server                   | Model hosting + inference               |
| **Storage**    | Database (PostgreSQL / MongoDB) | User, session, chat history             |

---

# **🎨 UI & Style Guidelines**

The app follows a clean, enterprise-ready aesthetic designed for clarity and trust.

### **Colors**

| Usage      | Hex         | Description                          |
| ---------- | ----------- | ------------------------------------ |
| Primary    | **#37718E** | Dark slate blue — trust, seriousness |
| Background | **#F0F4F8** | Light grayish-blue — low-distraction |
| Accent     | **#A044FF** | Vivid purple — interaction & focus   |

### **Typography**

* **Inter** (Headings & Body)
  *Modern grotesk, neutral, ideal for enterprise design*
* **Source Code Pro** (Code blocks)
  *Perfect for AI model outputs or generated code snippets*

### **Icons**

* FontAwesome or Remix Icon
* Use professional line icons only (thin, modern)
* Consistent stroke width

### **Animations**

* Subtle fade/slide transitions for message loading
* Smooth progress indicators for streaming responses
* Gentle micro-interactions for button presses and hover states
* No distracting or exaggerated animations

---

# **📱 Application Structure**

```
OllamaChat-Enterprise/
│
├── frontend/
│   ├── web/               # Web interface
│   └── app/               # Expo mobile app
│
├── backend/               # Authentication + history API
│
└── config/                # Environment variables and deployment configs
```

---

# **🚀 API Interactions**

## **1. Fetch Model List**

`GET /ollama/api/tags`

## **2. Generate Text (Streaming)**

`POST /ollama/api/generate`

Payload example:

```json
{
  "model": "llama3",
  "stream": true,
  "messages": [
    { "role": "user", "content": "Hello!" }
  ]
}
```

## **3. Authentication**

* `POST /auth/login`
* `POST /auth/register`
* `POST /auth/logout`

## **4. Chat History**

* `GET /chats`
* `POST /chats/:id/messages`
* `DELETE /chats/:id`

Model preference:

* `POST /users/preference`

---

# **🧩 Context Engine**

OllamaChat uses a background tool that:

1. Fetches historical message memory
2. Extracts relevant context (RAG-like)
3. Injects it automatically into the prompt
4. Sends combined context + new input to Ollama

This enhances:

* Consistency
* Long conversations
* Domain-specific chats

---

# **🔐 Security**

* HTTPS enforced
* Secure cookie or JWT strategy
* User-bound data storage
* Rate limiting on message endpoints
* Audit logs for admin visibility
* Sanitized messages to prevent prompt injection

---

# **📦 Installation & Setup**

## **1. Clone Repository**

```bash
git clone https://github.com/<org>/OllamaChat-Enterprise.git
cd OllamaChat-Enterprise
```

## **2. Start Backend**

```bash
cd backend
npm install
npm run dev
```

## **3. Start Web Client**

```bash
cd frontend/web
npm install
npm run dev
```

## **4. Start Mobile App**

```bash
cd frontend/app
npm install
npx expo start
```

Make sure your **Ollama server is running locally or remotely**:

```bash
ollama serve
```

---

# **📘 User Guide (Summary)**

### **Login**

Authenticate securely to access the chat space.

### **Select Model**

Choose one of the available Ollama models.
Your selection is saved automatically.

### **Start Chatting**

* Send messages to the model
* See streamed responses
* History is saved automatically

### **Start a New Conversation**

Click “New Chat” to reset context and start fresh.

---

# **🧪 Testing**

Run component + integration tests:

```bash
npm run test
```

Tests include:

* Authentication flows
* Chat UI
* Streaming message handler
* History persistence

---

# **📄 License**

This application is licensed for enterprise internal use.
Contact the software owner for commercial licensing details.

---

# **📞 Support**

For technical assistance:

📧 **Support:** [info@remitpro.io](mailto:info@remitpro.io)
🔧 **Engineering Team:** [info@remitpro.io](mailto:info@remitpro.io)

