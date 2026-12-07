import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import {
  AdminPermissionListResponseSchema,
  AdminRoleListResponseSchema,
  AdminSessionListResponseSchema,
  AdminEffectivePermissionsResponseSchema,
  AdminUserDetailResponseSchema,
  AdminUserListResponseSchema,
  AuthResponseSchema,
  CompanyBillingSettingsResponseSchema,
  InvoiceNumberSequenceResponseSchema,
} from '@hire-me/contracts';
import { AppModule } from '../src/app.module.js';
import { PasswordService } from '../src/auth/password.service.js';
import {
  PermissionScopeType,
  PrismaClient,
  RoleName,
  UserStatus,
  UserType,
} from '../src/persistence/prisma/generated-client.js';
import { ensurePermissionForTest } from './support/permission-fixtures.js';

const prisma = new PrismaClient();
const passwords = new PasswordService();
const testPassword = 'Synthetic-passphrase-123!';
const adminPermissionCodes = [
  'users:view',
  'users:create',
  'users:update',
  'users:roles:manage',
  'users:status:manage',
  'users:sessions:revoke',
  'roles:view',
  'permissions:view',
  'billing_settings:view',
  'billing_settings:manage',
] as const;

const ADMIN_FIXTURE_USER = { normalizedEmail: { endsWith: '@admin.test' } };

/**
 * Removes only this suite's own fixtures: `@admin.test` users and their
 * sessions, credentials, roles, and the audit entries they acted in or were
 * the target of. Every administration audit event records both, so nothing of
 * this suite's is left behind, while other suites' and seeded or bootstrapped
 * users' `User` and `RefreshSession` audit history is never touched (Issue #90).
 * Audit entries go before the users, so none is orphaned by `SET NULL`.
 */
async function cleanAdminTestRecords(): Promise<void> {
  await prisma.refreshSession.deleteMany({
    where: { user: ADMIN_FIXTURE_USER },
  });
  await prisma.passwordCredential.deleteMany({
    where: { user: ADMIN_FIXTURE_USER },
  });
  await prisma.auditLog.deleteMany({
    where: {
      OR: [{ actor: ADMIN_FIXTURE_USER }, { targetUser: ADMIN_FIXTURE_USER }],
    },
  });
  await prisma.userRole.deleteMany({
    where: { user: ADMIN_FIXTURE_USER },
  });
  await prisma.user.deleteMany({
    where: ADMIN_FIXTURE_USER,
  });
}

async function ensureRoleWithPermissions(
  roleName: RoleName,
  permissionCodes: readonly string[],
): Promise<string> {
  const role = await prisma.role.upsert({
    where: { name: roleName },
    update: { status: 'ACTIVE', archivedAt: null },
    create: {
      name: roleName,
      description: `Synthetic ${roleName} role for administration tests.`,
      status: 'ACTIVE',
    },
  });

  for (const code of permissionCodes) {
    const permission = await ensurePermissionForTest(prisma, code, {
      description: `Synthetic ${code} permission for administration tests.`,
      scopeType: PermissionScopeType.EXPLICIT,
    });
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: role.id,
          permissionId: permission.id,
        },
      },
      update: { archivedAt: null },
      create: {
        roleId: role.id,
        permissionId: permission.id,
      },
    });
  }

  return role.id;
}

async function prepareAdminCatalog(): Promise<void> {
  const allPermissionCodes = [
    ...adminPermissionCodes,
    'records:view',
    'records:create',
    'records:update',
    'records:archive',
    'records:delete',
    'records:export',
    'documents:download',
    'users:admin',
    'commercial_data:access',
    'messages:view',
    'messages:create',
    'training_enrollments:manage',
    'missions:view',
    'missions:create',
    'missions:update',
    'missions:status:manage',
    'missions:archive',
    'missions:closure:manage',
    'mission_assignments:view',
    'mission_assignments:manage',
    'mission_commercial_data:view',
    'mission_commercial_data:update',
  ];

  await ensureRoleWithPermissions(RoleName.SUPER_ADMIN, allPermissionCodes);
  await ensureRoleWithPermissions(RoleName.ADMIN, [
    ...adminPermissionCodes,
    'records:view',
    'messages:create',
  ]);
  await ensureRoleWithPermissions(RoleName.EMPLOYEE, ['records:view', 'messages:create']);
  await ensureRoleWithPermissions(RoleName.GUEST, ['records:view']);
}

