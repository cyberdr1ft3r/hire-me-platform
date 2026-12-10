import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import {
  AuthResponseSchema,
  NotificationDetailResponseSchema,
  NotificationListResponseSchema,
  NotificationReadAllResponseSchema,
  TaskCommentDetailResponseSchema,
  TaskDetailResponseSchema,
  TaskListResponseSchema,
  TaskReminderDetailResponseSchema,
  TaskReminderProcessResponseSchema,
  TaskUserOptionsResponseSchema,
} from '@hire-me/contracts';
import { AppModule } from '../src/app.module.js';
import { PasswordService } from '../src/auth/password.service.js';
import {
  PermissionScopeType,
  PrismaClient,
  RoleName,
  DocumentStatus,
  DocumentType,
  DocumentVisibility,
  NotificationStatus,
  TaskAssignmentStatus,
  TaskReminderStatus,
  TaskStatus,
  UserStatus,
  UserType,
} from '../src/persistence/prisma/generated-client.js';
import { ensurePermissionForTest } from './support/permission-fixtures.js';

const prisma = new PrismaClient();
const passwords = new PasswordService();
const testPassword = 'Synthetic-passphrase-123!';
type RolePermissionSnapshot = {
  roleExisted: boolean;
  permissions: {
    permissionId: string;
    grantedAt: Date;
    archivedAt: Date | null;
  }[];
};

async function cleanTaskTestRecords(): Promise<void> {
  await prisma.taskMention.deleteMany({
    where: { task: { title: { contains: 'Issue31' } } },
  });
  await prisma.taskComment.deleteMany({
    where: { task: { title: { contains: 'Issue31' } } },
  });
  await prisma.taskReminder.deleteMany({
    where: { task: { title: { contains: 'Issue31' } } },
  });
  await prisma.taskEvent.deleteMany({
    where: { task: { title: { contains: 'Issue31' } } },
  });
  await prisma.notification.deleteMany({
    where: {
      OR: [
        { task: { title: { contains: 'Issue31' } } },
        { recipient: { normalizedEmail: { endsWith: '@tasks.test' } } },
      ],
    },
  });
  await prisma.taskAssignment.deleteMany({
    where: { task: { title: { contains: 'Issue31' } } },
  });
  await prisma.task.deleteMany({ where: { title: { contains: 'Issue31' } } });
  await prisma.document.deleteMany({ where: { title: { contains: 'Issue31' } } });
  await prisma.missionRecruiter.deleteMany({
    where: {
      OR: [
        { user: { normalizedEmail: { endsWith: '@tasks.test' } } },
        { mission: { title: { contains: 'Issue31' } } },
      ],
    },
  });
  await prisma.missionCandidate.deleteMany({
    where: {
      OR: [
        { mission: { title: { contains: 'Issue31' } } },
        { candidate: { normalizedEmail: { endsWith: '@tasks.test' } } },
      ],
    },
  });
  await prisma.recruitmentMission.deleteMany({
    where: { title: { contains: 'Issue31' } },
  });
  await prisma.candidate.deleteMany({
    where: { normalizedEmail: { endsWith: '@tasks.test' } },
  });
  await prisma.client.deleteMany({
    where: { normalizedName: { contains: 'issue31' } },
  });
  await prisma.auditLog.deleteMany({
    where: {
      OR: [
        { entityType: { in: ['Task', 'TaskComment', 'TaskReminder', 'Notification'] } },
        { targetUser: { normalizedEmail: { endsWith: '@tasks.test' } } },
      ],
    },
  });
  await prisma.refreshSession.deleteMany({
    where: { user: { normalizedEmail: { endsWith: '@tasks.test' } } },
  });
  await prisma.passwordCredential.deleteMany({
    where: { user: { normalizedEmail: { endsWith: '@tasks.test' } } },
  });
  await prisma.userRole.deleteMany({
    where: { user: { normalizedEmail: { endsWith: '@tasks.test' } } },
  });
  await prisma.user.deleteMany({
    where: { normalizedEmail: { endsWith: '@tasks.test' } },
  });
}

async function ensureRoleWithPermissions(
  roleName: RoleName,
  permissionCodes: readonly string[],
): Promise<void> {
  const role = await prisma.role.upsert({
    where: { name: roleName },
    update: { status: 'ACTIVE', archivedAt: null },
    create: {
      name: roleName,
      description: `Synthetic ${roleName} role for task tests.`,
      status: 'ACTIVE',
    },
  });
  for (const code of permissionCodes) {
    const permission = await ensurePermissionForTest(prisma, code, {
      description: `Synthetic ${code} permission for task tests.`,
      scopeType: PermissionScopeType.EXPLICIT,
    });
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: role.id, permissionId: permission.id } },
      update: { archivedAt: null },
      create: { roleId: role.id, permissionId: permission.id },
    });
  }
}

async function ensureRoleWithOnlyPermissions(
  roleName: RoleName,
  permissionCodes: readonly string[],
): Promise<void> {
  const role = await prisma.role.upsert({
    where: { name: roleName },
    update: { status: 'ACTIVE', archivedAt: null },
    create: {
      name: roleName,
      description: `Synthetic ${roleName} role for task tests.`,
      status: 'ACTIVE',
    },
  });
  // Narrow by archiving every grant, then re-activating the wanted ones: the
  // seeded RolePermission rows keep their identity and are restored in place
  // from the suite's snapshot (Issue #93). Archived grants never resolve.
  await prisma.rolePermission.updateMany({
    where: { roleId: role.id, archivedAt: null },
    data: { archivedAt: new Date() },
  });
  await ensureRoleWithPermissions(roleName, permissionCodes);
}

async function snapshotRolePermissions(roleName: RoleName): Promise<RolePermissionSnapshot> {
  const role = await prisma.role.findUnique({
    where: { name: roleName },
    include: { permissions: true },
  });
  if (!role) {
    return { roleExisted: false, permissions: [] };
  }
  return {
    roleExisted: true,
    permissions: role.permissions.map((rolePermission) => ({
      permissionId: rolePermission.permissionId,
      grantedAt: rolePermission.grantedAt,
      archivedAt: rolePermission.archivedAt,
    })),
  };
}

async function restoreRolePermissions(
  roleName: RoleName,
  snapshot: RolePermissionSnapshot,
): Promise<void> {
  const role = await prisma.role.findUnique({ where: { name: roleName } });
  if (!role) {
    return;
  }
  if (!snapshot.roleExisted) {
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    return;
  }
  await prisma.rolePermission.deleteMany({
    where: {
      roleId: role.id,
      permissionId: {
        notIn: snapshot.permissions.map((rolePermission) => rolePermission.permissionId),
      },
    },
  });
  // Restore each snapshot row in place. A missing row is an error, never
  // silently re-created, so a replaced seeded grant cannot hide (Issue #93).
  for (const rolePermission of snapshot.permissions) {
    await prisma.rolePermission.update({
      where: {
        roleId_permissionId: { roleId: role.id, permissionId: rolePermission.permissionId },
      },
      data: { grantedAt: rolePermission.grantedAt, archivedAt: rolePermission.archivedAt },
    });
  }
}

async function createUser(email: string, roleName: RoleName): Promise<string> {
  const user = await prisma.user.create({
    data: {
      displayName: `Synthetic ${email}`,
      email,
      normalizedEmail: email.toLowerCase(),
      status: UserStatus.ACTIVE,
    },
  });
  await prisma.passwordCredential.create({
    data: { userId: user.id, passwordHash: await passwords.hashPassword(testPassword) },
  });
  const role = await prisma.role.upsert({
    where: { name: roleName },
    update: { status: 'ACTIVE', archivedAt: null },
    create: {
      name: roleName,
      description: `Synthetic ${roleName} role for task tests.`,
      status: 'ACTIVE',
    },
  });
  await prisma.userRole.create({ data: { userId: user.id, roleId: role.id } });
  return user.id;
}

async function loginAccessToken(baseUrl: string, email: string): Promise<string> {
  const response = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: testPassword }),
  });
  return AuthResponseSchema.parse(await response.json()).accessToken;
}

