import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const sampleUsers = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    name: 'Alice Sharma',
    email: 'alice@example.com',
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    name: 'Bob Verma',
    email: 'bob@example.com',
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    name: 'Carol Iyer',
    email: 'carol@example.com',
  },
  {
    id: '00000000-0000-4000-8000-000000000004',
    name: 'Dave Patel',
    email: 'dave@example.com',
  },
  {
    id: '00000000-0000-4000-8000-000000000005',
    name: 'Eve Khan',
    email: 'eve@example.com',
  },
];

async function main(): Promise<void> {
  for (const user of sampleUsers) {
    await prisma.user.upsert({
      where: { id: user.id },
      update: { name: user.name, email: user.email },
      create: user,
    });
  }

  console.log(`Seeded ${sampleUsers.length} users:`);
  for (const user of sampleUsers) {
    console.log(`  ${user.id}  ${user.name} <${user.email}>`);
  }
}

main()
  .catch((error: unknown) => {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
