const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Hash passwords
  const adminPassword = await bcrypt.hash('admin123', 10);
  const testPassword = await bcrypt.hash('test123', 10);

  // Upsert Admin User
  const admin = await prisma.user.upsert({
    where: { email: 'admin@shopfourtwenty.com' },
    update: {
      role: 'ADMIN',
      passwordHash: adminPassword
    },
    create: {
      email: 'admin@shopfourtwenty.com',
      passwordHash: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN'
    }
  });

  console.log('✅ Admin user created/updated:', admin.email);
  console.log('   Email: admin@shopfourtwenty.com');
  console.log('   Password: admin123');
  console.log('   Role: ADMIN');

  // Upsert Test User
  const testUser = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {
      passwordHash: testPassword
    },
    create: {
      email: 'test@example.com',
      passwordHash: testPassword,
      firstName: 'Test',
      lastName: 'User',
      role: 'USER'
    }
  });

  console.log('✅ Test user created/updated:', testUser.email);
  console.log('   Email: test@example.com');
  console.log('   Password: test123');
  console.log('   Role: USER');

  console.log('🎉 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });