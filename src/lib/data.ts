// src/lib/data.ts
import { prisma } from './prisma';
import { type ChatMessage, type ChatSession } from './definitions';

/**
 * Data layer backed by Prisma/Postgres.
 * Functions mirror previous API used by your server actions.
 */

/**
 * Returns a list of chats (id + title) for the given user, ordered by updatedAt desc.
 */
export async function getChats(userId: string): Promise<Pick<ChatSession, 'id' | 'title'>[]> {
  const chats = await prisma.chat.findMany({
    where: { userId },
    select: { id: true, title: true },
    orderBy: { updatedAt: 'desc' },
  });

  // typed parameter to avoid implicit 'any'
  return chats.map((c: { id: string; title: string }) => ({ id: c.id, title: c.title }));
}

/**
 * Returns a single chat with messages (messages ordered ascending).
 */
export async function getChat(chatId: string, userId: string): Promise<ChatSession | null> {
  const chat = await prisma.chat.findFirst({
    where: { id: chatId, userId },
    include: { messages: { orderBy: { createdAt: 'asc' } } },
  });
  if (!chat) return null;
  return {
    id: chat.id,
    userId: chat.userId,
    modelName: chat.modelName,
    title: chat.title,
    createdAt: chat.createdAt.toISOString(),
    // typed parameter to avoid implicit 'any'
    messages: chat.messages.map((m: { role: string; content: string }) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
  };
}

/**
 * Create a new chat for the user.
 */
export async function createChat(userId: string, modelName: string): Promise<ChatSession> {
  const chat = await prisma.chat.create({
    data: {
      userId,
      title: 'New Conversation',
      modelName,
    },
    include: { messages: true },
  });
  return {
    id: chat.id,
    userId: chat.userId,
    title: chat.title,
    modelName: chat.modelName,
    createdAt: chat.createdAt.toISOString(),
    messages: [],
  };
}

/**
 * Add a message to a chat (final message).
 *
 * - Creates the message.
 * - Updates chat.updatedAt.
 * - If this is the first persisted user message for the chat, update the chat.title
 *   atomically in the same transaction (prevents title reverting to "New Conversation").
 */
export async function addMessageToChat(chatId: string, message: ChatMessage): Promise<void> {
  await prisma.$transaction(async (tx) => {
    // create the message
    await tx.message.create({
      data: {
        chatId,
        role: message.role,
        content: message.content,
        status: 'done',
      },
    });

    // update chat.updatedAt
    await tx.chat.update({
      where: { id: chatId },
      data: { updatedAt: new Date() },
    });

    // If this is a user message, check if it's the first persisted message and update title
    if (message.role === 'user') {
      // Count how many user messages exist now (including the one we just created)
      const userMessageCount = await tx.message.count({
        where: { chatId, role: 'user' },
      });

      // If this is the first persisted user message, update the chat title.
      if (userMessageCount === 1) {
        // Create a concise title (first 5 words or first 50 chars)
        const newTitle = message.content
          .split(/\s+/)
          .slice(0, 5)
          .join(' ')
          .trim();

        const finalTitle = newTitle.length > 0
          ? (newTitle.length < message.content.length ? `${newTitle}...` : newTitle)
          : undefined;

        if (finalTitle) {
          await tx.chat.update({
            where: { id: chatId },
            data: { title: finalTitle },
          });
        }
      }
    }
  });
}

/**
 * Update the model for a chat and touch updatedAt.
 */
export async function updateChatModel(chatId: string, modelName: string): Promise<void> {
  await prisma.chat.update({
    where: { id: chatId },
    data: { modelName, updatedAt: new Date() },
  });
}

/**
 * Provisional message helpers for streaming durability.
 * - createProvisionalMessage -> create message with status 'pending'.
 * - updateMessageContent -> update content (throttle on caller side).
 * - finalizeMessage -> mark as 'done'.
 */

export async function createProvisionalMessage(chatId: string): Promise<string> {
  const msg = await prisma.message.create({
    data: {
      chatId,
      role: 'assistant',
      content: '',
      status: 'pending',
    },
  });
  await prisma.chat.update({ where: { id: chatId }, data: { updatedAt: new Date() } });
  return msg.id;
}

export async function updateMessageContent(
  messageId: string,
  content: string,
  status: 'pending' | 'done' | 'failed' = 'pending'
): Promise<void> {
  await prisma.message.update({
    where: { id: messageId },
    data: { content, status },
  });

  // touch chat.updatedAt so chat ordering reflects activity
  // (we need the chatId; fetch it from the message)
  try {
    const msg = await prisma.message.findUnique({ where: { id: messageId }, select: { chatId: true } });
    if (msg?.chatId) {
      await prisma.chat.update({ where: { id: msg.chatId }, data: { updatedAt: new Date() } });
    }
  } catch {
    // non-fatal; avoid crashing the update path if anything goes wrong here
  }
}

export async function finalizeMessage(messageId: string, finalContent: string): Promise<void> {
  await prisma.message.update({
    where: { id: messageId },
    data: { content: finalContent, status: 'done' },
  });

  // touch chat.updatedAt
  try {
    const msg = await prisma.message.findUnique({ where: { id: messageId }, select: { chatId: true } });
    if (msg?.chatId) {
      await prisma.chat.update({ where: { id: msg.chatId }, data: { updatedAt: new Date() } });
    }
  } catch {
    // ignore update errors
  }
}
