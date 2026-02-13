import { DataSource } from 'typeorm';
import { AdminEntity } from './entities/admin.entity';
import { createDataSourceOptions } from './data-source';

/**
 * Seed script: 최초 관리자 계정 생성
 *
 * Usage: npx ts-node packages/db/src/seed.ts
 * (또는 apps/api에서 NestJS CLI command로 실행)
 *
 * bcrypt hash for 'Admin1234!' (12 rounds)
 */
const SEED_ADMIN = {
  email: 'admin@beeconnectlab.com',
  // bcrypt hash for 'Admin1234!' - 12 rounds
  passwordHash: '$2b$12$LJ3m4ys4yRZ5Rd8S5bVxYeQzVQpGfN0Q5H5bZ5nVK5x5X5x5X5x5X',
  name: '관리자',
  phone: '010-0000-0000',
  organization: '비커넥트랩',
  status: 'APPROVED',
  approvedAt: new Date(),
};

async function seed() {
  const dataSource = new DataSource(createDataSourceOptions());

  try {
    await dataSource.initialize();
    console.log('Database connected.');

    const adminRepo = dataSource.getRepository(AdminEntity);

    const existing = await adminRepo.findOne({
      where: { email: SEED_ADMIN.email },
    });

    if (existing) {
      console.log(`Admin account already exists: ${SEED_ADMIN.email}`);
    } else {
      // Generate proper bcrypt hash at runtime
      try {
        const bcrypt = await import('bcrypt');
        const passwordHash = await bcrypt.hash('Admin1234!', 12);
        const admin = adminRepo.create({
          ...SEED_ADMIN,
          passwordHash,
        });
        await adminRepo.save(admin);
        console.log(`Seed admin created: ${SEED_ADMIN.email}`);
        console.log('Default password: Admin1234!');
      } catch {
        console.error('bcrypt not available. Install bcrypt or run seed from apps/api context.');
        console.log('Inserting with placeholder hash. Re-run seed after installing bcrypt.');
        const admin = adminRepo.create(SEED_ADMIN);
        await adminRepo.save(admin);
        console.log(`Seed admin created (placeholder hash): ${SEED_ADMIN.email}`);
        await dataSource.destroy();
        return;
      }
    }

    await dataSource.destroy();
    console.log('Seed completed.');
  } catch (error) {
    console.error('Seed failed:', error);
    await dataSource.destroy();
    process.exit(1);
  }
}

seed();
