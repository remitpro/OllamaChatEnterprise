// prisma/seed.js
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  // plaintext password: "Password"
  const hashed = await bcrypt.hash('Password', 10);
  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: { password: hashed, name: 'Admin' },
    create: { email: 'admin@example.com', name: 'Admin', password: hashed },
  });
  console.log('admin user created/updated: admin@example.com');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
