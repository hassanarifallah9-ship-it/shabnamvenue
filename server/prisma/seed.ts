import { PrismaClient } from '@prisma/client';
import argon2 from 'argon2';
import { seedCatalog } from './seed-catalog';

const prisma = new PrismaClient();

const PERMISSIONS = [
  { code: 'dashboard:view', name: 'View Dashboard', module: 'dashboard' },
  { code: 'enquiries:view', name: 'View Enquiries', module: 'enquiries' },
  { code: 'enquiries:manage', name: 'Manage Enquiries', module: 'enquiries' },
  { code: 'bookings:view', name: 'View Bookings', module: 'bookings' },
  { code: 'bookings:manage', name: 'Manage Bookings', module: 'bookings' },
  { code: 'calendar:view', name: 'View Calendar', module: 'calendar' },
  { code: 'customers:view', name: 'View Customers', module: 'customers' },
  { code: 'customers:manage', name: 'Manage Customers', module: 'customers' },
  { code: 'packages:view', name: 'View Packages', module: 'packages' },
  { code: 'packages:manage', name: 'Manage Packages', module: 'packages' },
  { code: 'catering:view', name: 'View Catering Menu', module: 'catering' },
  { code: 'catering:manage', name: 'Manage Catering Menu', module: 'catering' },
  { code: 'quotations:view', name: 'View Quotations', module: 'quotations' },
  { code: 'quotations:manage', name: 'Manage Quotations', module: 'quotations' },
  { code: 'invoices:view', name: 'View Invoices', module: 'invoices' },
  { code: 'invoices:manage', name: 'Manage Invoices', module: 'invoices' },
  { code: 'payments:view', name: 'View Payments', module: 'payments' },
  { code: 'payments:manage', name: 'Manage Payments', module: 'payments' },
  { code: 'staff:view', name: 'View Staff', module: 'staff' },
  { code: 'staff:manage', name: 'Manage Staff', module: 'staff' },
  { code: 'settings:view', name: 'View Settings', module: 'settings' },
  { code: 'settings:manage', name: 'Manage Settings', module: 'settings' },
];

async function main() {
  console.log('Seeding Shabnam Venue database...');

  for (const perm of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { code: perm.code },
      update: { name: perm.name, module: perm.module },
      create: {
        code: perm.code,
        name: perm.name,
        module: perm.module,
        description: perm.name,
      },
    });
  }

  const allPermissions = await prisma.permission.findMany();

  const ownerRole = await prisma.role.upsert({
    where: { name: 'Owner' },
    update: { description: 'Full system access', isSystem: true },
    create: {
      name: 'Owner',
      description: 'Full system access',
      isSystem: true,
    },
  });

  const managerRole = await prisma.role.upsert({
    where: { name: 'Manager' },
    update: {
      description: 'Manage venue operations excluding sensitive owner settings',
      isSystem: true,
    },
    create: {
      name: 'Manager',
      description: 'Manage venue operations excluding sensitive owner settings',
      isSystem: true,
    },
  });

  const staffRole = await prisma.role.upsert({
    where: { name: 'Staff' },
    update: {
      description: 'Day-to-day operational access with limited write permissions',
      isSystem: true,
    },
    create: {
      name: 'Staff',
      description: 'Day-to-day operational access with limited write permissions',
      isSystem: true,
    },
  });

  // Owner: all permissions
  for (const perm of allPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: { roleId: ownerRole.id, permissionId: perm.id },
      },
      update: {},
      create: { roleId: ownerRole.id, permissionId: perm.id },
    });
  }

  // Manager: all except staff:manage and settings:manage
  const managerPerms = allPermissions.filter(
    (p) => !['staff:manage', 'settings:manage'].includes(p.code)
  );
  for (const perm of managerPerms) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: { roleId: managerRole.id, permissionId: perm.id },
      },
      update: {},
      create: { roleId: managerRole.id, permissionId: perm.id },
    });
  }

  // Staff: view-focused permissions
  const staffCodes = [
    'dashboard:view',
    'enquiries:view',
    'enquiries:manage',
    'bookings:view',
    'calendar:view',
    'customers:view',
    'packages:view',
    'catering:view',
    'quotations:view',
    'invoices:view',
    'payments:view',
    'staff:view',
  ];
  const staffPerms = allPermissions.filter((p) => staffCodes.includes(p.code));
  for (const perm of staffPerms) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: { roleId: staffRole.id, permissionId: perm.id },
      },
      update: {},
      create: { roleId: staffRole.id, permissionId: perm.id },
    });
  }

  const ownerEmail = process.env.SEED_OWNER_EMAIL ?? 'owner@shabnamvenue.local';
  const ownerPassword = process.env.SEED_OWNER_PASSWORD ?? 'ChangeMe_Owner1!';

  const passwordHash = await argon2.hash(ownerPassword, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });

  const ownerUser = await prisma.user.upsert({
    where: { email: ownerEmail.toLowerCase() },
    update: {
      firstName: 'Venue',
      lastName: 'Owner',
      status: 'ACTIVE',
    },
    create: {
      email: ownerEmail.toLowerCase(),
      passwordHash,
      firstName: 'Venue',
      lastName: 'Owner',
      status: 'ACTIVE',
      passwordChangedAt: new Date(),
    },
  });

  await prisma.userRole.upsert({
    where: {
      userId_roleId: { userId: ownerUser.id, roleId: ownerRole.id },
    },
    update: {},
    create: { userId: ownerUser.id, roleId: ownerRole.id },
  });

  await seedCatalog(prisma);

  console.log('Seed complete.');
  console.log(`Owner login: ${ownerEmail}`);
  console.log('Use SEED_OWNER_PASSWORD from environment (default only for local dev).');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