async function createUser(
  email: string,
  options: { roleName?: RoleName; status?: UserStatus } = {},
): Promise<string> {
  const user = await prisma.user.create({
    data: {
      displayName: `Synthetic ${email}`,
      email,
      normalizedEmail: email.toLowerCase(),
      status: options.status ?? UserStatus.ACTIVE,
    },
  });
  await prisma.passwordCredential.create({
    data: {
      userId: user.id,
      passwordHash: await passwords.hashPassword(testPassword),
    },
  });

  if (options.roleName) {
    const role = await prisma.role.findUniqueOrThrow({
      where: { name: options.roleName },
    });
    await prisma.userRole.create({
      data: { userId: user.id, roleId: role.id },
    });
  }

  return user.id;
}

async function login(baseUrl: string, email: string, password = testPassword) {
  return fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
}

function authHeaders(accessToken: string): Record<string, string> {
  return {
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
  };
}

async function loginAccessToken(baseUrl: string, email: string): Promise<string> {
  const response = await login(baseUrl, email);
  const body = AuthResponseSchema.parse(await response.json());
  return body.accessToken;
}

describe('administration user access management', () => {
  let app: INestApplication;
  let baseUrl: string;

  beforeAll(async () => {
    await cleanAdminTestRecords();
    await prepareAdminCatalog();

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.listen(0, '127.0.0.1');
    baseUrl = await app.getUrl();
  });

  afterAll(async () => {
    await cleanAdminTestRecords();
    await app.close();
    await prisma.$disconnect();
  });

  it('allows authorized user listing and denies missing user permissions', async () => {
    await createUser('viewer-admin@admin.test', { roleName: RoleName.ADMIN });
    await createUser('viewer-denied@admin.test');
    await createUser('viewer-target@admin.test');
    const allowedToken = await loginAccessToken(baseUrl, 'viewer-admin@admin.test');
    const deniedToken = await loginAccessToken(baseUrl, 'viewer-denied@admin.test');

    const allowed = await fetch(`${baseUrl}/v1/admin/users?search=viewer&page=1&pageSize=5`, {
      headers: authHeaders(allowedToken),
    });
    const denied = await fetch(`${baseUrl}/v1/admin/users`, {
      headers: authHeaders(deniedToken),
    });
    const body = AdminUserListResponseSchema.parse(await allowed.json());

    expect(allowed.status).toBe(200);
    expect(body.users.some((user) => user.email === 'viewer-target@admin.test')).toBe(true);
    expect(denied.status).toBe(403);
  });

  it('protects, validates, audits, and explicitly baselines company billing settings', async () => {
    const previousSettings = await prisma.companyBillingSettings.findUnique({
      where: { id: 'primary' },
    });
    const adminToken = await loginAccessToken(
      baseUrl,
      await createUserEmail('billing-admin@admin.test', RoleName.ADMIN),
    );
    const deniedToken = await loginAccessToken(
      baseUrl,
      await createUserEmail('billing-denied@admin.test', RoleName.EMPLOYEE),
    );
    const currentYear = new Date().getUTCFullYear();
    const settingsBody = {
      sellerLegalName: 'Synthetic HireMe SARL',
      sellerLegalForm: null,
      sellerCapital: null,
      sellerAddress: '1 Synthetic Avenue, Casablanca',
      sellerIce: null,
      sellerTaxId: null,
      sellerRegistrationNumber: null,
      sellerPatente: 'SYNTHETIC-PT',
      sellerPhone: null,
      sellerEmail: null,
      sellerWebsite: null,
      paymentTerms: 'Synthetic payment terms.',
      paymentMethod: 'Synthetic transfer',
      bankDetails: null,
      invoicePrefix: 'HMADM',
      invoiceDigits: 3,
      invoiceNumberingEnabled: false,
    };
    try {
      const update = await fetch(`${baseUrl}/v1/admin/billing-settings`, {
        method: 'PATCH',
        headers: authHeaders(adminToken),
        body: JSON.stringify(settingsBody),
      });
      expect(update.status).toBe(200);
      expect(
        CompanyBillingSettingsResponseSchema.parse(await update.json()).settings,
      ).toMatchObject({
        invoicePrefix: 'HMADM',
        invoiceNumberingEnabled: false,
        bankDetails: null,
      });

      const uncheckedEnable = await fetch(`${baseUrl}/v1/admin/billing-settings`, {
        method: 'PATCH',
        headers: authHeaders(adminToken),
        body: JSON.stringify({ ...settingsBody, invoiceNumberingEnabled: true }),
      });
      expect(uncheckedEnable.status).toBe(409);

      const writeBaseline = (input: {
        year: number;
        highestExternalNumber: number;
        confirmed: boolean;
      }) =>
        fetch(`${baseUrl}/v1/admin/billing-settings/numbering-baseline`, {
          method: 'POST',
          headers: authHeaders(adminToken),
          body: JSON.stringify(input),
        });
      const unconfirmed = await writeBaseline({
        year: currentYear,
        highestExternalNumber: 7,
        confirmed: false,
      });
      expect(unconfirmed.status).toBe(400);
      const tooLarge = await writeBaseline({
        year: currentYear,
        highestExternalNumber: 1000,
        confirmed: true,
      });
      expect(tooLarge.status).toBe(409);

      const baseline = await fetch(`${baseUrl}/v1/admin/billing-settings/numbering-baseline`, {
        method: 'POST',
        headers: authHeaders(adminToken),
        body: JSON.stringify({ year: currentYear, highestExternalNumber: 7, confirmed: true }),
      });
      expect(baseline.status).toBe(201);
      expect(
        InvoiceNumberSequenceResponseSchema.parse(await baseline.json()).sequence,
      ).toMatchObject({
        prefix: 'HMADM',
        year: currentYear,
        lastNumber: 7,
        externalHighestNumber: 7,
      });

      const enabled = await fetch(`${baseUrl}/v1/admin/billing-settings`, {
        method: 'PATCH',
        headers: authHeaders(adminToken),
        body: JSON.stringify({ ...settingsBody, invoiceNumberingEnabled: true }),
      });
      expect(enabled.status).toBe(200);
      expect(
        CompanyBillingSettingsResponseSchema.parse(await enabled.json()).settings
          .invoiceNumberingEnabled,
      ).toBe(true);
      const regression = await writeBaseline({
        year: currentYear,
        highestExternalNumber: 6,
        confirmed: true,
      });
      expect(regression.status).toBe(409);

      // Exercise the existing view/manage split with an in-place, disposable grant fixture.
      const manageGrant = await prisma.rolePermission.findFirstOrThrow({
        where: {
          role: { name: RoleName.ADMIN },
          permission: { code: 'billing_settings:manage' },
          archivedAt: null,
        },
      });
      try {
        await prisma.rolePermission.update({
          where: { id: manageGrant.id },
          data: { archivedAt: new Date() },
        });
        const view = await fetch(`${baseUrl}/v1/admin/billing-settings`, {
          headers: authHeaders(adminToken),
        });
        expect(view.status).toBe(200);
        const forbiddenUpdate = await fetch(`${baseUrl}/v1/admin/billing-settings`, {
          method: 'PATCH',
          headers: authHeaders(adminToken),
          body: JSON.stringify(settingsBody),
        });
        expect(forbiddenUpdate.status).toBe(403);
        const forbiddenBaseline = await writeBaseline({
          year: currentYear,
          highestExternalNumber: 8,
          confirmed: true,
        });
        expect(forbiddenBaseline.status).toBe(403);
      } finally {
        await prisma.rolePermission.update({
          where: { id: manageGrant.id },
          data: { archivedAt: manageGrant.archivedAt },
        });
      }

      const denied = await fetch(`${baseUrl}/v1/admin/billing-settings`, {
        method: 'PATCH',
        headers: authHeaders(deniedToken),
        body: JSON.stringify({}),
      });
      expect(denied.status).toBe(403);
      const deniedRead = await fetch(`${baseUrl}/v1/admin/billing-settings`, {
        headers: authHeaders(deniedToken),
      });
      expect(deniedRead.status).toBe(403);
      await expect(
        prisma.auditLog.count({
          where: {
            action: {
              in: ['admin.billing_settings.updated', 'admin.invoice_number_baseline.confirmed'],
            },
            actor: { normalizedEmail: 'billing-admin@admin.test' },
          },
        }),
      ).resolves.toBe(3);
    } finally {
      await prisma.invoiceNumberSequence.deleteMany({
        where: { prefix: 'HMADM', year: currentYear },
      });
      if (previousSettings) {
        const { id, createdAt, updatedAt, ...restored } = previousSettings;
        await prisma.companyBillingSettings.upsert({
          where: { id: 'primary' },
          create: { id, ...restored, createdAt, updatedAt },
          update: restored,
        });
      } else {
        await prisma.companyBillingSettings.deleteMany({ where: { id: 'primary' } });
      }
    }
  });

  it('creates users with normalized unique email and Argon2id credentials', async () => {
    const adminToken = await loginAccessToken(
      baseUrl,
      await createUserEmail('create-admin@admin.test', RoleName.ADMIN),
    );
    const response = await fetch(`${baseUrl}/v1/admin/users`, {
      method: 'POST',
      headers: authHeaders(adminToken),
      body: JSON.stringify({
        displayName: 'Created Admin Test User',
        email: 'Created.User@ADMIN.test',
        initialPassword: testPassword,
        locale: 'en',
      }),
    });
    const duplicate = await fetch(`${baseUrl}/v1/admin/users`, {
      method: 'POST',
      headers: authHeaders(adminToken),
      body: JSON.stringify({
        displayName: 'Duplicate Admin Test User',
        email: 'created.user@admin.test',
        initialPassword: testPassword,
        locale: 'en',
      }),
    });
    const body = AdminUserDetailResponseSchema.parse(await response.json());
    const credential = await prisma.passwordCredential.findUniqueOrThrow({
      where: { userId: body.user.id },
    });
    const serialized = JSON.stringify(body);

    expect(response.status).toBe(201);
    expect(body.user.normalizedEmail).toBe('created.user@admin.test');
    expect(duplicate.status).toBe(409);
    expect(credential.passwordHash).toContain('$argon2id$');
    expect(serialized).not.toContain('passwordHash');
    expect(serialized).not.toContain(testPassword);
  });

  it('assigns and removes roles while resolving multiple-role effective permissions', async () => {
    const adminToken = await loginAccessToken(
      baseUrl,
      await createUserEmail('roles-admin@admin.test', RoleName.ADMIN),
    );
    const targetId = await createUser('roles-target@admin.test');

    const employee = await fetch(`${baseUrl}/v1/admin/users/${targetId}/roles`, {
      method: 'POST',
      headers: authHeaders(adminToken),
      body: JSON.stringify({ roleName: RoleName.EMPLOYEE }),
    });
    const guest = await fetch(`${baseUrl}/v1/admin/users/${targetId}/roles`, {
      method: 'POST',
      headers: authHeaders(adminToken),
      body: JSON.stringify({ roleName: RoleName.GUEST }),
    });
    const detail = AdminUserDetailResponseSchema.parse(await guest.json());

    expect(employee.status).toBe(201);
    expect(guest.status).toBe(201);
    expect(detail.user.roles).toEqual(expect.arrayContaining([RoleName.EMPLOYEE, RoleName.GUEST]));
    expect(detail.user.effectivePermissions).toEqual(
      expect.arrayContaining(['records:view', 'messages:create']),
    );

    const removed = await fetch(`${baseUrl}/v1/admin/users/${targetId}/roles/${RoleName.GUEST}`, {
      method: 'DELETE',
      headers: authHeaders(adminToken),
    });
    const removedBody = AdminUserDetailResponseSchema.parse(await removed.json());

    expect(removed.status).toBe(200);
    expect(removedBody.user.roles).not.toContain(RoleName.GUEST);
  });

  it('requires an active super administrator to grant the super administrator role', async () => {
    const adminToken = await loginAccessToken(
      baseUrl,
      await createUserEmail('grant-ordinary-admin@admin.test', RoleName.ADMIN),
    );
    const superToken = await loginAccessToken(
      baseUrl,
      await createUserEmail('grant-super-admin@admin.test', RoleName.SUPER_ADMIN),
    );
    const target = await createUser('grant-role-target@admin.test');
    const assign = (token: string) =>
      fetch(`${baseUrl}/v1/admin/users/${target}/roles`, {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({ roleName: RoleName.SUPER_ADMIN }),
      });
    const denied = await assign(adminToken);
    expect(denied.status).toBe(403);
    expect(await denied.json()).toMatchObject({ error: { code: 'SUPER_ADMIN_REQUIRED' } });
    const allowed = await assign(superToken);
    expect(allowed.status).toBe(201);
  });

  it('protects the last active SUPER_ADMIN under concurrent demotion attempts', async () => {
    const actorToken = await loginAccessToken(
      baseUrl,
      await createUserEmail('concurrency-admin@admin.test', RoleName.ADMIN),
    );
    const firstSuperAdmin = await createUser('concurrency-super-one@admin.test', {
      roleName: RoleName.SUPER_ADMIN,
    });
    const secondSuperAdmin = await createUser('concurrency-super-two@admin.test', {
      roleName: RoleName.SUPER_ADMIN,
    });
    const superAdminRole = await prisma.role.findUniqueOrThrow({
      where: { name: RoleName.SUPER_ADMIN },
    });
    // Every other active SUPER_ADMIN assignment is suspended so the two fixtures
    // are the last ones, then exactly those assignments are restored: this test
    // must never leave a seeded or bootstrapped administrator demoted (Issue #90).
    const suspended = await prisma.userRole.findMany({
      where: {
        roleId: superAdminRole.id,
        archivedAt: null,
        user: {
          normalizedEmail: {
            not: {
              contains: 'concurrency-super-',
            },
          },
        },
      },
      select: { id: true },
    });
    const suspendedIds = suspended.map((assignment) => assignment.id);
    await prisma.userRole.updateMany({
      where: { id: { in: suspendedIds } },
      data: { archivedAt: new Date() },
    });

    try {
      const [first, second] = await Promise.all([
        fetch(`${baseUrl}/v1/admin/users/${firstSuperAdmin}/roles/${RoleName.SUPER_ADMIN}`, {
          method: 'DELETE',
          headers: authHeaders(actorToken),
        }),
        fetch(`${baseUrl}/v1/admin/users/${secondSuperAdmin}/roles/${RoleName.SUPER_ADMIN}`, {
          method: 'DELETE',
          headers: authHeaders(actorToken),
        }),
      ]);
      const statuses = [first.status, second.status].sort();
      const remainingSuperAdmins = await prisma.userRole.count({
        where: {
          archivedAt: null,
          role: { name: RoleName.SUPER_ADMIN },
          user: { normalizedEmail: { contains: 'concurrency-super-' }, status: UserStatus.ACTIVE },
        },
      });

      expect(statuses).toEqual([200, 409]);
      expect(remainingSuperAdmins).toBe(1);
    } finally {
      await prisma.userRole.updateMany({
        where: { id: { in: suspendedIds } },
        data: { archivedAt: null },
      });
    }
  });

  it('prevents unsafe self-demotion, self-suspension, and self-archival', async () => {
    const actorEmail = await createUserEmail('self-admin@admin.test', RoleName.ADMIN);
    const actorToken = await loginAccessToken(baseUrl, actorEmail);
    const actor = await prisma.user.findUniqueOrThrow({
      where: { normalizedEmail: actorEmail },
    });

    const demotion = await fetch(`${baseUrl}/v1/admin/users/${actor.id}/roles/${RoleName.ADMIN}`, {
      method: 'DELETE',
      headers: authHeaders(actorToken),
    });
    const suspension = await fetch(`${baseUrl}/v1/admin/users/${actor.id}/status`, {
      method: 'PATCH',
      headers: authHeaders(actorToken),
      body: JSON.stringify({ status: UserStatus.SUSPENDED }),
    });
    const archival = await fetch(`${baseUrl}/v1/admin/users/${actor.id}/status`, {
      method: 'PATCH',
      headers: authHeaders(actorToken),
      body: JSON.stringify({ status: UserStatus.ARCHIVED }),
    });

    expect(demotion.status).toBe(409);
    expect(suspension.status).toBe(409);
    expect(archival.status).toBe(409);
  });

  it('revokes sessions on suspension and blocks suspended or archived authentication', async () => {
    const adminToken = await loginAccessToken(
      baseUrl,
      await createUserEmail('status-admin@admin.test', RoleName.ADMIN),
    );
    const suspendedId = await createUser('suspend-target@admin.test');
    await login(baseUrl, 'suspend-target@admin.test');

    const suspension = await fetch(`${baseUrl}/v1/admin/users/${suspendedId}/status`, {
      method: 'PATCH',
      headers: authHeaders(adminToken),
      body: JSON.stringify({ status: UserStatus.SUSPENDED }),
    });
    const activeSessions = await prisma.refreshSession.count({
      where: { userId: suspendedId, revokedAt: null },
    });
    const suspendedLogin = await login(baseUrl, 'suspend-target@admin.test');

    const archivedId = await createUser('archive-target@admin.test');
    const archival = await fetch(`${baseUrl}/v1/admin/users/${archivedId}/status`, {
      method: 'PATCH',
      headers: authHeaders(adminToken),
      body: JSON.stringify({ status: UserStatus.ARCHIVED }),
    });
    const archivedLogin = await login(baseUrl, 'archive-target@admin.test');

    expect(suspension.status).toBe(200);
    expect(activeSessions).toBe(0);
    expect(suspendedLogin.status).toBe(401);
    expect(archival.status).toBe(200);
    expect(archivedLogin.status).toBe(401);
  });

  it('accepts staff credentials only for internal accounts', async () => {
    const email = 'non-staff-password@admin.test';
    const userId = await createUser(email);
    await prisma.user.update({ where: { id: userId }, data: { userType: UserType.CLIENT } });
    expect((await login(baseUrl, email)).status).toBe(401);
  });

  it('rejects still-unexpired access tokens immediately after suspension or archival', async () => {
    const adminToken = await loginAccessToken(
      baseUrl,
      await createUserEmail('eligibility-admin@admin.test', RoleName.ADMIN),
    );
    const suspendedId = await createUser('eligibility-suspended@admin.test', {
      roleName: RoleName.ADMIN,
    });
    const archivedId = await createUser('eligibility-archived@admin.test', {
      roleName: RoleName.ADMIN,
    });
    const suspendedToken = await loginAccessToken(baseUrl, 'eligibility-suspended@admin.test');
    const archivedToken = await loginAccessToken(baseUrl, 'eligibility-archived@admin.test');

    const beforeSuspension = await fetch(`${baseUrl}/v1/admin/users?search=eligibility`, {
      headers: authHeaders(suspendedToken),
    });
    const beforeArchival = await fetch(`${baseUrl}/v1/admin/users?search=eligibility`, {
      headers: authHeaders(archivedToken),
    });

    const suspension = await fetch(`${baseUrl}/v1/admin/users/${suspendedId}/status`, {
      method: 'PATCH',
      headers: authHeaders(adminToken),
      body: JSON.stringify({ status: UserStatus.SUSPENDED }),
    });
    const archival = await fetch(`${baseUrl}/v1/admin/users/${archivedId}/status`, {
      method: 'PATCH',
      headers: authHeaders(adminToken),
      body: JSON.stringify({ status: UserStatus.ARCHIVED }),
    });

    const afterSuspension = await fetch(`${baseUrl}/v1/admin/users?search=eligibility`, {
      headers: authHeaders(suspendedToken),
    });
    const afterArchival = await fetch(`${baseUrl}/v1/admin/users?search=eligibility`, {
      headers: authHeaders(archivedToken),
    });

    expect(beforeSuspension.status).toBe(200);
    expect(beforeArchival.status).toBe(200);
    expect(suspension.status).toBe(200);
    expect(archival.status).toBe(200);
    expect(afterSuspension.status).toBe(401);
    expect(afterArchival.status).toBe(401);

    const reactivated = await fetch(`${baseUrl}/v1/admin/users/${suspendedId}/status`, {
      method: 'PATCH',
      headers: authHeaders(adminToken),
      body: JSON.stringify({ status: UserStatus.ACTIVE }),
    });
    expect(reactivated.status).toBe(200);
    const previousToken = await fetch(`${baseUrl}/auth/me`, {
      headers: authHeaders(suspendedToken),
    });
    expect(previousToken.status).toBe(401);
    const newToken = await loginAccessToken(baseUrl, 'eligibility-suspended@admin.test');
    expect((await fetch(`${baseUrl}/auth/me`, { headers: authHeaders(newToken) })).status).toBe(
      200,
    );
  });

  it('revokes selected and all active refresh sessions without exposing token hashes', async () => {
    const adminToken = await loginAccessToken(
      baseUrl,
      await createUserEmail('sessions-admin@admin.test', RoleName.ADMIN),
    );
    const targetId = await createUser('sessions-target@admin.test');
    await login(baseUrl, 'sessions-target@admin.test');
    await login(baseUrl, 'sessions-target@admin.test');

    const sessions = await fetch(`${baseUrl}/v1/admin/users/${targetId}/sessions`, {
      headers: authHeaders(adminToken),
    });
    const sessionsBody = AdminSessionListResponseSchema.parse(await sessions.json());
    const selected = sessionsBody.sessions[0]!;
    const selectedRevoke = await fetch(
      `${baseUrl}/v1/admin/users/${targetId}/sessions/${selected.id}`,
      {
        method: 'DELETE',
        headers: authHeaders(adminToken),
      },
    );
    const allRevoke = await fetch(`${baseUrl}/v1/admin/users/${targetId}/sessions`, {
      method: 'DELETE',
      headers: authHeaders(adminToken),
    });
    const serialized = JSON.stringify(await allRevoke.clone().json());
    const remainingActive = await prisma.refreshSession.count({
      where: { userId: targetId, revokedAt: null },
    });

    expect(sessionsBody.sessions.length).toBeGreaterThanOrEqual(2);
    expect(selectedRevoke.status).toBe(200);
    expect(allRevoke.status).toBe(200);
    expect(remainingActive).toBe(0);
    expect(serialized).not.toContain('tokenHash');
  });

  it('lists role and permission catalogs and effective permission previews', async () => {
    const adminToken = await loginAccessToken(
      baseUrl,
      await createUserEmail('catalog-admin@admin.test', RoleName.ADMIN),
    );
    const targetId = await createUser('catalog-target@admin.test', { roleName: RoleName.EMPLOYEE });

    const roles = await fetch(`${baseUrl}/v1/admin/roles`, { headers: authHeaders(adminToken) });
    const permissions = await fetch(`${baseUrl}/v1/admin/permissions`, {
      headers: authHeaders(adminToken),
    });
    const effective = await fetch(`${baseUrl}/v1/admin/users/${targetId}/effective-permissions`, {
      headers: authHeaders(adminToken),
    });

    expect(AdminRoleListResponseSchema.parse(await roles.json()).roles.length).toBeGreaterThan(0);
    expect(
      AdminPermissionListResponseSchema.parse(await permissions.json()).permissions.map(
        (permission) => permission.code,
      ),
    ).toEqual(expect.arrayContaining([...adminPermissionCodes]));
    expect(
      AdminEffectivePermissionsResponseSchema.parse(await effective.json()).permissions,
    ).toContain('records:view');
  });

  it('validates pagination and stores only safe administration audit metadata', async () => {
    const adminToken = await loginAccessToken(
      baseUrl,
      await createUserEmail('audit-admin@admin.test', RoleName.ADMIN),
    );
    const invalid = await fetch(`${baseUrl}/v1/admin/users?page=0`, {
      headers: authHeaders(adminToken),
    });
    await fetch(`${baseUrl}/v1/admin/users`, {
      method: 'POST',
      headers: authHeaders(adminToken),
      body: JSON.stringify({
        displayName: 'Audit Target',
        email: 'audit-target@admin.test',
        initialPassword: testPassword,
        locale: 'en',
      }),
    });
    const auditLogs = await prisma.auditLog.findMany({
      where: { action: { startsWith: 'admin.' } },
    });
    const serialized = JSON.stringify(auditLogs);

    expect(invalid.status).toBe(400);
    expect(serialized).toContain('admin.user.created');
    expect(serialized).not.toContain(testPassword);
    expect(serialized).not.toContain('passwordHash');
    expect(serialized).not.toContain('tokenHash');
    expect(serialized).not.toContain('hire_me_refresh');
  });

  // Last in this file: it runs the suite's own cleaner, which removes every
  // `@admin.test` fixture the earlier tests use.
  it('cleans only its own audit fixtures and leaves unrelated User and RefreshSession audit history', async () => {
    const bystander = await prisma.user.create({
      data: {
        displayName: 'Synthetic cleanup bystander',
        email: 'cleanup-bystander@admin-cleanup.hireme.test',
        normalizedEmail: 'cleanup-bystander@admin-cleanup.hireme.test',
      },
    });
    const fixture = await createUser('cleanup-fixture@admin.test');
    try {
      const unrelated = await Promise.all(
        [
          { entityType: 'User', actorUserId: bystander.id, targetUserId: bystander.id },
          { entityType: 'RefreshSession', actorUserId: bystander.id, targetUserId: bystander.id },
          { entityType: 'User', actorUserId: null, targetUserId: null },
          { entityType: 'RefreshSession', actorUserId: null, targetUserId: null },
        ].map((entry) =>
          prisma.auditLog.create({
            data: {
              ...entry,
              action: 'synthetic.cleanup.bystander',
              metadataSummary: 'Unrelated audit history that admin cleanup must keep.',
            },
          }),
        ),
      );
      await prisma.auditLog.createMany({
        data: [
          { entityType: 'User', actorUserId: fixture, targetUserId: bystander.id },
          { entityType: 'RefreshSession', actorUserId: bystander.id, targetUserId: fixture },
        ].map((entry) => ({ ...entry, action: 'synthetic.cleanup.fixture' })),
      });

      await cleanAdminTestRecords();

      // Unrelated User and RefreshSession entries survive, unchanged.
      await expect(
        prisma.auditLog.count({ where: { id: { in: unrelated.map((entry) => entry.id) } } }),
      ).resolves.toBe(unrelated.length);
      // This suite's own entries, as actor or target, are gone, and nothing of
      // it is left to accumulate on the next run.
      await expect(
        prisma.auditLog.count({ where: { action: 'synthetic.cleanup.fixture' } }),
      ).resolves.toBe(0);
      await expect(
        prisma.auditLog.count({
          where: { OR: [{ actor: ADMIN_FIXTURE_USER }, { targetUser: ADMIN_FIXTURE_USER }] },
        }),
      ).resolves.toBe(0);
      await expect(prisma.user.count({ where: ADMIN_FIXTURE_USER })).resolves.toBe(0);
    } finally {
      await prisma.auditLog.deleteMany({
        where: {
          action: { in: ['synthetic.cleanup.bystander', 'synthetic.cleanup.fixture'] },
        },
      });
      await prisma.user.deleteMany({ where: { id: bystander.id } });
    }
  });
});

async function createUserEmail(email: string, roleName: RoleName): Promise<string> {
  await createUser(email, { roleName });
  return email;
}
