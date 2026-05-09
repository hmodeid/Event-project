import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.platformConfig.createMany({
    data: [
      { key: 'commission_default', value: '15', description: 'Default commission %' },
      { key: 'commission_decoration', value: '15', description: 'Decoration commission %' },
      { key: 'commission_catering', value: '12', description: 'Catering commission %' },
      { key: 'commission_cake', value: '15', description: 'Cake commission %' },
      { key: 'commission_dj_entertainment', value: '15', description: 'DJ commission %' },
      { key: 'commission_venue', value: '10', description: 'Venue commission %' },
      { key: 'commission_photography', value: '15', description: 'Photography commission %' },
    ],
    skipDuplicates: true,
  });

  // Seed admin user
  const admin = await prisma.user.upsert({
    where: { phone: '+966500000000' },
    update: {},
    create: {
      phone: '+966500000000',
      role: 'ADMIN',
      status: 'ACTIVE',
      language: 'ar',
    },
  });

  console.log('Seed complete. Admin user ID:', admin.id);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