function authHeaders(accessToken: string): Record<string, string> {
  return { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' };
}

async function readErrorCode(response: Response): Promise<string | undefined> {
  const body = (await response.json()) as { error?: { code?: string } };
  return body.error?.code;
}

async function createTaskDocument(input: {
  title: string;
  visibility?: DocumentVisibility;
  ownerUserId?: string | null;
  createdByUserId?: string | null;
}) {
  return prisma.document.create({
    data: {
      title: input.title,
      documentType: DocumentType.OTHER,
      status: DocumentStatus.ACTIVE,
      visibility: input.visibility ?? DocumentVisibility.INTERNAL_ONLY,
      ownerUserId: input.ownerUserId ?? null,
      createdByUserId: input.createdByUserId ?? input.ownerUserId ?? null,
    },
  });
}

async function requestAfterAssignmentRemovalUnderTaskLock<T>(
  taskId: string,
  assignmentId: string,
  removedByUserId: string,
  startRequest: () => Promise<T>,
): Promise<T> {
  let requestPromise: Promise<T> | undefined;
  await prisma.$transaction(
    async (transaction) => {
      await transaction.$queryRaw`SELECT id FROM "Task" WHERE id = ${taskId}::uuid FOR UPDATE`;
      requestPromise = startRequest();
      await new Promise((resolve) => setTimeout(resolve, 75));
      await transaction.taskAssignment.update({
        where: { id: assignmentId },
        data: {
          status: TaskAssignmentStatus.REMOVED,
          removedAt: new Date(),
          removedByUserId,
        },
      });
    },
    { timeout: 10000 },
  );
  if (!requestPromise) {
    throw new Error('Race request was not started.');
  }
  return requestPromise;
}

describe('internal task management, reminders, comments, and notifications', () => {
  let app: INestApplication;
  let baseUrl: string;
  let ownerUserId: string;
  let assigneeUserId: string;
  let limitedUserId: string;
  let contextLimitedUserId: string;
  let createOnlyUserId: string;
  let noViewInternalUserId: string;
  let ownerToken: string;
  let assigneeToken: string;
  let limitedToken: string;
  let contextLimitedToken: string;
  let createOnlyToken: string;
  let broadManagerToken: string;
  let noViewInternalToken: string;
  let noTaskToken: string;
  let employeeRoleSnapshot: RolePermissionSnapshot;
  let guestRoleSnapshot: RolePermissionSnapshot;

  beforeAll(async () => {
    await cleanTaskTestRecords();
    employeeRoleSnapshot = await snapshotRolePermissions(RoleName.EMPLOYEE);
    guestRoleSnapshot = await snapshotRolePermissions(RoleName.GUEST);
    await ensureRoleWithOnlyPermissions(RoleName.EMPLOYEE, [
      'tasks:view',
      'tasks:create',
      'tasks:comment',
    ]);
    await ensureRoleWithPermissions(RoleName.GUEST, [
      'notifications:view_own',
      'notifications:update_own',
    ]);
    ownerUserId = await createUser('owner@tasks.test', RoleName.HR_MANAGER);
    assigneeUserId = await createUser('assignee@tasks.test', RoleName.HR_MANAGER);
    limitedUserId = await createUser('limited@tasks.test', RoleName.TEAM_LEADER);
    contextLimitedUserId = await createUser('context-limited@tasks.test', RoleName.MANAGER);
    createOnlyUserId = await createUser('create-only@tasks.test', RoleName.EMPLOYEE);
    await createUser('broad-manager@tasks.test', RoleName.HR_MANAGER);
    noViewInternalUserId = await createUser('no-view-internal@tasks.test', RoleName.GUEST);
    await createUser('notasks@tasks.test', RoleName.GUEST);
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.enableCors({ origin: 'http://127.0.0.1:5173', credentials: true });
    await app.listen(0, '127.0.0.1');
    baseUrl = await app.getUrl();
    ownerToken = await loginAccessToken(baseUrl, 'owner@tasks.test');
    assigneeToken = await loginAccessToken(baseUrl, 'assignee@tasks.test');
    limitedToken = await loginAccessToken(baseUrl, 'limited@tasks.test');
    contextLimitedToken = await loginAccessToken(baseUrl, 'context-limited@tasks.test');
    createOnlyToken = await loginAccessToken(baseUrl, 'create-only@tasks.test');
    broadManagerToken = await loginAccessToken(baseUrl, 'broad-manager@tasks.test');
    noTaskToken = await loginAccessToken(baseUrl, 'notasks@tasks.test');
    noViewInternalToken = await loginAccessToken(baseUrl, 'no-view-internal@tasks.test');
  }, 30_000);

  afterAll(async () => {
    await app?.close();
    await cleanTaskTestRecords();
    await restoreRolePermissions(RoleName.EMPLOYEE, employeeRoleSnapshot);
    await restoreRolePermissions(RoleName.GUEST, guestRoleSnapshot);
    await prisma.$disconnect();
  });

  it('creates a task with multiple assignees and prevents duplicate active assignments', async () => {
    const created = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 multiple assignment task',
        ownerUserId,
        assigneeUserIds: [assigneeUserId, ownerUserId],
        priority: 'HIGH',
        dueAt: new Date(Date.now() + 86_400_000).toISOString(),
      }),
    });
    expect(created.status).toBe(201);
    const body = TaskDetailResponseSchema.parse(await created.json());
    expect(body.task.assigneeUserIds.sort()).toEqual([assigneeUserId, ownerUserId].sort());

    const duplicateResponses = await Promise.all([
      fetch(`${baseUrl}/v1/tasks/${body.task.id}/assignments`, {
        method: 'POST',
        headers: authHeaders(ownerToken),
        body: JSON.stringify({ userId: assigneeUserId, reason: 'Duplicate race.' }),
      }),
      fetch(`${baseUrl}/v1/tasks/${body.task.id}/assignments`, {
        method: 'POST',
        headers: authHeaders(ownerToken),
        body: JSON.stringify({ userId: assigneeUserId, reason: 'Duplicate race.' }),
      }),
    ]);
    expect(duplicateResponses.every((response) => response.status === 409)).toBe(true);
    expect(await readErrorCode(duplicateResponses[0])).toBe('TASK_ASSIGNMENT_ALREADY_ACTIVE');
    const activeAssignments = await prisma.taskAssignment.count({
      where: { taskId: body.task.id, userId: assigneeUserId, status: TaskAssignmentStatus.ACTIVE },
    });
    expect(activeAssignments).toBe(1);
  });

  it('enforces scoped visibility instead of letting tasks:view expose every task', async () => {
    const created = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 private visibility task',
        ownerUserId,
        assigneeUserIds: [],
      }),
    });
    const body = TaskDetailResponseSchema.parse(await created.json());
    const limitedDetail = await fetch(`${baseUrl}/v1/tasks/${body.task.id}`, {
      headers: authHeaders(limitedToken),
    });
    const noPermissionList = await fetch(`${baseUrl}/v1/tasks`, {
      headers: authHeaders(noTaskToken),
    });
    const ownerList = await fetch(`${baseUrl}/v1/tasks`, { headers: authHeaders(ownerToken) });

    expect(limitedDetail.status).toBe(404);
    expect(await readErrorCode(limitedDetail)).toBe('TASK_NOT_FOUND');
    expect(noPermissionList.status).toBe(403);
    expect(TaskListResponseSchema.parse(await ownerList.json()).tasks).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: body.task.id })]),
    );
  });

  it('blocks task creation assignments when the creator lacks tasks:assign', async () => {
    const blocked = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(createOnlyToken),
      body: JSON.stringify({
        title: 'Issue31 create-only assignment bypass task',
        ownerUserId: createOnlyUserId,
        assigneeUserIds: [assigneeUserId],
      }),
    });
    expect(blocked.status).toBe(403);
    expect(await readErrorCode(blocked)).toBe('TASKS_ASSIGN_REQUIRED');
    expect(
      await prisma.task.count({ where: { title: 'Issue31 create-only assignment bypass task' } }),
    ).toBe(0);
    expect(
      await prisma.notification.count({
        where: {
          recipientUserId: assigneeUserId,
          type: 'tasks.assignment.created',
          task: { title: 'Issue31 create-only assignment bypass task' },
        },
      }),
    ).toBe(0);
  });

  it('does not treat internal owners or assignees without tasks:view as task-visible', async () => {
    const created = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 no-view assignee task',
        ownerUserId,
        assigneeUserIds: [noViewInternalUserId],
      }),
    });
    const task = TaskDetailResponseSchema.parse(await created.json()).task;

    const noViewList = await fetch(`${baseUrl}/v1/tasks`, { headers: authHeaders(noTaskToken) });
    expect(noViewList.status).toBe(403);

    const mention = await fetch(`${baseUrl}/v1/tasks/${task.id}/comments`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        body: 'Synthetic mention should be blocked.',
        mentionedUserIds: [noViewInternalUserId],
      }),
    });
    expect(mention.status).toBe(403);
    expect(await readErrorCode(mention)).toBe('TASK_MENTION_USER_NO_ACCESS');

    const reminder = await fetch(`${baseUrl}/v1/tasks/${task.id}/reminders`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        recipientUserId: noViewInternalUserId,
        remindAt: new Date(Date.now() + 86_400_000).toISOString(),
      }),
    });
    expect(reminder.status).toBe(403);
    expect(await readErrorCode(reminder)).toBe('TASK_REMINDER_RECIPIENT_NO_ACCESS');

    const notifications = NotificationListResponseSchema.parse(
      await (
        await fetch(`${baseUrl}/v1/notifications?pageSize=100`, {
          headers: authHeaders(noTaskToken),
        })
      ).json(),
    );
    expect(notifications.notifications.map((item) => item.taskId)).not.toContain(task.id);
  });

  it('filters visible tasks by status, assignee, and search with pagination metadata', async () => {
    const matching = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 list-filter-needle task',
        ownerUserId,
        assigneeUserIds: [assigneeUserId],
      }),
    });
    const matchingTask = TaskDetailResponseSchema.parse(await matching.json()).task;
    await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 list-filter other task',
        ownerUserId,
        assigneeUserIds: [ownerUserId],
      }),
    });

    const listed = await fetch(
      `${baseUrl}/v1/tasks?search=list-filter-needle&status=OPEN&assigneeUserId=${assigneeUserId}&pageSize=10`,
      { headers: authHeaders(ownerToken) },
    );
    const body = TaskListResponseSchema.parse(await listed.json());
    expect(body.tasks).toHaveLength(1);
    expect(body.tasks[0]?.id).toBe(matchingTask.id);
    expect(body.pageInfo).toEqual({ page: 1, pageSize: 10, total: 1, hasNextPage: false });
  });

  it('filters to tasks the authenticated actor created, bound to the actor and visibility', async () => {
    const create = async (token: string, title: string, owner: string): Promise<string> => {
      const response = await fetch(`${baseUrl}/v1/tasks`, {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({ title, ownerUserId: owner, assigneeUserIds: [] }),
      });
      expect(response.status).toBe(201);
      return TaskDetailResponseSchema.parse(await response.json()).task.id;
    };
    // Created by the owner but owned by someone else, so ownership cannot explain a match.
    const first = await create(ownerToken, 'Issue31 created-by-me-needle first', assigneeUserId);
    const second = await create(ownerToken, 'Issue31 created-by-me-needle second', assigneeUserId);
    // Created by someone else and owned by the owner, so it is visible but not created by them.
    const foreign = await create(
      assigneeToken,
      'Issue31 created-by-me-needle foreign',
      ownerUserId,
    );
    const scoped = await create(
      createOnlyToken,
      'Issue31 created-by-me-needle scoped',
      createOnlyUserId,
    );

    const list = async (token: string, query: string) => {
      const response = await fetch(`${baseUrl}/v1/tasks?search=created-by-me-needle&${query}`, {
        headers: authHeaders(token),
      });
      expect(response.status).toBe(200);
      return TaskListResponseSchema.parse(await response.json());
    };

    const everything = await list(ownerToken, 'pageSize=10');
    expect(everything.tasks.map((task) => task.id)).toEqual(
      expect.arrayContaining([first, second, foreign]),
    );

    const mine = await list(ownerToken, 'createdByMe=true&sortBy=createdAt&pageSize=10');
    const mineIds = mine.tasks.map((task) => task.id);
    expect([...mineIds].sort()).toEqual([first, second].sort());

    // A creator ID in the query cannot redirect the filter to someone else.
    const redirected = await list(
      ownerToken,
      `createdByMe=true&createdByUserId=${assigneeUserId}&sortBy=createdAt&pageSize=10`,
    );
    expect(redirected.tasks.map((task) => task.id)).toEqual(mineIds);

    const theirs = await list(assigneeToken, 'createdByMe=true&pageSize=10');
    expect(theirs.tasks.map((task) => task.id)).toEqual([foreign]);

    // Scoped visibility still applies: the create-only actor sees only its own task.
    const scopedMine = await list(createOnlyToken, 'createdByMe=true&pageSize=10');
    expect(scopedMine.tasks.map((task) => task.id)).toEqual([scoped]);
    const limitedMine = await list(limitedToken, 'createdByMe=true&pageSize=10');
    expect(limitedMine.tasks).toEqual([]);

    // Combines with other filters and paginates deterministically.
    const firstPage = await list(ownerToken, 'createdByMe=true&sortBy=createdAt&pageSize=1&page=1');
    const secondPage = await list(
      ownerToken,
      'createdByMe=true&sortBy=createdAt&pageSize=1&page=2',
    );
    expect(firstPage.tasks.map((task) => task.id)).toEqual([mineIds[0]]);
    expect(firstPage.pageInfo).toEqual({ page: 1, pageSize: 1, total: 2, hasNextPage: true });
    expect(secondPage.tasks.map((task) => task.id)).toEqual([mineIds[1]]);
    expect(secondPage.pageInfo).toEqual({ page: 2, pageSize: 1, total: 2, hasNextPage: false });
    const open = await list(ownerToken, 'createdByMe=true&status=OPEN&priority=NORMAL&pageSize=10');
    expect(open.pageInfo.total).toBe(2);
    const completed = await list(ownerToken, 'createdByMe=true&status=COMPLETED&pageSize=10');
    expect(completed.tasks).toEqual([]);

    const invalid = await fetch(`${baseUrl}/v1/tasks?createdByMe=maybe`, {
      headers: authHeaders(ownerToken),
    });
    expect(invalid.status).toBe(400);
    expect(await readErrorCode(invalid)).toBe('INVALID_TASK_LIST_QUERY');
  });

  it('records owner changes through the dedicated owner endpoint without duplicate side effects', async () => {
    const created = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 owner change task',
        ownerUserId,
        assigneeUserIds: [],
      }),
    });
    const task = TaskDetailResponseSchema.parse(await created.json()).task;

    const changed = await fetch(`${baseUrl}/v1/tasks/${task.id}/owner`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        ownerUserId: assigneeUserId,
        reason: 'Synthetic ownership handoff.',
      }),
    });
    const changedTask = TaskDetailResponseSchema.parse(await changed.json()).task;
    expect(changedTask.ownerUserId).toBe(assigneeUserId);

    const repeated = await fetch(`${baseUrl}/v1/tasks/${task.id}/owner`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        ownerUserId: assigneeUserId,
        reason: 'Synthetic retry.',
      }),
    });
    expect(TaskDetailResponseSchema.parse(await repeated.json()).task.ownerUserId).toBe(
      assigneeUserId,
    );
    expect(
      await prisma.taskEvent.count({
        where: {
          taskId: task.id,
          action: 'OWNER_CHANGED',
          previousOwnerUserId: ownerUserId,
          nextOwnerUserId: assigneeUserId,
        },
      }),
    ).toBe(1);
    expect(
      await prisma.notification.count({
        where: {
          recipientUserId: assigneeUserId,
          taskId: task.id,
          type: 'tasks.owner.changed',
        },
      }),
    ).toBe(1);
    expect(
      await prisma.auditLog.count({
        where: { entityType: 'Task', entityId: task.id, action: 'tasks.owner_changed' },
      }),
    ).toBe(1);
  });

  it('sends new assignment and owner notifications for later legitimate business events', async () => {
    const created = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 reassign owner-return notification task',
        ownerUserId,
        assigneeUserIds: [assigneeUserId],
      }),
    });
    const task = TaskDetailResponseSchema.parse(await created.json()).task;
    const initialAssignment = task.assignments.find((item) => item.userId === assigneeUserId)!;
    const initialAssignmentNotification = await prisma.notification.findFirstOrThrow({
      where: {
        taskId: task.id,
        recipientUserId: assigneeUserId,
        type: 'tasks.assignment.created',
      },
      orderBy: { createdAt: 'asc' },
    });
    await prisma.notification.update({
      where: { id: initialAssignmentNotification.id },
      data: { status: NotificationStatus.ARCHIVED, archivedAt: new Date() },
    });
    await fetch(`${baseUrl}/v1/tasks/${task.id}/assignments/${initialAssignment.id}/remove`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({ reason: 'Synthetic remove before reassign.' }),
    });
    await fetch(`${baseUrl}/v1/tasks/${task.id}/assignments`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({ userId: assigneeUserId, reason: 'Synthetic reassign.' }),
    });
    expect(
      await prisma.notification.count({
        where: {
          taskId: task.id,
          recipientUserId: assigneeUserId,
          type: 'tasks.assignment.created',
        },
      }),
    ).toBe(2);

    await fetch(`${baseUrl}/v1/tasks/${task.id}/owner`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({ ownerUserId: assigneeUserId, reason: 'Synthetic owner handoff.' }),
    });
    const firstReturn = await fetch(`${baseUrl}/v1/tasks/${task.id}/owner`, {
      method: 'POST',
      headers: authHeaders(assigneeToken),
      body: JSON.stringify({ ownerUserId, reason: 'Synthetic owner return.' }),
    });
    expect(firstReturn.status).toBe(201);
    await fetch(`${baseUrl}/v1/tasks/${task.id}/owner`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        ownerUserId: assigneeUserId,
        reason: 'Synthetic owner handoff again.',
      }),
    });
    await fetch(`${baseUrl}/v1/tasks/${task.id}/owner`, {
      method: 'POST',
      headers: authHeaders(assigneeToken),
      body: JSON.stringify({ ownerUserId, reason: 'Synthetic owner return again.' }),
    });
    expect(
      await prisma.notification.count({
        where: {
          taskId: task.id,
          recipientUserId: ownerUserId,
          type: 'tasks.owner.changed',
        },
      }),
    ).toBe(2);
  });

  it('refuses inaccessible linked task context before creating task records', async () => {
    const candidate = await prisma.candidate.create({
      data: {
        displayName: 'Issue31 Context Candidate',
        email: 'context-candidate@tasks.test',
        normalizedEmail: 'context-candidate@tasks.test',
        status: 'ACTIVE',
      },
    });
    const blocked = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(contextLimitedToken),
      body: JSON.stringify({
        title: 'Issue31 forbidden candidate context task',
        ownerUserId: contextLimitedUserId,
        assigneeUserIds: [],
        context: { candidateId: candidate.id },
      }),
    });
    expect(blocked.status).toBe(403);
    expect(await readErrorCode(blocked)).toMatch(
      /^(PERMISSION_DENIED|TASK_CONTEXT_CANDIDATE_FORBIDDEN)$/,
    );
    expect(
      await prisma.task.count({
        where: { title: 'Issue31 forbidden candidate context task' },
      }),
    ).toBe(0);
  });

  it('requires authoritative document visibility before linking task context', async () => {
    const employeeSnapshot = await snapshotRolePermissions(RoleName.EMPLOYEE);
    const privateDocument = await createTaskDocument({
      title: 'Issue31 private document link target',
      visibility: DocumentVisibility.PRIVATE,
      ownerUserId,
    });
    const publicDocument = await createTaskDocument({
      title: 'Issue31 visible document link target',
      visibility: DocumentVisibility.INTERNAL_ONLY,
      ownerUserId,
    });

    try {
      await ensureRoleWithOnlyPermissions(RoleName.EMPLOYEE, [
        'tasks:view',
        'tasks:create',
        'documents:download',
      ]);
      const noViewTitle = 'Issue31 document download without view task';
      const noViewTaskCountBefore = await prisma.task.count({ where: { title: noViewTitle } });
      const noViewAuditCountBefore = await prisma.auditLog.count({
        where: { entityType: 'Task', action: 'tasks.created' },
      });
      const noViewLink = await fetch(`${baseUrl}/v1/tasks`, {
        method: 'POST',
        headers: authHeaders(createOnlyToken),
        body: JSON.stringify({
          title: noViewTitle,
          ownerUserId: createOnlyUserId,
          assigneeUserIds: [],
          context: { documentId: publicDocument.id },
        }),
      });
      expect(noViewLink.status).toBe(404);
      expect(await readErrorCode(noViewLink)).toBe('TASK_CONTEXT_NOT_FOUND');
      expect(await prisma.task.count({ where: { title: noViewTitle } })).toBe(
        noViewTaskCountBefore,
      );
      expect(await prisma.taskEvent.count({ where: { task: { title: noViewTitle } } })).toBe(0);
      expect(await prisma.notification.count({ where: { task: { title: noViewTitle } } })).toBe(0);
      expect(
        await prisma.auditLog.count({ where: { entityType: 'Task', action: 'tasks.created' } }),
      ).toBe(noViewAuditCountBefore);
    } finally {
      await restoreRolePermissions(RoleName.EMPLOYEE, employeeSnapshot);
    }

    const privateBlocked = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(assigneeToken),
      body: JSON.stringify({
        title: 'Issue31 private document owner-only rejected task',
        ownerUserId: assigneeUserId,
        assigneeUserIds: [],
        context: { documentId: privateDocument.id },
      }),
    });
    expect(privateBlocked.status).toBe(404);
    expect(await readErrorCode(privateBlocked)).toBe('TASK_CONTEXT_NOT_FOUND');
    expect(
      await prisma.task.count({
        where: { title: 'Issue31 private document owner-only rejected task' },
      }),
    ).toBe(0);

    const allowed = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 authoritative document link task',
        ownerUserId,
        assigneeUserIds: [],
        context: { documentId: privateDocument.id },
      }),
    });
    expect(allowed.status).toBe(201);
    expect(TaskDetailResponseSchema.parse(await allowed.json()).task.context.documentId).toBe(
      privateDocument.id,
    );

    const updateTarget = TaskDetailResponseSchema.parse(
      await (
        await fetch(`${baseUrl}/v1/tasks`, {
          method: 'POST',
          headers: authHeaders(ownerToken),
          body: JSON.stringify({
            title: 'Issue31 rejected document update task',
            ownerUserId,
            assigneeUserIds: [assigneeUserId],
          }),
        })
      ).json(),
    ).task;
    const eventCountBefore = await prisma.taskEvent.count({ where: { taskId: updateTarget.id } });
    const auditCountBefore = await prisma.auditLog.count({
      where: { entityType: 'Task', entityId: updateTarget.id },
    });
    const rejectedUpdate = await fetch(`${baseUrl}/v1/tasks/${updateTarget.id}`, {
      method: 'PATCH',
      headers: authHeaders(assigneeToken),
      body: JSON.stringify({ context: { documentId: privateDocument.id } }),
    });
    expect(rejectedUpdate.status).toBe(404);
    expect(await readErrorCode(rejectedUpdate)).toBe('TASK_CONTEXT_NOT_FOUND');
    expect(
      (await prisma.task.findUniqueOrThrow({ where: { id: updateTarget.id } })).documentId,
    ).toBeNull();
    expect(await prisma.taskEvent.count({ where: { taskId: updateTarget.id } })).toBe(
      eventCountBefore,
    );
    expect(
      await prisma.auditLog.count({ where: { entityType: 'Task', entityId: updateTarget.id } }),
    ).toBe(auditCountBefore);
  });

  it('redacts inaccessible linked document IDs from task and notification responses', async () => {
    const document = await createTaskDocument({
      title: 'Issue31 task response redaction document',
      visibility: DocumentVisibility.INTERNAL_ONLY,
      ownerUserId,
    });
    const created = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 task response document redaction task',
        ownerUserId,
        assigneeUserIds: [assigneeUserId],
        context: { documentId: document.id },
      }),
    });
    expect(created.status).toBe(201);
    const task = TaskDetailResponseSchema.parse(await created.json()).task;
    expect(task.context.documentId).toBe(document.id);

    const visibleToAssignee = await fetch(`${baseUrl}/v1/tasks/${task.id}`, {
      headers: authHeaders(assigneeToken),
    });
    expect(
      TaskDetailResponseSchema.parse(await visibleToAssignee.json()).task.context.documentId,
    ).toBe(document.id);

    await prisma.document.update({
      where: { id: document.id },
      data: { visibility: DocumentVisibility.PRIVATE, ownerUserId },
    });
    const redactedToAssignee = await fetch(`${baseUrl}/v1/tasks/${task.id}`, {
      headers: authHeaders(assigneeToken),
    });
    expect(redactedToAssignee.status).toBe(200);
    expect(
      TaskDetailResponseSchema.parse(await redactedToAssignee.json()).task.context.documentId,
    ).toBeNull();
    const ownerStillSees = await fetch(`${baseUrl}/v1/tasks/${task.id}`, {
      headers: authHeaders(ownerToken),
    });
    expect(
      TaskDetailResponseSchema.parse(await ownerStillSees.json()).task.context.documentId,
    ).toBe(document.id);

    await prisma.document.update({ where: { id: document.id }, data: { ownerUserId: null } });
    const ownerless = await fetch(`${baseUrl}/v1/tasks/${task.id}`, {
      headers: authHeaders(ownerToken),
    });
    expect(
      TaskDetailResponseSchema.parse(await ownerless.json()).task.context.documentId,
    ).toBeNull();

    await prisma.document.update({
      where: { id: document.id },
      data: {
        status: DocumentStatus.ARCHIVED,
        archivedAt: new Date(),
        visibility: DocumentVisibility.INTERNAL_ONLY,
      },
    });
    const archived = await fetch(`${baseUrl}/v1/tasks/${task.id}`, {
      headers: authHeaders(assigneeToken),
    });
    expect(
      TaskDetailResponseSchema.parse(await archived.json()).task.context.documentId,
    ).toBeNull();

    const privateNotificationDocument = await createTaskDocument({
      title: 'Issue31 notification document redaction target',
      visibility: DocumentVisibility.PRIVATE,
      ownerUserId,
    });
    const assigneeNotification = await prisma.notification.create({
      data: {
        recipientUserId: assigneeUserId,
        actorUserId: ownerUserId,
        type: 'tasks.document.linked',
        title: 'Task document linked',
        bodySummary: 'A task document was linked.',
        taskId: task.id,
        documentId: privateNotificationDocument.id,
      },
    });
    const ownerNotification = await prisma.notification.create({
      data: {
        recipientUserId: ownerUserId,
        actorUserId: ownerUserId,
        type: 'tasks.document.linked',
        title: 'Task document linked',
        bodySummary: 'A task document was linked.',
        taskId: task.id,
        documentId: privateNotificationDocument.id,
      },
    });

    const assigneeRead = await fetch(
      `${baseUrl}/v1/notifications/${assigneeNotification.id}/read`,
      {
        method: 'POST',
        headers: authHeaders(assigneeToken),
      },
    );
    expect(
      NotificationDetailResponseSchema.parse(await assigneeRead.json()).notification,
    ).toMatchObject({
      taskId: task.id,
      documentId: null,
    });
    const ownerRead = await fetch(`${baseUrl}/v1/notifications/${ownerNotification.id}/read`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
    });
    expect(
      NotificationDetailResponseSchema.parse(await ownerRead.json()).notification,
    ).toMatchObject({
      taskId: task.id,
      documentId: privateNotificationDocument.id,
    });
  });

  it('requires an active assignee before moving a task to in progress', async () => {
    const created = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 in-progress invariant task',
        ownerUserId,
        assigneeUserIds: [],
      }),
    });
    const task = TaskDetailResponseSchema.parse(await created.json()).task;
    const blocked = await fetch(`${baseUrl}/v1/tasks/${task.id}/status`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({ status: 'IN_PROGRESS', reason: 'Synthetic start.' }),
    });
    expect(blocked.status).toBe(409);
    expect(await readErrorCode(blocked)).toBe('TASK_ACTIVE_ASSIGNEE_REQUIRED');
    expect((await prisma.task.findUniqueOrThrow({ where: { id: task.id } })).status).toBe('OPEN');
    expect(
      await prisma.taskEvent.count({
        where: { taskId: task.id, nextStatus: 'IN_PROGRESS' },
      }),
    ).toBe(0);
  });

  it('rejects inactive assignees inside the assignment write path without side effects', async () => {
    const inactiveUserId = await createUser('inactive-assignee@tasks.test', RoleName.HR_MANAGER);
    await prisma.user.update({
      where: { id: inactiveUserId },
      data: { status: UserStatus.SUSPENDED },
    });
    const created = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 inactive assignment target task',
        ownerUserId,
        assigneeUserIds: [],
      }),
    });
    const task = TaskDetailResponseSchema.parse(await created.json()).task;

    const blocked = await fetch(`${baseUrl}/v1/tasks/${task.id}/assignments`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({ userId: inactiveUserId, reason: 'Synthetic inactive assignment.' }),
    });
    expect(blocked.status).toBe(409);
    expect(await readErrorCode(blocked)).toBe('TASK_ASSIGNEE_NOT_ACTIVE');
    expect(
      await prisma.taskAssignment.count({ where: { taskId: task.id, userId: inactiveUserId } }),
    ).toBe(0);
    expect(
      await prisma.notification.count({
        where: { taskId: task.id, recipientUserId: inactiveUserId },
      }),
    ).toBe(0);
    expect(
      await prisma.taskEvent.count({ where: { taskId: task.id, action: 'ASSIGNEE_ADDED' } }),
    ).toBe(0);
  });

  it('scopes reminder idempotency to task and recipient without replay side effects', async () => {
    const first = TaskDetailResponseSchema.parse(
      await (
        await fetch(`${baseUrl}/v1/tasks`, {
          method: 'POST',
          headers: authHeaders(ownerToken),
          body: JSON.stringify({
            title: 'Issue31 reminder idempotency first task',
            ownerUserId,
            assigneeUserIds: [assigneeUserId],
          }),
        })
      ).json(),
    ).task;
    const second = TaskDetailResponseSchema.parse(
      await (
        await fetch(`${baseUrl}/v1/tasks`, {
          method: 'POST',
          headers: authHeaders(ownerToken),
          body: JSON.stringify({
            title: 'Issue31 reminder idempotency second task',
            ownerUserId,
            assigneeUserIds: [assigneeUserId],
          }),
        })
      ).json(),
    ).task;
    const remindAt = new Date(Date.now() + 86_400_000).toISOString();
    const idempotencyKey = 'issue31:shared-reminder-key';
    const createReminder = (taskId: string) =>
      fetch(`${baseUrl}/v1/tasks/${taskId}/reminders`, {
        method: 'POST',
        headers: authHeaders(ownerToken),
        body: JSON.stringify({ recipientUserId: assigneeUserId, remindAt, idempotencyKey }),
      });

    const firstReminder = TaskReminderDetailResponseSchema.parse(
      await (await createReminder(first.id)).json(),
    ).reminder;
    const firstReplay = TaskReminderDetailResponseSchema.parse(
      await (await createReminder(first.id)).json(),
    ).reminder;
    const secondReminder = TaskReminderDetailResponseSchema.parse(
      await (await createReminder(second.id)).json(),
    ).reminder;

    expect(firstReplay.id).toBe(firstReminder.id);
    expect(secondReminder.id).not.toBe(firstReminder.id);
    expect(
      await prisma.taskReminder.count({
        where: { recipientUserId: assigneeUserId, idempotencyKey },
      }),
    ).toBe(2);
    expect(
      await prisma.taskEvent.count({
        where: { taskId: first.id, action: 'REMINDER_CREATED' },
      }),
    ).toBe(1);
  });

  it('keeps comment mentions explicit and refuses mentions that do not grant access', async () => {
    const created = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 mention task',
        ownerUserId,
        assigneeUserIds: [assigneeUserId],
      }),
    });
    const task = TaskDetailResponseSchema.parse(await created.json()).task;
    const blockedMention = await fetch(`${baseUrl}/v1/tasks/${task.id}/comments`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        body: 'Synthetic internal task comment.',
        mentionedUserIds: [limitedUserId],
      }),
    });
    expect(blockedMention.status).toBe(403);
    expect(await readErrorCode(blockedMention)).toBe('TASK_MENTION_USER_NO_ACCESS');

    const commentResponse = await fetch(`${baseUrl}/v1/tasks/${task.id}/comments`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        body: 'Synthetic internal task comment.',
        mentionedUserIds: [assigneeUserId, ownerUserId],
      }),
    });
    expect(commentResponse.status).toBe(201);
    const comment = TaskCommentDetailResponseSchema.parse(await commentResponse.json()).comment;
    expect(comment.mentionedUserIds.sort()).toEqual([assigneeUserId, ownerUserId].sort());

    const notifications = NotificationListResponseSchema.parse(
      await (
        await fetch(`${baseUrl}/v1/notifications`, { headers: authHeaders(assigneeToken) })
      ).json(),
    ).notifications;
    expect(notifications).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ taskId: task.id, type: 'tasks.comment.mention' }),
      ]),
    );
    const ownerMentionNotifications = await prisma.notification.count({
      where: {
        recipientUserId: ownerUserId,
        taskId: task.id,
        type: 'tasks.comment.mention',
      },
    });
    expect(ownerMentionNotifications).toBe(0);
  });

  it('lists people for Task selectors by purpose without exposing account internals', async () => {
    const suspendedUser = await prisma.user.create({
      data: {
        displayName: 'Synthetic suspended option',
        email: 'suspended-option@tasks.test',
        normalizedEmail: 'suspended-option@tasks.test',
        status: UserStatus.SUSPENDED,
      },
    });
    const clientUser = await prisma.user.create({
      data: {
        displayName: 'Synthetic client option',
        email: 'client-option@tasks.test',
        normalizedEmail: 'client-option@tasks.test',
        status: UserStatus.ACTIVE,
        userType: UserType.CLIENT,
      },
    });
    const created = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 user option task',
        ownerUserId,
        assigneeUserIds: [assigneeUserId],
      }),
    });
    const task = TaskDetailResponseSchema.parse(await created.json()).task;
    const options = (token: string, query: string) =>
      fetch(`${baseUrl}/v1/tasks/user-options?${query}`, { headers: authHeaders(token) });

    const assignable = await options(ownerToken, 'purpose=assignee&search=tasks.test');
    expect(assignable.status).toBe(200);
    const assignableUsers = TaskUserOptionsResponseSchema.parse(await assignable.json()).users;
    const assignableIds = assignableUsers.map((user) => user.id);
    expect(assignableIds).toEqual(expect.arrayContaining([ownerUserId, assigneeUserId]));
    expect(assignableIds).toEqual(expect.arrayContaining([limitedUserId]));
    // Only eligible identities, and only the three fields a selector needs.
    expect(assignableIds).not.toContain(suspendedUser.id);
    expect(assignableIds).not.toContain(clientUser.id);
    for (const user of assignableUsers) {
      expect(Object.keys(user).sort()).toEqual(['displayName', 'email', 'id']);
    }
    const names = assignableUsers.map((user) => user.displayName);
    expect(names).toEqual([...names].sort((left, right) => left.localeCompare(right)));

    const narrowed = TaskUserOptionsResponseSchema.parse(
      await (await options(ownerToken, 'purpose=owner&search=assignee%40tasks')).json(),
    ).users;
    expect(narrowed.map((user) => user.id)).toEqual([assigneeUserId]);

    // Mention and reminder options require the task and only offer people who can see it.
    const withoutTask = await options(ownerToken, 'purpose=mention');
    expect(withoutTask.status).toBe(400);
    expect(await readErrorCode(withoutTask)).toBe('TASK_USER_OPTIONS_TASK_REQUIRED');
    for (const purpose of ['mention', 'reminder']) {
      const response = await options(
        ownerToken,
        `purpose=${purpose}&taskId=${task.id}&search=tasks.test`,
      );
      expect(response.status).toBe(200);
      const ids = TaskUserOptionsResponseSchema.parse(await response.json()).users.map(
        (user) => user.id,
      );
      expect(ids).toEqual(expect.arrayContaining([ownerUserId, assigneeUserId]));
      expect(ids).not.toContain(limitedUserId);
      expect(ids).not.toContain(suspendedUser.id);
    }

    // A task the actor cannot see is indistinguishable from one that does not exist.
    const hiddenTask = await options(limitedToken, `purpose=mention&taskId=${task.id}`);
    expect(hiddenTask.status).toBe(404);
    expect(await readErrorCode(hiddenTask)).toBe('TASK_NOT_FOUND');

    // Each purpose carries the permission of the write it prepares.
    const noAssign = await options(createOnlyToken, 'purpose=assignee');
    expect(noAssign.status).toBe(403);
    expect(await readErrorCode(noAssign)).toBe('TASKS_ASSIGN_REQUIRED');
    const noReminders = await options(createOnlyToken, 'purpose=reminder');
    expect(noReminders.status).toBe(403);
    expect(await readErrorCode(noReminders)).toBe('TASKS_REMINDERS_MANAGE_REQUIRED');
    const noTasks = await options(noTaskToken, 'purpose=assignee');
    expect(noTasks.status).toBe(403);
    const invalid = await options(ownerToken, 'purpose=everyone');
    expect(invalid.status).toBe(400);
    expect(await readErrorCode(invalid)).toBe('INVALID_TASK_USER_OPTIONS_QUERY');
  });

  it('lists filter-only people from visible tasks to a viewer without assignment rights', async () => {
    // These people never sign in, so they need no credential or role: owners and
    // assignees only have to be active internal users.
    const identity = async (email: string) =>
      (
        await prisma.user.create({
          data: {
            displayName: `Synthetic ${email}`,
            email,
            normalizedEmail: email,
            status: UserStatus.ACTIVE,
          },
        })
      ).id;
    const visibleOwner = await identity('filter-owner-visible@tasks.test');
    const hiddenOwner = await identity('filter-owner-hidden@tasks.test');
    const activeAssignee = await identity('filter-assignee-active@tasks.test');
    const removedAssignee = await identity('filter-assignee-removed@tasks.test');
    const archivedAssignee = await identity('filter-assignee-archived@tasks.test');
    const hiddenAssignee = await identity('filter-assignee-hidden@tasks.test');
    const createTask = async (title: string, owner: string, assignees: string[]) => {
      const response = await fetch(`${baseUrl}/v1/tasks`, {
        method: 'POST',
        headers: authHeaders(ownerToken),
        body: JSON.stringify({ title, ownerUserId: owner, assigneeUserIds: assignees }),
      });
      expect(response.status).toBe(201);
      return TaskDetailResponseSchema.parse(await response.json()).task;
    };
    // The create-only viewer sees this task only because it is an active assignee.
    const visible = await createTask('Issue31 filter options visible task', visibleOwner, [
      createOnlyUserId,
      activeAssignee,
      removedAssignee,
      archivedAssignee,
    ]);
    const hidden = await createTask('Issue31 filter options hidden task', hiddenOwner, [
      hiddenAssignee,
    ]);
    const removal = visible.assignments.find((row) => row.userId === removedAssignee)!;
    const removed = await fetch(
      `${baseUrl}/v1/tasks/${visible.id}/assignments/${removal.id}/remove`,
      {
        method: 'POST',
        headers: authHeaders(ownerToken),
        body: JSON.stringify({ reason: 'Synthetic removal for filter options.' }),
      },
    );
    expect(removed.status).toBe(201);
    await prisma.taskAssignment.updateMany({
      where: { taskId: visible.id, userId: archivedAssignee },
      data: { archivedAt: new Date() },
    });

    const filterOptions = (token: string, query: string) =>
      fetch(`${baseUrl}/v1/tasks/filter-user-options?${query}`, { headers: authHeaders(token) });
    const ids = async (token: string, query: string) => {
      const response = await filterOptions(token, query);
      expect(response.status).toBe(200);
      const users = TaskUserOptionsResponseSchema.parse(await response.json()).users;
      for (const user of users) {
        expect(Object.keys(user).sort()).toEqual(['displayName', 'email', 'id']);
      }
      return users.map((user) => user.id);
    };

    // A viewer without tasks:assign gets owners and active assignees of its visible tasks only.
    const viewerOwners = await ids(createOnlyToken, 'role=owner&search=filter-');
    expect(viewerOwners).toEqual([visibleOwner]);
    const viewerAssignees = await ids(createOnlyToken, 'role=assignee&search=filter-');
    expect(viewerAssignees).toEqual([activeAssignee]);
    // The exact raw response holds nothing beyond the three identity fields.
    const raw = (await (
      await filterOptions(createOnlyToken, 'role=owner&search=filter-owner-visible')
    ).json()) as { users: Record<string, unknown>[] };
    expect(Object.keys(raw)).toEqual(['users']);
    expect(raw.users.map((user) => Object.keys(user).sort())).toEqual([
      ['displayName', 'email', 'id'],
    ]);

    // The same viewer still cannot assign, change ownership, or use the write lookup.
    const assign = await fetch(`${baseUrl}/v1/tasks/${visible.id}/assignments`, {
      method: 'POST',
      headers: authHeaders(createOnlyToken),
      body: JSON.stringify({ userId: activeAssignee }),
    });
    expect(assign.status).toBe(403);
    const changeOwner = await fetch(`${baseUrl}/v1/tasks/${visible.id}/owner`, {
      method: 'POST',
      headers: authHeaders(createOnlyToken),
      body: JSON.stringify({ ownerUserId: activeAssignee }),
    });
    expect(changeOwner.status).toBe(403);
    const writeLookup = await fetch(`${baseUrl}/v1/tasks/user-options?purpose=owner`, {
      headers: authHeaders(createOnlyToken),
    });
    expect(writeLookup.status).toBe(403);
    expect(await readErrorCode(writeLookup)).toBe('TASKS_ASSIGN_REQUIRED');

    // A manager who oversees all tasks sees the wider visible set, still owners or active assignees only.
    const managerOwners = await ids(broadManagerToken, 'role=owner&search=filter-');
    expect([...managerOwners].sort()).toEqual([hiddenOwner, visibleOwner].sort());
    const managerAssignees = await ids(broadManagerToken, 'role=assignee&search=filter-');
    expect([...managerAssignees].sort()).toEqual([activeAssignee, hiddenAssignee].sort());
    for (const excluded of [removedAssignee, archivedAssignee]) {
      expect(managerAssignees).not.toContain(excluded);
    }

    // The chosen ID still filters the list through the normal visibility rule.
    const byAssignee = TaskListResponseSchema.parse(
      await (
        await fetch(`${baseUrl}/v1/tasks?assigneeUserId=${activeAssignee}&pageSize=100`, {
          headers: authHeaders(createOnlyToken),
        })
      ).json(),
    );
    expect(byAssignee.tasks.map((task) => task.id)).toEqual([visible.id]);
    const byHiddenOwner = TaskListResponseSchema.parse(
      await (
        await fetch(`${baseUrl}/v1/tasks?ownerUserId=${hiddenOwner}&pageSize=100`, {
          headers: authHeaders(createOnlyToken),
        })
      ).json(),
    );
    expect(byHiddenOwner.tasks).toEqual([]);
    expect(hidden.id).not.toBe(visible.id);

    // Search narrows, and at most 20 people are returned in name order.
    expect(await ids(broadManagerToken, 'role=owner&search=filter-owner-hidden')).toEqual([
      hiddenOwner,
    ]);
    const bulk = Array.from({ length: 22 }, (_, index) => ({
      displayName: `Synthetic bulk assignee ${String(index).padStart(2, '0')}`,
      email: `bulk-assignee-${index}@tasks.test`,
    }));
    await prisma.user.createMany({
      data: bulk.map((person) => ({
        ...person,
        normalizedEmail: person.email,
        status: UserStatus.ACTIVE,
      })),
    });
    const bulkTask = await createTask('Issue31 filter options bulk task', ownerUserId, []);
    const bulkUsers = await prisma.user.findMany({
      where: { normalizedEmail: { startsWith: 'bulk-assignee-' } },
      select: { id: true },
    });
    await prisma.taskAssignment.createMany({
      data: bulkUsers.map((user) => ({ taskId: bulkTask.id, userId: user.id })),
    });
    const bounded = await filterOptions(broadManagerToken, 'role=assignee&search=bulk-assignee');
    const boundedUsers = TaskUserOptionsResponseSchema.parse(await bounded.json()).users;
    expect(boundedUsers).toHaveLength(20);
    expect(boundedUsers.map((user) => user.displayName)).toEqual(
      bulk.slice(0, 20).map((person) => person.displayName),
    );

    // Task view is required, and only the two filter roles exist.
    const noTasks = await filterOptions(noTaskToken, 'role=owner');
    expect(noTasks.status).toBe(403);
    const invalid = await filterOptions(createOnlyToken, 'role=mention');
    expect(invalid.status).toBe(400);
    expect(await readErrorCode(invalid)).toBe('INVALID_TASK_FILTER_USER_OPTIONS_QUERY');
  });

  it('rejects comment creation when concurrent assignment removal removes actor visibility', async () => {
    const created = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 comment actor visibility race task',
        ownerUserId,
        assigneeUserIds: [createOnlyUserId],
      }),
    });
    const task = TaskDetailResponseSchema.parse(await created.json()).task;
    const assignment = task.assignments.find((item) => item.userId === createOnlyUserId)!;
    const commentBody = 'Synthetic actor visibility race comment.';
    const commentAuditWhere = {
      action: 'tasks.comment_created',
      actorUserId: createOnlyUserId,
      metadataSummary: 'Task comment created.',
    };
    const commentAuditCountBefore = await prisma.auditLog.count({ where: commentAuditWhere });

    const staleComment = await requestAfterAssignmentRemovalUnderTaskLock(
      task.id,
      assignment.id,
      ownerUserId,
      () =>
        fetch(`${baseUrl}/v1/tasks/${task.id}/comments`, {
          method: 'POST',
          headers: authHeaders(createOnlyToken),
          body: JSON.stringify({ body: commentBody, mentionedUserIds: [] }),
        }),
    );

    expect(staleComment.status).toBe(404);
    expect(await readErrorCode(staleComment)).toBe('TASK_NOT_FOUND');
    expect(await prisma.taskComment.count({ where: { taskId: task.id, body: commentBody } })).toBe(
      0,
    );
    expect(await prisma.taskMention.count({ where: { taskId: task.id } })).toBe(0);
    expect(
      await prisma.notification.count({
        where: { taskId: task.id, type: 'tasks.comment.mention' },
      }),
    ).toBe(0);
    expect(
      await prisma.taskEvent.count({ where: { taskId: task.id, action: 'COMMENT_CREATED' } }),
    ).toBe(0);
    expect(
      await prisma.auditLog.count({
        where: commentAuditWhere,
      }),
    ).toBe(commentAuditCountBefore);
  });

  it('rejects mention creation when concurrent assignment removal removes mentioned-user visibility', async () => {
    const created = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 comment mention visibility race task',
        ownerUserId,
        assigneeUserIds: [createOnlyUserId],
      }),
    });
    const task = TaskDetailResponseSchema.parse(await created.json()).task;
    const assignment = task.assignments.find((item) => item.userId === createOnlyUserId)!;
    const commentBody = 'Synthetic mentioned-user visibility race comment.';
    const mentionAuditWhere = {
      action: 'tasks.comment_created',
      actorUserId: ownerUserId,
      metadataSummary: 'Task comment created.',
    };
    const mentionAuditCountBefore = await prisma.auditLog.count({ where: mentionAuditWhere });

    const staleMention = await requestAfterAssignmentRemovalUnderTaskLock(
      task.id,
      assignment.id,
      ownerUserId,
      () =>
        fetch(`${baseUrl}/v1/tasks/${task.id}/comments`, {
          method: 'POST',
          headers: authHeaders(ownerToken),
          body: JSON.stringify({ body: commentBody, mentionedUserIds: [createOnlyUserId] }),
        }),
    );

    expect(staleMention.status).toBe(403);
    expect(await readErrorCode(staleMention)).toBe('TASK_MENTION_USER_NO_ACCESS');
    expect(await prisma.taskComment.count({ where: { taskId: task.id, body: commentBody } })).toBe(
      0,
    );
    expect(
      await prisma.taskMention.count({
        where: { taskId: task.id, mentionedUserId: createOnlyUserId },
      }),
    ).toBe(0);
    expect(
      await prisma.notification.count({
        where: {
          taskId: task.id,
          recipientUserId: createOnlyUserId,
          type: 'tasks.comment.mention',
        },
      }),
    ).toBe(0);
    expect(
      await prisma.taskEvent.count({ where: { taskId: task.id, action: 'COMMENT_CREATED' } }),
    ).toBe(0);
    expect(
      await prisma.auditLog.count({
        where: mentionAuditWhere,
      }),
    ).toBe(mentionAuditCountBefore);
  });

  it('enforces author, broad manager, and unauthorized comment edit/archive rules', async () => {
    const created = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 comment matrix task',
        ownerUserId,
        assigneeUserIds: [createOnlyUserId],
      }),
    });
    const task = TaskDetailResponseSchema.parse(await created.json()).task;
    const comment = TaskCommentDetailResponseSchema.parse(
      await (
        await fetch(`${baseUrl}/v1/tasks/${task.id}/comments`, {
          method: 'POST',
          headers: authHeaders(ownerToken),
          body: JSON.stringify({ body: 'Synthetic author comment.', mentionedUserIds: [] }),
        })
      ).json(),
    ).comment;

    const unauthorizedEdit = await fetch(`${baseUrl}/v1/tasks/${task.id}/comments/${comment.id}`, {
      method: 'PATCH',
      headers: authHeaders(createOnlyToken),
      body: JSON.stringify({ body: 'Synthetic unauthorized edit.' }),
    });
    expect(unauthorizedEdit.status).toBe(403);
    expect(await readErrorCode(unauthorizedEdit)).toBe('TASK_COMMENT_AUTHOR_REQUIRED');

    const authorEdit = await fetch(`${baseUrl}/v1/tasks/${task.id}/comments/${comment.id}`, {
      method: 'PATCH',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({ body: 'Synthetic author edit.' }),
    });
    expect(TaskCommentDetailResponseSchema.parse(await authorEdit.json()).comment.status).toBe(
      'EDITED',
    );

    const managerEdit = await fetch(`${baseUrl}/v1/tasks/${task.id}/comments/${comment.id}`, {
      method: 'PATCH',
      headers: authHeaders(broadManagerToken),
      body: JSON.stringify({ body: 'Synthetic broad manager edit.' }),
    });
    expect(TaskCommentDetailResponseSchema.parse(await managerEdit.json()).comment.status).toBe(
      'EDITED',
    );

    const unauthorizedArchive = await fetch(
      `${baseUrl}/v1/tasks/${task.id}/comments/${comment.id}/archive`,
      { method: 'POST', headers: authHeaders(createOnlyToken) },
    );
    expect(unauthorizedArchive.status).toBe(403);
    expect(await readErrorCode(unauthorizedArchive)).toBe('TASK_COMMENT_AUTHOR_REQUIRED');

    const archived = await fetch(`${baseUrl}/v1/tasks/${task.id}/comments/${comment.id}/archive`, {
      method: 'POST',
      headers: authHeaders(broadManagerToken),
    });
    expect(TaskCommentDetailResponseSchema.parse(await archived.json()).comment.status).toBe(
      'ARCHIVED',
    );
  });

  it('lists, marks read, reads all, and archives visible notifications', async () => {
    const created = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 notification lifecycle task',
        ownerUserId,
        assigneeUserIds: [assigneeUserId],
      }),
    });
    const task = TaskDetailResponseSchema.parse(await created.json()).task;
    await fetch(`${baseUrl}/v1/tasks/${task.id}/comments`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        body: 'Synthetic notification lifecycle comment.',
        mentionedUserIds: [assigneeUserId],
      }),
    });

    const unreadList = NotificationListResponseSchema.parse(
      await (
        await fetch(`${baseUrl}/v1/notifications?status=UNREAD&pageSize=10`, {
          headers: authHeaders(assigneeToken),
        })
      ).json(),
    );
    const notification = unreadList.notifications.find(
      (item) => item.taskId === task.id && item.type === 'tasks.comment.mention',
    );
    expect(notification?.taskTitle).toBe(task.title);
    expect(notification?.actorDisplayName).toBeTruthy();
    expect(notification?.commentId).toBe(
      (
        await prisma.taskMention.findUniqueOrThrow({
          where: { notificationId: notification!.id },
        })
      ).commentId,
    );
    expect(unreadList.pageInfo.total).toBeGreaterThanOrEqual(1);

    const readOne = await fetch(`${baseUrl}/v1/notifications/${notification!.id}/read`, {
      method: 'POST',
      headers: authHeaders(assigneeToken),
    });
    expect(NotificationDetailResponseSchema.parse(await readOne.json()).notification.status).toBe(
      'READ',
    );

    const readAll = await fetch(`${baseUrl}/v1/notifications/read-all`, {
      method: 'POST',
      headers: authHeaders(assigneeToken),
      body: JSON.stringify({ status: 'UNREAD' }),
    });
    expect(
      NotificationReadAllResponseSchema.parse(await readAll.json()).updatedCount,
    ).toBeGreaterThanOrEqual(0);

    const archived = await fetch(`${baseUrl}/v1/notifications/${notification!.id}/archive`, {
      method: 'POST',
      headers: authHeaders(assigneeToken),
    });
    expect(archived.status).toBe(201);
    expect(
      (await prisma.notification.findUniqueOrThrow({ where: { id: notification!.id } })).status,
    ).toBe('ARCHIVED');
    const visible = NotificationListResponseSchema.parse(
      await (
        await fetch(`${baseUrl}/v1/notifications?pageSize=100`, {
          headers: authHeaders(assigneeToken),
        })
      ).json(),
    );
    expect(visible.notifications.map((item) => item.id)).not.toContain(notification!.id);
  });

  it('processes reminders durably, retries failures, and cancels pending reminders on completion', async () => {
    const created = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 reminder task',
        ownerUserId,
        assigneeUserIds: [assigneeUserId],
        dueAt: new Date(Date.now() - 60_000).toISOString(),
      }),
    });
    const task = TaskDetailResponseSchema.parse(await created.json()).task;
    const dueReminderResponse = await fetch(`${baseUrl}/v1/tasks/${task.id}/reminders`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        recipientUserId: assigneeUserId,
        remindAt: new Date(Date.now() - 1_000).toISOString(),
        idempotencyKey: `issue31:${task.id}:due`,
      }),
    });
    const dueReminder = TaskReminderDetailResponseSchema.parse(
      await dueReminderResponse.json(),
    ).reminder;
    await prisma.taskReminder.update({
      where: { id: dueReminder.id },
      data: {
        status: TaskReminderStatus.FAILED,
        failureReason: 'Synthetic prior delivery failure.',
        attemptCount: 1,
      },
    });
    expect(
      (await prisma.taskReminder.findUniqueOrThrow({ where: { id: dueReminder.id } })).status,
    ).toBe(TaskReminderStatus.FAILED);

    // R-036 / D-088: FAILED is terminal for automatic processing. The manual
    // retry path is a reschedule, which resets the attempt state.
    const skipped = await fetch(`${baseUrl}/v1/tasks/reminders/process-due`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({ limit: 10 }),
    });
    expect(skipped.status).toBe(201);
    const skippedBody = TaskReminderProcessResponseSchema.parse(await skipped.json());
    expect(skippedBody.remindersDelivered).toBe(0);
    expect(skippedBody.overdueNotificationsCreated).toBeGreaterThanOrEqual(1);
    expect(
      (await prisma.taskReminder.findUniqueOrThrow({ where: { id: dueReminder.id } })).status,
    ).toBe(TaskReminderStatus.FAILED);
    expect(
      await prisma.notification.count({
        where: { idempotencyKey: `task-reminder:${dueReminder.id}` },
      }),
    ).toBe(0);
    const rescheduled = await fetch(`${baseUrl}/v1/tasks/${task.id}/reminders/${dueReminder.id}`, {
      method: 'PATCH',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({ remindAt: new Date(Date.now() - 1_000).toISOString() }),
    });
    expect(rescheduled.status).toBe(200);
    const rescheduledRecord = await prisma.taskReminder.findUniqueOrThrow({
      where: { id: dueReminder.id },
    });
    expect(rescheduledRecord.status).toBe(TaskReminderStatus.PENDING);
    expect(rescheduledRecord.attemptCount).toBe(0);
    expect(rescheduledRecord.claimedAt).toBeNull();
    expect(rescheduledRecord.failureReason).toBeNull();

    const retried = await fetch(`${baseUrl}/v1/tasks/reminders/process-due`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({ limit: 10 }),
    });
    const retryBody = TaskReminderProcessResponseSchema.parse(await retried.json());
    expect(retryBody.remindersDelivered).toBe(1);
    expect(
      await prisma.notification.count({
        where: { idempotencyKey: `task-reminder:${dueReminder.id}` },
      }),
    ).toBe(1);

    const concurrentReminderResponse = await fetch(`${baseUrl}/v1/tasks/${task.id}/reminders`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        recipientUserId: assigneeUserId,
        remindAt: new Date(Date.now() - 1_000).toISOString(),
        idempotencyKey: `issue31:${task.id}:concurrent`,
      }),
    });
    const concurrentReminder = TaskReminderDetailResponseSchema.parse(
      await concurrentReminderResponse.json(),
    ).reminder;
    await Promise.all([
      fetch(`${baseUrl}/v1/tasks/reminders/process-due`, {
        method: 'POST',
        headers: authHeaders(ownerToken),
        body: JSON.stringify({ limit: 10 }),
      }),
      fetch(`${baseUrl}/v1/tasks/reminders/process-due`, {
        method: 'POST',
        headers: authHeaders(ownerToken),
        body: JSON.stringify({ limit: 10 }),
      }),
    ]);
    expect(
      await prisma.notification.count({
        where: { idempotencyKey: `task-reminder:${concurrentReminder.id}` },
      }),
    ).toBe(1);

    const pendingReminderResponse = await fetch(`${baseUrl}/v1/tasks/${task.id}/reminders`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        recipientUserId: assigneeUserId,
        remindAt: new Date(Date.now() + 86_400_000).toISOString(),
        idempotencyKey: `issue31:${task.id}:future`,
      }),
    });
    const pendingReminder = TaskReminderDetailResponseSchema.parse(
      await pendingReminderResponse.json(),
    ).reminder;
    await fetch(`${baseUrl}/v1/tasks/${task.id}/complete`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({ reason: 'Synthetic work done.' }),
    });
    expect(
      (await prisma.taskReminder.findUniqueOrThrow({ where: { id: pendingReminder.id } })).status,
    ).toBe(TaskReminderStatus.CANCELED);
  });

  it('authorizes reminder update/cancel and rejects sent or canceled reminder mutation', async () => {
    const created = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 reminder authorization state task',
        ownerUserId,
        assigneeUserIds: [assigneeUserId, createOnlyUserId],
      }),
    });
    const task = TaskDetailResponseSchema.parse(await created.json()).task;
    const reminder = TaskReminderDetailResponseSchema.parse(
      await (
        await fetch(`${baseUrl}/v1/tasks/${task.id}/reminders`, {
          method: 'POST',
          headers: authHeaders(ownerToken),
          body: JSON.stringify({
            recipientUserId: assigneeUserId,
            remindAt: new Date(Date.now() + 86_400_000).toISOString(),
            idempotencyKey: `issue31:${task.id}:auth-state`,
          }),
        })
      ).json(),
    ).reminder;

    const unauthorizedUpdate = await fetch(
      `${baseUrl}/v1/tasks/${task.id}/reminders/${reminder.id}`,
      {
        method: 'PATCH',
        headers: authHeaders(createOnlyToken),
        body: JSON.stringify({ remindAt: new Date(Date.now() + 172_800_000).toISOString() }),
      },
    );
    expect(unauthorizedUpdate.status).toBe(403);
    expect(
      (
        await prisma.taskReminder.findUniqueOrThrow({ where: { id: reminder.id } })
      ).remindAt.toISOString(),
    ).toBe(reminder.remindAt);

    const rescheduled = await fetch(`${baseUrl}/v1/tasks/${task.id}/reminders/${reminder.id}`, {
      method: 'PATCH',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({ remindAt: new Date(Date.now() + 172_800_000).toISOString() }),
    });
    expect(TaskReminderDetailResponseSchema.parse(await rescheduled.json()).reminder.status).toBe(
      TaskReminderStatus.PENDING,
    );

    const canceled = await fetch(`${baseUrl}/v1/tasks/${task.id}/reminders/${reminder.id}/cancel`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
    });
    expect(TaskReminderDetailResponseSchema.parse(await canceled.json()).reminder.status).toBe(
      TaskReminderStatus.CANCELED,
    );

    const updateCanceled = await fetch(`${baseUrl}/v1/tasks/${task.id}/reminders/${reminder.id}`, {
      method: 'PATCH',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({ remindAt: new Date(Date.now() + 259_200_000).toISOString() }),
    });
    expect(updateCanceled.status).toBe(409);
    expect(await readErrorCode(updateCanceled)).toBe('TASK_REMINDER_NOT_RESCHEDULABLE');

    const sentReminder = TaskReminderDetailResponseSchema.parse(
      await (
        await fetch(`${baseUrl}/v1/tasks/${task.id}/reminders`, {
          method: 'POST',
          headers: authHeaders(ownerToken),
          body: JSON.stringify({
            recipientUserId: assigneeUserId,
            remindAt: new Date(Date.now() - 1_000).toISOString(),
            idempotencyKey: `issue31:${task.id}:sent-state`,
          }),
        })
      ).json(),
    ).reminder;
    await fetch(`${baseUrl}/v1/tasks/reminders/process-due`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({ limit: 10 }),
    });
    const updateSent = await fetch(`${baseUrl}/v1/tasks/${task.id}/reminders/${sentReminder.id}`, {
      method: 'PATCH',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({ remindAt: new Date(Date.now() + 86_400_000).toISOString() }),
    });
    expect(updateSent.status).toBe(409);
    expect(await readErrorCode(updateSent)).toBe('TASK_REMINDER_NOT_RESCHEDULABLE');
    const cancelSent = await fetch(
      `${baseUrl}/v1/tasks/${task.id}/reminders/${sentReminder.id}/cancel`,
      { method: 'POST', headers: authHeaders(ownerToken) },
    );
    expect(cancelSent.status).toBe(409);
    expect(await readErrorCode(cancelSent)).toBe('TASK_REMINDER_NOT_CANCELABLE');
    expect(
      (await prisma.taskReminder.findUniqueOrThrow({ where: { id: sentReminder.id } })).status,
    ).toBe(TaskReminderStatus.SENT);
  });

  it('rejects reminder creation when concurrent assignment removal removes recipient visibility', async () => {
    const created = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 reminder recipient visibility race task',
        ownerUserId,
        assigneeUserIds: [createOnlyUserId],
      }),
    });
    const task = TaskDetailResponseSchema.parse(await created.json()).task;
    const assignment = task.assignments.find((item) => item.userId === createOnlyUserId)!;
    const idempotencyKey = `issue31:${task.id}:recipient-visibility-race`;
    const reminderAuditWhere = {
      action: 'tasks.reminder_created',
      actorUserId: ownerUserId,
      metadataSummary: 'Task reminder created.',
    };
    const reminderAuditCountBefore = await prisma.auditLog.count({ where: reminderAuditWhere });

    const staleReminder = await requestAfterAssignmentRemovalUnderTaskLock(
      task.id,
      assignment.id,
      ownerUserId,
      () =>
        fetch(`${baseUrl}/v1/tasks/${task.id}/reminders`, {
          method: 'POST',
          headers: authHeaders(ownerToken),
          body: JSON.stringify({
            recipientUserId: createOnlyUserId,
            remindAt: new Date(Date.now() + 86_400_000).toISOString(),
            idempotencyKey,
          }),
        }),
    );

    expect(staleReminder.status).toBe(403);
    expect(await readErrorCode(staleReminder)).toBe('TASK_REMINDER_RECIPIENT_NO_ACCESS');
    expect(
      await prisma.taskReminder.count({
        where: { taskId: task.id, recipientUserId: createOnlyUserId, idempotencyKey },
      }),
    ).toBe(0);
    expect(
      await prisma.notification.count({
        where: { taskId: task.id, type: 'tasks.reminder.due' },
      }),
    ).toBe(0);
    expect(
      await prisma.taskEvent.count({ where: { taskId: task.id, action: 'REMINDER_CREATED' } }),
    ).toBe(0);
    expect(
      await prisma.auditLog.count({
        where: reminderAuditWhere,
      }),
    ).toBe(reminderAuditCountBefore);
  });

  it('keeps reminder processing serialized against update and cancel requests', async () => {
    const created = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 reminder race task',
        ownerUserId,
        assigneeUserIds: [assigneeUserId],
      }),
    });
    const task = TaskDetailResponseSchema.parse(await created.json()).task;
    const makeDueReminder = async (key: string) =>
      TaskReminderDetailResponseSchema.parse(
        await (
          await fetch(`${baseUrl}/v1/tasks/${task.id}/reminders`, {
            method: 'POST',
            headers: authHeaders(ownerToken),
            body: JSON.stringify({
              recipientUserId: assigneeUserId,
              remindAt: new Date(Date.now() - 1_000).toISOString(),
              idempotencyKey: `issue31:${task.id}:${key}`,
            }),
          })
        ).json(),
      ).reminder;

    const updateRace = await makeDueReminder('process-update-race');
    await Promise.allSettled([
      fetch(`${baseUrl}/v1/tasks/reminders/process-due`, {
        method: 'POST',
        headers: authHeaders(ownerToken),
        body: JSON.stringify({ limit: 10 }),
      }),
      fetch(`${baseUrl}/v1/tasks/${task.id}/reminders/${updateRace.id}`, {
        method: 'PATCH',
        headers: authHeaders(ownerToken),
        body: JSON.stringify({ remindAt: new Date(Date.now() + 86_400_000).toISOString() }),
      }),
    ]);
    const updateRaceRecord = await prisma.taskReminder.findUniqueOrThrow({
      where: { id: updateRace.id },
    });
    expect([TaskReminderStatus.PENDING, TaskReminderStatus.SENT]).toContain(
      updateRaceRecord.status,
    );
    expect(
      updateRaceRecord.status === TaskReminderStatus.SENT
        ? updateRaceRecord.deliveredAt !== null
        : updateRaceRecord.deliveredAt === null && updateRaceRecord.remindAt > new Date(),
    ).toBe(true);

    const cancelRace = await makeDueReminder('process-cancel-race');
    await Promise.allSettled([
      fetch(`${baseUrl}/v1/tasks/reminders/process-due`, {
        method: 'POST',
        headers: authHeaders(ownerToken),
        body: JSON.stringify({ limit: 10 }),
      }),
      fetch(`${baseUrl}/v1/tasks/${task.id}/reminders/${cancelRace.id}/cancel`, {
        method: 'POST',
        headers: authHeaders(ownerToken),
      }),
    ]);
    const cancelRaceRecord = await prisma.taskReminder.findUniqueOrThrow({
      where: { id: cancelRace.id },
    });
    expect([TaskReminderStatus.CANCELED, TaskReminderStatus.SENT]).toContain(
      cancelRaceRecord.status,
    );
    expect(
      cancelRaceRecord.status === TaskReminderStatus.SENT
        ? cancelRaceRecord.deliveredAt !== null && cancelRaceRecord.canceledAt === null
        : cancelRaceRecord.deliveredAt === null && cancelRaceRecord.canceledAt !== null,
    ).toBe(true);
  });

  it('keeps notification reads, archives, stale links, and read-all scoped to the owner', async () => {
    const created = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 notification safety task',
        ownerUserId,
        assigneeUserIds: [assigneeUserId, noViewInternalUserId],
      }),
    });
    const task = TaskDetailResponseSchema.parse(await created.json()).task;
    const assigneeNotification = await prisma.notification.findFirstOrThrow({
      where: {
        taskId: task.id,
        recipientUserId: assigneeUserId,
        type: 'tasks.assignment.created',
      },
    });
    const crossRead = await fetch(`${baseUrl}/v1/notifications/${assigneeNotification.id}/read`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
    });
    expect(crossRead.status).toBe(404);
    expect(await readErrorCode(crossRead)).toBe('NOTIFICATION_NOT_FOUND');
    const crossArchive = await fetch(
      `${baseUrl}/v1/notifications/${assigneeNotification.id}/archive`,
      { method: 'POST', headers: authHeaders(ownerToken) },
    );
    expect(crossArchive.status).toBe(404);
    expect(await readErrorCode(crossArchive)).toBe('NOTIFICATION_NOT_FOUND');

    const staleNotification = await prisma.notification.findFirstOrThrow({
      where: { taskId: task.id, recipientUserId: noViewInternalUserId },
    });
    const staleRead = await fetch(`${baseUrl}/v1/notifications/${staleNotification.id}/read`, {
      method: 'POST',
      headers: authHeaders(noViewInternalToken),
    });
    expect(NotificationDetailResponseSchema.parse(await staleRead.json()).notification.taskId).toBe(
      null,
    );

    const unreadBefore = await prisma.notification.count({
      where: { recipientUserId: assigneeUserId, status: NotificationStatus.UNREAD },
    });
    const invalidReadAll = await fetch(`${baseUrl}/v1/notifications/read-all`, {
      method: 'POST',
      headers: authHeaders(assigneeToken),
      body: JSON.stringify({ status: 'READ' }),
    });
    expect(invalidReadAll.status).toBe(400);
    expect(
      await prisma.notification.count({
        where: { recipientUserId: assigneeUserId, status: NotificationStatus.UNREAD },
      }),
    ).toBe(unreadBefore);
  });

  it('keeps task completion and cancellation idempotent without duplicate audit or history', async () => {
    const created = await fetch(`${baseUrl}/v1/tasks`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({
        title: 'Issue31 idempotent lifecycle task',
        ownerUserId,
        assigneeUserIds: [assigneeUserId],
      }),
    });
    const task = TaskDetailResponseSchema.parse(await created.json()).task;
    const firstComplete = await fetch(`${baseUrl}/v1/tasks/${task.id}/complete`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({ reason: 'Synthetic complete.' }),
    });
    const secondComplete = await fetch(`${baseUrl}/v1/tasks/${task.id}/complete`, {
      method: 'POST',
      headers: authHeaders(ownerToken),
      body: JSON.stringify({ reason: 'Synthetic retry.' }),
    });
    expect(TaskDetailResponseSchema.parse(await firstComplete.json()).task.status).toBe(
      TaskStatus.COMPLETED,
    );
    expect(TaskDetailResponseSchema.parse(await secondComplete.json()).task.status).toBe(
      TaskStatus.COMPLETED,
    );
    expect(
      await prisma.taskEvent.count({
        where: { taskId: task.id, action: 'COMPLETED' },
      }),
    ).toBe(1);
    expect(
      await prisma.auditLog.count({
        where: { entityType: 'Task', entityId: task.id, action: 'tasks.completed' },
      }),
    ).toBe(1);
  });
});
