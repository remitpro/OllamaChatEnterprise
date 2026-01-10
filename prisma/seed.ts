import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const userId = 'default-user';
  const email = 'user@example.com';

  const user = await prisma.user.upsert({
    where: { id: userId },
    update: { email, name: 'User' },
    create: {
      id: userId,
      email,
      name: 'User',
    },
  });

  // Optional: create a sample chat
  await prisma.chat.upsert({
    where: { id: 'demo-chat-1' },
    update: {},
    create: {
      id: 'demo-chat-1',
      userId: user.id,
      title: 'Getting Started with Next.js',
      modelName: 'llama3',
      messages: {
        create: [
          { role: 'user', content: 'What is Next.js?' },
          { role: 'assistant', content: 'Next.js is a React framework for building full-stack web applications.' },
        ],
      },
    },
  });

  console.log('Seed finished.');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
