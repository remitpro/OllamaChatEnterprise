# **OllamaChat Enterprise**

### *Modern, Secure, Enterprise-Ready Chat Interface for Ollama Models*

OllamaChat Enterprise is a full-stack AI chat application designed for robust, private, and secure enterprise deployments. It communicates directly with your local or remote Ollama server, offering a premium user experience comparable to top-tier commercial AI services.

The platform relies on **Next.js 14+** for a performant frontend and server-side actions, **Drizzle/Prisma** for database management, and **Ollama** for running local LLMs securely.

---

# **🚀 Quick Start Guide**

Follow these steps to get the application running on your local machine.

### **1. Prerequisites**

Ensure you have the following installed:

*   **Node.js 18+**
*   **Ollama** (Running locally)
*   **Git**

### **2. Setup Ollama**

1.  Download and install Ollama from [ollama.com](https://ollama.com).
2.  Start the Ollama server:
    ```bash
    ollama serve
    ```
3.  Pull a model to use (e.g., Llama 3 or Mistral):
    ```bash
    ollama pull llama3
    ```

### **3. Installation**

Clone the repository and install dependencies:

```bash
git clone <repository-url>
cd OllamaChatEnterprise
npm install
```

### **4. Environment Configuration**

1.  Copy the example environment file:
    ```bash
    cp .env.example .env
    ```
2.  Open `.env` and configure your settings:
    ```ini
    # Database (Defaults to local SQLite for dev)
    DATABASE_URL="file:./dev.db"

    # Ollama URL (Default)
    OLLAMA_HOST="http://localhost:11434"

    # NextAuth (Generate a secret for production)
    NEXTAUTH_SECRET="development-secret-key"
    NEXTAUTH_URL="http://localhost:3000"
    ```

### **5. Database Setup**

Initialize the database schema:

```bash
# Push schema to the database
npx prisma db push

# (Optional) Seed the database with a test user
npx prisma db seed
```

### **6. Run the Application**

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

# **📦 Core Features**

## **1. Dynamic Model Support**
The app automatically fetches *all* available models from your running Ollama instance.
*   **Auto-Discovery**: No manual config needed; if `ollama list` shows it, the app sees it.
*   **Session Persistence**: Remembers your selected model per chat.

## **2. Enterprise-Grade UI**
*   **Streaming Responses**: Real-time token generation with smooth rendering.
*   **Markdown Support**: Full rendering for bold, italics, lists, and tables.
*   **Syntax Highlighting**: Professional code blocks with language detection and syntax coloring.
*   **Responsive Design**: Mobile-friendly layout using Tailwind CSS.

## **3. Robust Connectivity**
*   **Direct SDK Integration**: Uses the official `ollama` JavaScript SDK for reliable streams.
*   **Health Checks**: Automatically detects if Ollama is offline or unresponsive.
*   **Error Handling**: Provides clear, actionable error messages to users.

## **4. Data Persistence**
*   **Chat History**: All conversations and messages are stored in a local SQLite/Postgres database.
*   **Context Awareness**: Chats remember previous messages for coherent multi-turn conversations.

---

# **🛠 Tech Stack**

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Framework** | **Next.js 15 (App Router)** | React Server Components & Server Actions |
| **Language** | **TypeScript** | Type-safe development |
| **Styling** | **Tailwind CSS** | Utility-first styling with Shadcn/UI components |
| **AI Driver** | **Ollama SDK** | Direct communication with local LLMs |
| **Database** | **SQLite / Prisma** | Local development database and ORM |
| **Auth** | **NextAuth.js** | Secure session management |

---

# **📚 Documentation**

### **Directory Structure**

```
src/
├── app/              # Next.js App Router pages and API routes
├── actions.ts        # Server Actions (Ollama communication)
├── components/       # React UI components (Chat, Sidebar, etc.)
├── lib/              # Utilities, Database client, & Types
├── prisma/           # Database schema and seed scripts
└── ai/               # (Legacy) Genkit configuration
```

### **Troubleshooting**

**"Ollama connection failed"**
*   Ensure Ollama is running (`ollama serve`).
*   Check if `OLLAMA_HOST` in `.env` matches your setup (usually `http://localhost:11434`).

**"Model not found"**
*   Run `ollama list` in your terminal to see installed models.
*   Run `ollama pull <model_name>` to install the missing model.

**"Database errors"**
*   Delete `dev.db` and run `npx prisma db push` to reset the database.

---

# **📞 Support**

For internal support or feature requests, please contact the engineering team.
