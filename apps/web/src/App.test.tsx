import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StrictMode } from 'react';

import { App } from './App.js';

async function primaryLink(name: string | RegExp) {
  const navigation = await screen.findByRole('navigation', { name: 'Primary navigation' });
  return within(navigation).findByRole('link', { name });
}

import { AUTH_COORDINATION_KEY } from './auth/auth-cross-tab.js';
import { openMissionRecord } from './missions/mission-test-navigation.js';
import { taskDetail, taskSummary } from './tasks/task-test-data.js';

const syntheticMissionId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

describe('App', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.history.pushState({}, '', '/');
  });

  it('shows API health returned through the configured API client', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          status: 'ok',
          service: 'hire-me-api',
          timestamp: '2026-07-21T10:00:00.000Z',
          uptimeSeconds: 1,
        }),
        { headers: { 'Content-Type': 'application/json' } },
      ),
    );

    render(<App />);

    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeVisible();
    expect(await screen.findByText('Service available')).toBeVisible();
  });

  it('logs in without storing tokens in browser storage and logs out', async () => {
    const localStorageSpy = vi.spyOn(Storage.prototype, 'setItem');
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
      const url = input instanceof Request ? input.url : input.toString();

      if (url.endsWith('/health')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              status: 'ok',
              service: 'hire-me-api',
              timestamp: '2026-07-21T10:00:00.000Z',
              uptimeSeconds: 1,
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (url.endsWith('/auth/refresh')) {
        return Promise.resolve(new Response('{}', { status: 401 }));
      }

      if (url.endsWith('/auth/login')) {
        expect(init?.credentials).toBe('include');
        return Promise.resolve(
          new Response(
            JSON.stringify({
              accessToken: 'synthetic-access-token',
              accessTokenExpiresAt: '2026-07-21T10:05:00.000Z',
              user: {
                id: '6f6d50ec-7fcf-4420-b41d-d723bdd7b07d',
                displayName: 'Development Administrator',
                email: 'admin@example.test',
                permissions: ['records:view'],
              },
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (url.endsWith('/auth/logout')) {
        expect((init?.headers as Record<string, string>).Authorization).toBe(
          'Bearer synthetic-access-token',
        );
        return Promise.resolve(new Response(JSON.stringify({ status: 'ok' })));
      }

      return Promise.reject(new Error(`Unexpected request ${url}`));
    });

    render(<App />);

    fireEvent.change(await screen.findByLabelText(/email/i), {
      target: { value: 'admin@example.test' },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: 'Synthetic-password-123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    fireEvent.click(await screen.findByLabelText('Account and session'));
    expect(await screen.findByText('Development Administrator')).toBeVisible();
    expect(localStorageSpy).toHaveBeenCalled();
    for (const [key, value] of localStorageSpy.mock.calls) {
      expect(key).toBe(AUTH_COORDINATION_KEY);
      expect(value).not.toContain('synthetic-access-token');
      expect(value).not.toContain('admin@example.test');
      expect(value).not.toContain('6f6d50ec-7fcf-4420-b41d-d723bdd7b07d');
    }

    fireEvent.click(screen.getByRole('button', { name: /sign out/i }));

    expect(await screen.findByRole('button', { name: /login/i })).toBeVisible();
    expect(fetchMock).toHaveBeenCalledWith(
      'http://127.0.0.1:3000/auth/logout',
      expect.objectContaining({ method: 'POST', credentials: 'include' }),
    );
  });

  it('shows permission denied on the protected administration route', async () => {
    window.history.pushState({}, '', '/admin');
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = input instanceof Request ? input.url : input.toString();

      if (url.endsWith('/health')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              status: 'ok',
              service: 'hire-me-api',
              timestamp: '2026-07-21T10:00:00.000Z',
              uptimeSeconds: 1,
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (url.endsWith('/auth/refresh')) {
        return Promise.resolve(new Response('{}', { status: 401 }));
      }

      if (url.endsWith('/auth/login')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              accessToken: 'synthetic-access-token',
              accessTokenExpiresAt: '2026-07-21T10:05:00.000Z',
              user: {
                id: '6f6d50ec-7fcf-4420-b41d-d723bdd7b07d',
                displayName: 'Limited User',
                email: 'limited@example.test',
                permissions: ['records:view'],
              },
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      return Promise.reject(new Error(`Unexpected request ${url}`));
    });

    render(<App />);

    fireEvent.change(await screen.findByLabelText(/email/i), {
      target: { value: 'limited@example.test' },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: 'Synthetic-password-123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Permission denied.');
    expect(screen.queryByRole('link', { name: /administration/i })).not.toBeInTheDocument();
  });

  it('does not expose task controls to users without task permissions', async () => {
    window.history.pushState({}, '', '/tasks');
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = input instanceof Request ? input.url : input.toString();

      if (url.endsWith('/health')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              status: 'ok',
              service: 'hire-me-api',
              timestamp: '2026-07-21T10:00:00.000Z',
              uptimeSeconds: 1,
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (url.endsWith('/auth/refresh')) {
        return Promise.resolve(new Response('{}', { status: 401 }));
      }

      if (url.endsWith('/auth/login')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              accessToken: 'synthetic-access-token',
              accessTokenExpiresAt: '2026-07-21T10:05:00.000Z',
              user: {
                id: '6f6d50ec-7fcf-4420-b41d-d723bdd7b07d',
                displayName: 'No Task User',
                email: 'no-task@example.test',
                permissions: ['records:view'],
              },
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      return Promise.reject(new Error(`Unexpected request ${url}`));
    });

    render(<App />);

    fireEvent.change(await screen.findByLabelText(/email/i), {
      target: { value: 'no-task@example.test' },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: 'Synthetic-password-123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Permission denied.');
    expect(screen.queryByRole('link', { name: /tasks/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('form', { name: /create task/i })).not.toBeInTheDocument();
  });

  // This end-to-end route test includes cold lazy-module loading, auth restore,
  // and three independently fetched task columns; complete-suite runs measured
  // just over the global 5s cap, while the assertion and permission checks pass.
  it('loads read-only task lists without mutation controls', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
      const url = input instanceof Request ? input.url : input.toString();

      if (url.endsWith('/health')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              status: 'ok',
              service: 'hire-me-api',
              timestamp: '2026-07-21T10:00:00.000Z',
              uptimeSeconds: 1,
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (url.endsWith('/auth/refresh')) {
        return Promise.resolve(new Response('{}', { status: 401 }));
      }

      if (url.endsWith('/auth/login')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              accessToken: 'synthetic-access-token',
              accessTokenExpiresAt: '2026-07-21T10:05:00.000Z',
              user: {
                id: '6f6d50ec-7fcf-4420-b41d-d723bdd7b07d',
                displayName: 'Read Only Task User',
                email: 'readonly@example.test',
                permissions: ['tasks:view', 'notifications:view_own'],
              },
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (url.endsWith(`/v1/tasks/${taskSummary.id}`) && init?.method !== 'POST') {
        return Promise.resolve(
          new Response(JSON.stringify({ task: taskDetail }), {
            headers: { 'Content-Type': 'application/json' },
          }),
        );
      }

      if (url.includes('/v1/tasks') && init?.method !== 'POST') {
        // The board reads one page per status column; this task is only in To do.
        const status = new URL(url).searchParams.get('status');
        return Promise.resolve(
          new Response(
            JSON.stringify({
              tasks: status && status !== 'OPEN' ? [] : [taskSummary],
              pageInfo: { page: 1, pageSize: 25, total: 1, hasNextPage: false },
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (url.includes('/v1/notifications')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              notifications: [],
              pageInfo: { page: 1, pageSize: 25, total: 0, hasNextPage: false },
            }),
            {
              headers: { 'Content-Type': 'application/json' },
            },
          ),
        );
      }

      return Promise.reject(new Error(`Unexpected request ${url}`));
    });

    render(<App />);

    fireEvent.change(await screen.findByLabelText(/email/i), {
      target: { value: 'readonly@example.test' },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: 'Synthetic-password-123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));
    fireEvent.click(await primaryLink(/tasks/i));

    // The Tasks route is code-split and its board data is loaded after that
    // module mounts. Under the complete CI suite, this observable route+data
    // transition can exceed the default one-second query window.
    const taskCard = await screen.findByRole(
      'button',
      { name: /Review candidate follow-up/ },
      { timeout: 5000 },
    );
    expect(taskCard).toBeVisible();
    expect(screen.queryByRole('button', { name: /new task/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('form', { name: /create task/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /process reminders/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Review candidate follow-up/ }));
    const detail = await screen.findByRole('dialog', { name: /Review candidate follow-up/ });
    expect(within(detail).queryByRole('button', { name: /edit/i })).not.toBeInTheDocument();
    expect(within(detail).queryByRole('form', { name: /workflow/i })).not.toBeInTheDocument();
    expect(
      within(detail).queryByRole('button', { name: /change owner|add assignee|archive/i }),
    ).not.toBeInTheDocument();
    expect(
      within(detail).queryByRole('button', { name: /add comment|add reminder/i }),
    ).not.toBeInTheDocument();
  }, 10_000);

  it('lets authorized staff create tasks through environment-configured API calls', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
      const url = input instanceof Request ? input.url : input.toString();

      if (url.endsWith('/health')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              status: 'ok',
              service: 'hire-me-api',
              timestamp: '2026-07-21T10:00:00.000Z',
              uptimeSeconds: 1,
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (url.endsWith('/auth/refresh')) {
        return Promise.resolve(new Response('{}', { status: 401 }));
      }

      if (url.endsWith('/auth/login')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              accessToken: 'synthetic-access-token',
              accessTokenExpiresAt: '2026-07-21T10:05:00.000Z',
              user: {
                id: '6f6d50ec-7fcf-4420-b41d-d723bdd7b07d',
                displayName: 'Task Manager',
                email: 'tasks@example.test',
                permissions: [
                  'tasks:view',
                  'tasks:create',
                  'tasks:assign',
                  'tasks:transition',
                  'tasks:comment',
                  'tasks:reminders:manage',
                  'notifications:view_own',
                ],
              },
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (url.includes('/v1/tasks') && init?.method !== 'POST') {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              tasks: [],
              pageInfo: { page: 1, pageSize: 25, total: 0, hasNextPage: false },
            }),
            {
              headers: { 'Content-Type': 'application/json' },
            },
          ),
        );
      }

      if (url.endsWith('/v1/tasks') && init?.method === 'POST') {
        expect(JSON.parse(init.body as string)).toEqual(
          expect.objectContaining({
            title: 'Call client after interview',
            ownerUserId: '6f6d50ec-7fcf-4420-b41d-d723bdd7b07d',
          }),
        );
        return Promise.resolve(
          new Response(
            JSON.stringify({
              task: {
                id: '22222222-2222-4222-8222-222222222222',
                title: 'Call client after interview',
                description: null,
                status: 'OPEN',
                priority: 'NORMAL',
                startAt: null,
                dueAt: null,
                timezone: null,
                ownerUserId: '6f6d50ec-7fcf-4420-b41d-d723bdd7b07d',
                ownerDisplayName: 'Task Manager',
                assigneeUserIds: [],
                context: {
                  candidateId: null,
                  clientId: null,
                  clientContactId: null,
                  recruitmentMissionId: null,
                  missionRecruiterId: null,
                  missionCandidateId: null,
                  interviewId: null,
                  recruitmentOfferId: null,
                  recruitmentOfferVersionId: null,
                  missionPlacementId: null,
                  trainingProgramId: null,
                  trainingSessionId: null,
                  trainingEnrollmentId: null,
                  trainingSessionParticipationId: null,
                  documentId: null,
                },
                completedAt: null,
                canceledAt: null,
                archivedAt: null,
                createdAt: '2026-07-21T10:00:00.000Z',
                updatedAt: '2026-07-21T10:00:00.000Z',
                assignments: [],
                comments: [],
                reminders: [],
                history: [],
              },
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (url.includes('/v1/notifications')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              notifications: [],
              pageInfo: { page: 1, pageSize: 25, total: 0, hasNextPage: false },
            }),
            {
              headers: { 'Content-Type': 'application/json' },
            },
          ),
        );
      }

      return Promise.reject(new Error(`Unexpected request ${url}`));
    });

    render(<App />);

    fireEvent.change(await screen.findByLabelText(/email/i), {
      target: { value: 'tasks@example.test' },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: 'Synthetic-password-123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));
    fireEvent.click(await primaryLink(/tasks/i));
    fireEvent.click(await screen.findByRole('button', { name: /new task/i }));
    fireEvent.change(await screen.findByLabelText(/^title/i), {
      target: { value: 'Call client after interview' },
    });
    fireEvent.click(screen.getByRole('button', { name: /create task/i }));

    expect(await screen.findByText('Task created.')).toBeVisible();
    expect(fetchMock).toHaveBeenCalledWith(
      'http://127.0.0.1:3000/v1/tasks',
      expect.objectContaining({ method: 'POST', credentials: 'include' }),
    );
  });

  it('loads administration data and creates an internal user through contracts', async () => {
    const userId = '57baf24e-8837-4378-aa0d-e98f0473f665';
    const roleId = 'f135c142-f840-4e29-a10c-e2f1851ec4a1';
    const permissionId = 'e1692b9c-af8c-49ca-8997-566679131796';
    const createdUserId = '80d1e2f7-6dc9-4ed9-aafd-6911ec9bd411';
    const userSummary = {
      id: userId,
      displayName: 'Admin User',
      email: 'admin@example.test',
      normalizedEmail: 'admin@example.test',
      status: 'ACTIVE',
      userType: 'INTERNAL',
      locale: 'en',
      lastLoginAt: null,
      archivedAt: null,
      createdAt: '2026-07-21T10:00:00.000Z',
      updatedAt: '2026-07-21T10:00:00.000Z',
      roles: ['ADMIN'],
      effectivePermissions: ['users:view'],
      activeSessionCount: 0,
    };
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
      const url = input instanceof Request ? input.url : input.toString();

      if (url.endsWith('/health')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              status: 'ok',
              service: 'hire-me-api',
              timestamp: '2026-07-21T10:00:00.000Z',
              uptimeSeconds: 1,
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (url.endsWith('/auth/refresh')) {
        return Promise.resolve(new Response('{}', { status: 401 }));
      }

      if (url.endsWith('/auth/login')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              accessToken: 'synthetic-access-token',
              accessTokenExpiresAt: '2026-07-21T10:05:00.000Z',
              user: {
                id: userId,
                displayName: 'Admin User',
                email: 'admin@example.test',
                permissions: ['users:view', 'users:create', 'roles:view', 'permissions:view'],
              },
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (url.includes('/v1/admin/roles')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              roles: [
                {
                  id: roleId,
                  name: 'ADMIN',
                  description: 'Administrator',
                  status: 'ACTIVE',
                  permissions: [],
                },
              ],
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (url.includes('/v1/admin/permissions')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              permissions: [
                {
                  id: permissionId,
                  code: 'users:view',
                  description: 'View users',
                  scopeType: 'EXPLICIT',
                  status: 'ACTIVE',
                },
              ],
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (url.includes('/v1/admin/users?')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              users: [userSummary],
              pagination: { page: 1, pageSize: 20, total: 1 },
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (url.endsWith('/v1/admin/users') && init?.method === 'POST') {
        expect((init.headers as Headers).get('Authorization')).toBe(
          'Bearer synthetic-access-token',
        );
        return Promise.resolve(
          new Response(
            JSON.stringify({
              user: {
                ...userSummary,
                id: createdUserId,
                displayName: 'Created User',
                email: 'created@example.test',
                normalizedEmail: 'created@example.test',
                roles: [],
                effectivePermissions: [],
                sessions: [],
              },
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      return Promise.reject(new Error(`Unexpected request ${url}`));
    });

    render(<App />);

    fireEvent.change(await screen.findByLabelText(/email/i), {
      target: { value: 'admin@example.test' },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: 'Synthetic-password-123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));
    // Administration is a permission-filtered destination in the overflow menu.
    await openMoreMenu();
    fireEvent.click(await primaryLink('Administration'));
    fireEvent.click(screen.getByRole('button', { name: /^More workspaces$/ }));
    expect(
      within(screen.getByRole('navigation', { name: 'Primary navigation' })).getByRole('link', {
        name: 'Administration',
      }),
    ).toHaveAttribute('aria-current', 'page');

    expect(await screen.findByRole('heading', { name: /administration/i })).toBeVisible();
    expect(await screen.findByRole('link', { name: 'Users' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    fireEvent.click(screen.getByRole('link', { name: 'Roles and permissions' }));
    const permission = await screen.findByText('users:view');
    expect(permission).not.toBeVisible();
    const disclosure = permission.closest('details')?.querySelector('summary');
    if (!disclosure) throw new Error('Expected a permission disclosure');
    fireEvent.click(disclosure);
    expect(permission).toBeVisible();
    fireEvent.click(screen.getByRole('link', { name: 'Users' }));
    expect(await screen.findByRole('heading', { name: 'Users' })).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: 'New user' }));
    const createDialog = await screen.findByRole('dialog', { name: 'Create internal user' });
    const fields = within(createDialog);
    fireEvent.change(fields.getByLabelText(/display name/i), {
      target: { value: 'Created User' },
    });
    fireEvent.change(fields.getByRole('textbox', { name: 'Email' }), {
      target: { value: 'created@example.test' },
    });
    fireEvent.change(
      fields.getByLabelText(/initial password/i, { selector: 'input[type="password"]' }),
      {
        target: { value: 'Synthetic-password-123!' },
      },
    );
    fireEvent.click(fields.getByRole('button', { name: /create user/i }));

    expect(await screen.findByText('User created.')).toBeVisible();
    expect(screen.queryByRole('dialog', { name: 'Create internal user' })).not.toBeInTheDocument();
    expect(
      screen.queryByLabelText(/initial password/i, { selector: 'input[type="password"]' }),
    ).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      'http://127.0.0.1:3000/v1/admin/users',
      expect.objectContaining({ method: 'POST', credentials: 'include' }),
    );
  });

  it('loads client CRM data and creates a client through shared contracts', async () => {
    const userId = '57baf24e-8837-4378-aa0d-e98f0473f666';
    const clientId = '10c9d5d1-2f74-465f-a9bb-12f3a3bfc4c1';
    const clientSummary = {
      id: clientId,
      name: 'Synthetic Client',
      normalizedName: 'synthetic client',
      status: 'PROSPECT',
      industry: 'Services',
      website: null,
      mainPhone: null,
      country: 'France',
      city: 'Paris',
      commercial: null,
      archivedAt: null,
      createdAt: '2026-07-21T10:00:00.000Z',
      updatedAt: '2026-07-21T10:00:00.000Z',
    };
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
      const url = input instanceof Request ? input.url : input.toString();

      if (url.endsWith('/health')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              status: 'ok',
              service: 'hire-me-api',
              timestamp: '2026-07-21T10:00:00.000Z',
              uptimeSeconds: 1,
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (url.endsWith('/auth/refresh')) {
        return Promise.resolve(new Response('{}', { status: 401 }));
      }

      if (url.endsWith('/auth/login')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              accessToken: 'synthetic-access-token',
              accessTokenExpiresAt: '2026-07-21T10:05:00.000Z',
              user: {
                id: userId,
                displayName: 'Client Operator',
                email: 'client-operator@example.test',
                permissions: ['clients:view', 'clients:create'],
              },
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (url.includes('/v1/clients?')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              clients: [clientSummary],
              pagination: { page: 1, pageSize: 20, total: 1 },
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (url.endsWith('/v1/clients') && init?.method === 'POST') {
        expect((init.headers as Headers).get('Authorization')).toBe(
          'Bearer synthetic-access-token',
        );
        return Promise.resolve(
          new Response(
            JSON.stringify({
              client: {
                ...clientSummary,
                id: 'dcbecbd1-86fa-464b-8c24-a7d9c6d84b8d',
                name: 'Created Client',
                normalizedName: 'created client',
              },
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (url.includes('/v1/clients/') && url.includes('/contacts?')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              contacts: [],
              pagination: { page: 1, pageSize: 20, total: 0 },
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (/\/v1\/clients\/[0-9a-f-]+$/.test(url)) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              client: {
                ...clientSummary,
                id: url.split('/').pop(),
                name: url.includes('dcbecbd1') ? 'Created Client' : clientSummary.name,
              },
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      return Promise.reject(new Error(`Unexpected request ${url}`));
    });

    render(<App />);

    fireEvent.change(await screen.findByLabelText(/email/i), {
      target: { value: 'client-operator@example.test' },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: 'Synthetic-password-123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));
    fireEvent.click(await primaryLink(/clients/i));

    expect(await screen.findByRole('heading', { name: /clients/i })).toBeVisible();
    expect(await screen.findByText('Synthetic Client')).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: 'New client' }));
    const drawer = await screen.findByRole('dialog', { name: 'New client' });
    fireEvent.change(within(drawer).getByRole('textbox', { name: 'Client name' }), {
      target: { value: 'Created Client' },
    });
    fireEvent.click(within(drawer).getByRole('button', { name: 'Create client' }));

    expect(await screen.findByRole('heading', { name: 'Created Client', level: 2 })).toBeVisible();
    expect(fetchMock).toHaveBeenCalledWith(
      'http://127.0.0.1:3000/v1/clients',
      expect.objectContaining({ method: 'POST', credentials: 'include' }),
    );
  });

  it('loads candidate profile data and creates a candidate through shared contracts', async () => {
    const userId = '57baf24e-8837-4378-aa0d-e98f0473f667';
    const candidateId = '8a68ec11-453b-4f33-b65e-c09642ebc69b';
    const candidateSummary = {
      id: candidateId,
      displayName: 'Synthetic Candidate',
      firstName: null,
      lastName: null,
      email: 'candidate@example.test',
      normalizedEmail: 'candidate@example.test',
      phone: null,
      city: 'Paris',
      country: 'France',
      currentJobTitle: 'Recruiter',
      professionalSummary: null,
      linkedinUrl: null,
      status: 'ACTIVE',
      source: 'Synthetic',
      sourceDetail: null,
      availabilityNotice: null,
      compensation: null,
      consent: null,
      archivedAt: null,
      createdAt: '2026-07-21T10:00:00.000Z',
      updatedAt: '2026-07-21T10:00:00.000Z',
    };
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
      const url = input instanceof Request ? input.url : input.toString();

      if (url.endsWith('/health')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              status: 'ok',
              service: 'hire-me-api',
              timestamp: '2026-07-21T10:00:00.000Z',
              uptimeSeconds: 1,
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (url.endsWith('/auth/refresh')) {
        return Promise.resolve(new Response('{}', { status: 401 }));
      }

      if (url.endsWith('/auth/login')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              accessToken: 'synthetic-access-token',
              accessTokenExpiresAt: '2026-07-21T10:05:00.000Z',
              user: {
                id: userId,
                displayName: 'Candidate Operator',
                email: 'candidate-operator@example.test',
                permissions: ['candidates:view', 'candidates:create'],
              },
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (url.includes('/v1/candidates?')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              candidates: [candidateSummary],
              pagination: { page: 1, pageSize: 20, total: 1 },
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      if (url.endsWith('/v1/candidates') && init?.method === 'POST') {
        expect((init.headers as Headers).get('Authorization')).toBe(
          'Bearer synthetic-access-token',
        );
        return Promise.resolve(
          new Response(
            JSON.stringify({
              candidate: {
                ...candidateSummary,
                id: 'a22c0929-9ac3-4d0e-ad26-760814c6465d',
                displayName: 'Created Candidate',
                email: 'created.candidate@example.test',
                normalizedEmail: 'created.candidate@example.test',
                skills: [],
                languages: [],
                workExperiences: [],
                education: [],
              },
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }

      return Promise.reject(new Error(`Unexpected request ${url}`));
    });

    render(<App />);

    fireEvent.change(await screen.findByLabelText(/email/i), {
      target: { value: 'candidate-operator@example.test' },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: 'Synthetic-password-123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));
    fireEvent.click(await primaryLink(/candidates/i));

    // Route-level chunks can compile cold in the browser test environment; keep
    // the assertion but allow the candidate module's measured lazy-load window.
    expect(
      await screen.findByRole('heading', { level: 1, name: /candidates/i }, { timeout: 5000 }),
    ).toBeVisible();
    expect(screen.queryByRole('heading', { level: 1, name: 'Dashboard' })).toBeNull();
    expect(await screen.findByText('Synthetic Candidate')).toBeVisible();

    // The redesigned workspace opens creation from the page action, and its
    // fields carry real labels instead of placeholders.
    fireEvent.click(screen.getByRole('button', { name: /new candidate/i }));
    const createForm = screen.getByRole('form', { name: /new candidate/i });
    fireEvent.change(within(createForm).getByLabelText(/full name/i), {
      target: { value: 'Created Candidate' },
    });
    fireEvent.change(within(createForm).getByLabelText(/email/i), {
      target: { value: 'created.candidate@example.test' },
    });
    // The submit action sits in the creation drawer's footer (#201 pattern).
    fireEvent.click(screen.getByRole('button', { name: /create candidate/i }));

    expect(await screen.findByText('Candidate created.')).toBeVisible();
    expect(fetchMock).toHaveBeenCalledWith(
      'http://127.0.0.1:3000/v1/candidates',
      expect.objectContaining({ method: 'POST', credentials: 'include' }),
    );
  });

  it('hides public opportunity controls from mission users without public permissions', async () => {
    const fetchMock = mockMissionWorkspace(['missions:view']);

    await openMissionWorkspace('Mission Operator');

    expect(await screen.findByText('Synthetic Mission')).toBeVisible();
    expect(screen.queryByRole('region', { name: /public opportunity controls/i })).toBeNull();
    expect(screen.queryByRole('region', { name: /public applications/i })).toBeNull();
    expect(fetchMock).not.toHaveBeenCalledWith(
      expect.stringContaining('/public-opportunity'),
      expect.anything(),
    );
  });

  it('shows read-only public opportunity configuration without edit or publish authority', async () => {
    mockMissionWorkspace(['missions:view', 'public_opportunities:view']);

    await openMissionWorkspace('Mission Operator');
    await openMissionPublicTab();

    const region = await screen.findByRole('region', { name: 'Public opportunity' });
    expect(region).toBeVisible();
    expect(within(region).getByText('Closed')).toBeVisible();
    expect(within(region).getByRole('button', { name: 'Copy public link' })).toBeDisabled();
    expect(within(region).queryByRole('link', { name: 'Preview as candidate' })).toBeNull();
    expect(within(region).getByRole('combobox', { name: 'Job content language' })).toBeDisabled();
    expect(within(region).queryByRole('button', { name: /save public opportunity/i })).toBeNull();
    expect(within(region).queryByRole('button', { name: 'Anyone with the link' })).toBeNull();
  });

  it.each(['manage', 'publish'])(
    'withholds publication actions with only %s authority',
    async (permission) => {
      const fetchMock = mockMissionWorkspace([
        'missions:view',
        'public_opportunities:view',
        'public_opportunities:' + permission,
      ]);
      await openMissionWorkspace('Mission Operator');
      await openMissionPublicTab();
      const region = await screen.findByRole('region', { name: 'Public opportunity' });
      expect(within(region).getByText('Closed')).toBeVisible();
      for (const name of ['Closed', 'Anyone with the link', 'Listed on the website']) {
        expect(within(region).queryByRole('button', { name })).toBeNull();
      }
      expect(
        Boolean(within(region).queryByRole('button', { name: /save public opportunity/i })),
      ).toBe(permission === 'manage');
      expect(fetchMock.mock.calls.some(([, init]) => init?.method === 'PATCH')).toBe(false);
    },
  );

  it('opens a link-only offer with both manage and publish authority', async () => {
    const fetchMock = mockMissionWorkspace([
      'missions:view',
      'public_opportunities:view',
      'public_opportunities:manage',
      'public_opportunities:publish',
    ]);
    await openMissionWorkspace('Mission Operator');
    await openMissionPublicTab();
    fireEvent.click(await screen.findByRole('button', { name: 'Anyone with the link' }));
    expect(await screen.findByText('Offer visibility updated.')).toBeVisible();
    const patch = fetchMock.mock.calls.find(
      ([url, init]) => requestUrl(url).endsWith('/public-opportunity') && init?.method === 'PATCH',
    );
    expect(requestJsonBody(patch?.[1])).toEqual({
      status: 'OPEN',
      applicationLinkEnabled: true,
      listedOnWebsite: false,
    });
  });

  it('requires application-view permission to inspect public submissions', async () => {
    mockMissionWorkspace([
      'missions:view',
      'public_opportunities:view',
      'public_applications:view',
    ]);

    await openMissionWorkspace('Mission Operator');
    await openMissionPublicTab();

    const region = await screen.findByRole('region', { name: 'Public applications' });
    const row = within(region).getByRole('row', { name: /Public Applicant/ });
    expect(row).toHaveTextContent('applicant@example.test');
    expect(row).toHaveTextContent('2 files');
  });

  it('allows authorized mission users to save public opportunity configuration safely', async () => {
    const fetchMock = mockMissionWorkspace(
      [
        'missions:view',
        'public_opportunities:view',
        'public_opportunities:manage',
        'public_opportunities:publish',
        'public_applications:view',
      ],
      { linkOpen: true },
    );
    const missionId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

    await openMissionWorkspace('Mission Operator');
    await openMissionPublicTab();

    const link = await screen.findByRole('link', { name: 'Preview as candidate' });
    expect(link).toHaveAttribute('href', '/opportunities/synthetic-public-role');

    fireEvent.change(screen.getByDisplayValue('Synthetic public role'), {
      target: { value: 'Updated public role' },
    });
    fireEvent.click(screen.getByRole('button', { name: /save public opportunity/i }));

    expect(await screen.findByText('Public opportunity configuration saved.')).toBeVisible();
    const patchBody = fetchMock.mock.calls
      .filter(
        ([url, init]) =>
          requestUrl(url) === `http://127.0.0.1:3000/v1/missions/${missionId}/public-opportunity` &&
          init?.method === 'PATCH',
      )
      .map(([, init]) => requestJsonBody(init))
      .at(-1);
    expect(patchBody?.publicTitle).toBe('Updated public role');
    expect(patchBody).not.toHaveProperty('missionId');
  });

  it('copies the slug-based public opportunity link without exposing mission identifiers', async () => {
    mockMissionWorkspace(['missions:view', 'public_opportunities:view'], { linkOpen: true });
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    const missionId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

    await openMissionWorkspace('Mission Operator');
    await openMissionPublicTab();
    fireEvent.click(await screen.findByRole('button', { name: /copy public link/i }));

    expect(writeText).toHaveBeenCalledWith(
      `${window.location.origin}/opportunities/synthetic-public-role`,
    );
    expect(writeText.mock.calls[0]?.[0]).not.toContain(missionId);
    expect(await screen.findByText('Public link copied.')).toBeVisible();
  });

  it('handles clipboard copy failures without crashing', async () => {
    mockMissionWorkspace(['missions:view', 'public_opportunities:view'], { linkOpen: true });
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error('Clipboard unavailable')) },
    });

    await openMissionWorkspace('Mission Operator');
    await openMissionPublicTab();
    fireEvent.click(await screen.findByRole('button', { name: /copy public link/i }));

    expect(await screen.findByText('Public link could not be copied.')).toBeVisible();
  });

  it('hides offer and placement controls from mission users without offer permissions', async () => {
    mockMissionWorkspace(['missions:view', 'mission_candidates:view']);

    await openMissionWorkspace('Mission Operator');
    await openMissionProcess();

    expect(screen.getByRole('region', { name: 'Synthetic Candidate' })).toBeVisible();
    expect(screen.queryByRole('region', { name: 'Offer' })).toBeNull();
    expect(screen.queryByRole('region', { name: 'Placement' })).toBeNull();
  });

  it('shows read-only offer controls without mutation authority', async () => {
    mockMissionWorkspace([
      'missions:view',
      'mission_candidates:view',
      'offers:view',
      'placements:view',
    ]);

    await openMissionWorkspace('Mission Operator');
    await openMissionProcess();

    const offer = await screen.findByRole('region', { name: 'Offer' });
    expect(within(offer).getByText('Sent')).toBeVisible();
    expect(within(offer).getByText('Version 1 of 1')).toBeVisible();
    expect(within(offer).queryByRole('button')).toBeNull();
    const placement = await screen.findByRole('region', { name: 'Placement' });
    expect(within(placement).queryByRole('button')).toBeNull();
  });

  it('allows authorized mission users to create and progress offers', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    const fetchMock = mockMissionWorkspace(
      [
        'missions:view',
        'mission_candidates:view',
        'offers:view',
        'offers:create',
        'offers:send_or_mark_sent',
        'offers:record_response',
        'placements:view',
      ],
      { offerStatus: 'DRAFT' },
    );

    await openMissionWorkspace('Mission Operator');
    await openMissionProcess();
    const offer = await screen.findByRole('region', { name: 'Offer' });
    fireEvent.click(within(offer).getByRole('button', { name: 'Mark sent' }));
    fireEvent.click(
      await within(offer).findByRole('button', { name: 'Record response: Accepted' }),
    );

    expect(fetchMock.mock.calls.some((call) => requestUrl(call[0]).endsWith('/mark-sent'))).toBe(
      true,
    );
    expect(await screen.findByText('Offer response recorded: Accepted.')).toBeVisible();
    const responseBody = fetchMock.mock.calls
      .filter(([url]) => requestUrl(url).endsWith('/response'))
      .map(([, init]) => requestJsonBody(init))
      .at(-1);
    expect(responseBody).toEqual(expect.objectContaining({ status: 'ACCEPTED' }));
    expect(confirm).toHaveBeenCalledTimes(2);
  });

  it('requires placement permissions for confirmation and correction controls', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const fetchMock = mockMissionWorkspace(
      [
        'missions:view',
        'mission_candidates:view',
        'offers:view',
        'placements:view',
        'placements:confirm',
        'placements:correct',
        'placement_commercial_eligibility:view',
      ],
      { offerStatus: 'ACCEPTED', placement: null },
    );

    await openMissionWorkspace('Mission Operator');
    await openMissionProcess();
    fireEvent.click(await screen.findByRole('button', { name: 'Confirm placement' }));
    const placementForm = await screen.findByRole('form', { name: 'Confirm placement' });
    fireEvent.change(within(placementForm).getByLabelText(/Integration start date/i), {
      target: { value: '2026-09-15' },
    });
    fireEvent.click(within(placementForm).getByRole('button', { name: 'Confirm placement' }));
    expect(await screen.findByText('Placement confirmed from the accepted offer.')).toBeVisible();
    fireEvent.click(await screen.findByRole('button', { name: 'Correct placement' }));

    expect(
      fetchMock.mock.calls.some((call) => requestUrl(call[0]).endsWith('/confirm-placement')),
    ).toBe(true);
    expect(
      fetchMock.mock.calls.some((call) => requestUrl(call[0]).endsWith('/placement/correct')),
    ).toBe(true);
    expect(await screen.findByText('Placement correction recorded.')).toBeVisible();
  });

  it('loads document management and gates write controls by document permissions', async () => {
    const document = syntheticDocument();
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = input instanceof Request ? input.url : input.toString();

      if (url.endsWith('/health')) {
        return Promise.resolve(
          jsonResponse({
            status: 'ok',
            service: 'hire-me-api',
            timestamp: '2026-07-21T10:00:00.000Z',
            uptimeSeconds: 1,
          }),
        );
      }

      if (url.endsWith('/auth/refresh')) {
        return Promise.resolve(new Response('{}', { status: 401 }));
      }

      if (url.endsWith('/auth/login')) {
        return Promise.resolve(
          jsonResponse({
            accessToken: 'synthetic-access-token',
            accessTokenExpiresAt: '2026-07-21T10:05:00.000Z',
            user: {
              id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
              displayName: 'Document Operator',
              email: 'document-operator@example.test',
              permissions: ['documents:view'],
            },
          }),
        );
      }

      if (url.includes('/v1/documents?')) {
        return Promise.resolve(
          jsonResponse({
            documents: [document],
            pagination: { page: 1, pageSize: 20, total: 1 },
          }),
        );
      }

      if (url.endsWith(`/v1/documents/${document.id}`)) {
        return Promise.resolve(jsonResponse({ document: { ...document, versions: [] } }));
      }

      return Promise.reject(new Error(`Unexpected request ${url}`));
    });

    render(<App />);
    fireEvent.change(await screen.findByLabelText(/email/i), {
      target: { value: 'document-operator@example.test' },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: 'Synthetic-password-123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));
    await openMoreMenu();

    fireEvent.click(await primaryLink(/documents/i));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Documents' }, { timeout: 3000 }),
    ).toBeVisible();
    expect(await screen.findByRole('button', { name: 'Issue35 Contract' })).toBeVisible();
    expect(screen.queryByRole('form', { name: /register a document/i })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Issue35 Contract' }));
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Issue35 Contract' }),
    ).toBeVisible();
    expect(screen.getAllByText('Recruitment contract').length).toBeGreaterThan(0);
    expect(screen.queryByText(/CONTRAT_RECRUTEMENT/)).toBeNull();
    expect(screen.queryByRole('button', { name: /archive document/i })).toBeNull();
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/v1/documents?'),
      expect.objectContaining({ credentials: 'include' }),
    );
  });

  it('does not expose commercial records to users without quotation visibility', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = requestUrl(input);

      if (url.endsWith('/health')) {
        return Promise.resolve(
          jsonResponse({
            status: 'ok',
            service: 'hire-me-api',
            timestamp: '2026-07-21T10:00:00.000Z',
            uptimeSeconds: 1,
          }),
        );
      }

      if (url.endsWith('/auth/refresh')) {
        return Promise.resolve(new Response('{}', { status: 401 }));
      }

      if (url.endsWith('/auth/login')) {
        return Promise.resolve(
          jsonResponse({
            accessToken: 'synthetic-access-token',
            accessTokenExpiresAt: '2026-07-21T10:05:00.000Z',
            user: {
              id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
              displayName: 'No Commercial User',
              email: 'no-commercial@example.test',
              permissions: ['records:view'],
            },
          }),
        );
      }

      return Promise.reject(new Error(`Unexpected request ${url}`));
    });

    render(<App />);
    fireEvent.change(await screen.findByLabelText(/email/i), {
      target: { value: 'no-commercial@example.test' },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: 'Synthetic-password-123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    expect(await screen.findByRole('link', { name: 'Home' })).toBeVisible();
    expect(screen.queryByRole('link', { name: /commercial/i })).toBeNull();
    expect(screen.queryByRole('form', { name: /create quotation/i })).toBeNull();
  });

  it('loads read-only commercial records without write controls or client-side totals', async () => {
    const fetchMock = mockCommercialWorkspace(['quotations:view']);

    await openCommercialWorkspace('Commercial Viewer');

    expect(
      await screen.findByRole('heading', { name: /commercial/i }, { timeout: 3000 }),
    ).toBeVisible();
    expect(await screen.findByText('Q38-WEB')).toBeVisible();
    expect(await screen.findByText('Hidden')).toBeVisible();
    expect(screen.queryByRole('form', { name: /create quotation/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /issue/i })).toBeNull();
    expect(
      fetchMock.mock.calls.some((call) => requestUrl(call[0]).includes('/v1/commercial')),
    ).toBe(true);
  });

  it('lets authorized commercial users create quotations through shared contracts', async () => {
    const fetchMock = mockCommercialWorkspace([
      'clients:view',
      'commercial_data:access',
      'quotations:view',
      'quotations:manage',
    ]);

    await openCommercialWorkspace('Commercial Operator');
    fireEvent.click(await screen.findByRole('button', { name: 'New quotation' }));
    const form = screen.getByRole('form', { name: 'New quotation' });
    fireEvent.change(within(form).getByLabelText(/^Reference/), {
      target: { value: 'Q38-WEB-CREATE' },
    });
    const client = within(form).getByRole<HTMLSelectElement>('combobox', { name: /^Client/ });
    await waitFor(() => expect(client.options.length).toBeGreaterThan(1));
    fireEvent.change(client, { target: { value: syntheticCommercialClient.id } });
    fireEvent.change(within(form).getByLabelText(/^Description/), {
      target: { value: 'Recruitment fee' },
    });
    fireEvent.change(within(form).getByLabelText(/^Unit price/), { target: { value: '500' } });
    fireEvent.click(within(form).getByRole('button', { name: 'Create quotation' }));

    expect(await screen.findByText('Quotation created.')).toBeVisible();
    const create = fetchMock.mock.calls.find(
      (call) =>
        requestUrl(call[0]).endsWith('/v1/commercial/quotations') && call[1]?.method === 'POST',
    );
    const rawBody = create?.[1]?.body;
    expect(JSON.parse(typeof rawBody === 'string' ? rawBody : '{}')).toMatchObject({
      clientId: syntheticCommercialClient.id,
      reference: 'Q38-WEB-CREATE',
      lines: [{ description: 'Recruitment fee', quantity: 1, unitPriceCents: 50000 }],
    });
  });

  it('hides generation controls without the generation capability', async () => {
    mockCommercialWorkspace(['commercial_data:access', 'quotations:view']);

    await openCommercialWorkspace('Commercial Viewer');

    expect(await screen.findByText('Q38-WEB')).toBeVisible();
    expect(screen.queryByRole('button', { name: /generate pdf/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /generate word/i })).toBeNull();
  });

  it('hides generation controls for a source the actor cannot read', async () => {
    // Generation capability without commercial data access: the API would refuse the
    // request, so the control must not be offered either.
    mockCommercialWorkspace(['documents:generate', 'quotations:view']);

    await openCommercialWorkspace('Commercial Viewer');

    expect(await screen.findByText('Q38-WEB')).toBeVisible();
    expect(screen.queryByRole('button', { name: /generate pdf/i })).toBeNull();
  });

  it('generates a quotation output and lists its authorized provenance', async () => {
    const fetchMock = mockCommercialWorkspace([
      'commercial_data:access',
      'quotations:view',
      'documents:generate',
      'documents:view',
      'documents:download',
    ]);

    await openCommercialQuotation('Commercial Operator');
    fireEvent.click(screen.getByRole('button', { name: 'Generate PDF' }));

    expect(await screen.findByText('PDF version 1 generated in French.')).toBeVisible();
    expect(
      await screen.findByText(/template version 1, generated by Commercial Operator/),
    ).toBeVisible();
    expect(
      fetchMock.mock.calls.some(
        (call) =>
          requestUrl(call[0]).endsWith(
            '/v1/commercial/quotations/' + syntheticQuotationId + '/generate',
          ) && call[1]?.method === 'POST',
      ),
    ).toBe(true);
    expect(screen.getByRole('button', { name: 'Download version 1' })).toBeVisible();
  });

  it('requests generation in the selected language', async () => {
    const fetchMock = mockCommercialWorkspace([
      'commercial_data:access',
      'quotations:view',
      'documents:generate',
      'documents:view',
      'documents:download',
    ]);

    await openCommercialQuotation('Commercial Operator');

    fireEvent.change(screen.getByRole('combobox', { name: 'Document language' }), {
      target: { value: 'fr' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Generate Word' }));

    await screen.findByText(/version 1 generated in/i);
    const request = fetchMock.mock.calls.find((call) => requestUrl(call[0]).endsWith('/generate'));
    const rawBody = request?.[1]?.body;
    const body = JSON.parse(typeof rawBody === 'string' ? rawBody : '{}') as {
      language: string;
      outputFamily: string;
    };
    expect(body.language).toBe('fr');
    expect(body.outputFamily).toBe('WORD');
  });

  it('hands the downloaded blob to the browser and cleans up the temporary anchor', async () => {
    mockCommercialWorkspace([
      'commercial_data:access',
      'quotations:view',
      'documents:generate',
      'documents:view',
      'documents:download',
    ]);
    const createObjectURL = vi.fn((blob: unknown) =>
      blob && typeof blob === 'object' && 'size' in (blob as Blob)
        ? 'blob:synthetic-generated-document'
        : 'blob:invalid',
    );
    const revokeObjectURL = vi.fn();
    Object.assign(URL, { createObjectURL, revokeObjectURL });
    const clicks: HTMLAnchorElement[] = [];
    const anchorClick = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function mockClick(this: HTMLAnchorElement) {
        clicks.push(this);
      });

    await openCommercialQuotation('Commercial Operator');
    fireEvent.click(screen.getByRole('button', { name: 'Generate PDF' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Download' }));

    expect(await screen.findByText('Download started.')).toBeVisible();

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(createObjectURL.mock.calls[0]?.[0]?.constructor.name).toBe('Blob');
    expect(clicks).toHaveLength(1);
    expect(clicks[0]?.download).toBe('quotation-q38-web-v1.pdf');
    expect(clicks[0]?.href).toBe('blob:synthetic-generated-document');
    // The temporary anchor is removed and the object URL released.
    expect(clicks[0]?.isConnected).toBe(false);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:synthetic-generated-document');

    anchorClick.mockRestore();
  });

  it('hides the training workspace from users without the training view permission', async () => {
    mockTrainingWorkspace(['records:view']);

    render(<App />);
    fireEvent.change(await screen.findByLabelText(/email/i), {
      target: { value: 'training-operator@example.test' },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: 'Synthetic-password-123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    expect(await screen.findByRole('link', { name: 'Home' })).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Training' })).toBeNull();
  });

  it('shows read-only training operations without permission-gated controls', async () => {
    mockTrainingWorkspace([
      'training_programs:view',
      'training_sessions:view',
      'training_enrollments:view',
    ]);

    render(<App />);
    fireEvent.change(await screen.findByLabelText(/email/i), {
      target: { value: 'training-operator@example.test' },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: 'Synthetic-password-123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));
    await openMoreMenu();

    fireEvent.click(await primaryLink('Training'));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Training' }, { timeout: 5000 }),
    ).toBeVisible();
    expect(screen.getByText('Read-only access')).toBeVisible();
    fireEvent.click(await screen.findByRole('button', { name: 'Internal Onboarding' }));
    expect(await screen.findByText('Synthetic Candidate')).toBeVisible();

    // Management, lifecycle, and archive controls stay hidden without the capability.
    expect(screen.queryByText('New training program')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Activate program' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Edit program' })).toBeNull();
    expect(screen.queryByText('Schedule a session')).toBeNull();
    expect(screen.queryByText('Enroll a participant')).toBeNull();
    expect(document.body.textContent).not.toMatch(SYNTHETIC_UUID);
  });

  it('exposes training lifecycle, enrollment, and attendance controls to an authorized operator', async () => {
    const fetchMock = mockTrainingWorkspace([
      'training_programs:view',
      'training_programs:manage',
      'training_programs:status:manage',
      'training_programs:archive',
      'training_sessions:view',
      'training_sessions:manage',
      'training_sessions:archive',
      'training_enrollments:view',
      'training_enrollments:manage',
      'training_participation:view',
      'training_participation:manage',
      'training_participation:correct',
      'training_participation:archive',
    ]);

    render(<App />);
    fireEvent.change(await screen.findByLabelText(/email/i), {
      target: { value: 'training-operator@example.test' },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: 'Synthetic-password-123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));
    await openMoreMenu();

    fireEvent.click(await primaryLink('Training'));

    expect(await screen.findByText('New training program')).toBeVisible();
    fireEvent.click(await screen.findByRole('button', { name: 'Internal Onboarding' }));

    expect(await screen.findByRole('button', { name: 'Activate program' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Edit program' })).toBeVisible();
    expect(await screen.findByText('Enroll a participant')).toBeVisible();

    fireEvent.click(await screen.findByRole('button', { name: 'Day one induction' }));
    expect(await screen.findByRole('button', { name: 'Reschedule' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Cancel session' })).toBeVisible();
    fireEvent.click(await screen.findByRole('button', { name: 'Record' }));
    expect(await screen.findByRole('button', { name: 'Save attendance' })).toBeVisible();
    expect(screen.getByText('Correct attendance')).toBeVisible();
    expect(document.body.textContent).not.toMatch(SYNTHETIC_UUID);

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/v1/training/programs?'),
      expect.objectContaining({ credentials: 'include' }),
    );
  }, 10_000);

  it('hides the reporting navigation from users without reporting permission', async () => {
    mockReportingSession(['records:view']);

    render(<App />);
    await loginAs('no-report@example.test');

    expect(await screen.findByRole('link', { name: 'Home' })).toBeVisible();
    expect(screen.queryByRole('link', { name: /^reporting$/i })).toBeNull();
  });

  it('renders reporting KPIs and filters and hides export without export permission', async () => {
    mockReportingSession(['reporting:recruitment:view']);

    render(<App />);
    await loginAs('viewonly-report@example.test');
    await openMoreMenu();

    fireEvent.click(await primaryLink(/^reporting$/i));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Recruitment reporting' }),
    ).toBeVisible();
    expect(await screen.findByText('Open missions')).toBeVisible();
    expect(screen.getByLabelText('Client')).toBeInTheDocument();
    expect(screen.getByLabelText('Mission')).toBeInTheDocument();
    expect(screen.getByLabelText('Recruiter')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Apply filters' })).toBeVisible();
    // The action does not exist without the export capability. It is not merely
    // rendered in a disabled state, which would still disclose it.
    expect(screen.queryByRole('button', { name: /export csv/i })).toBeNull();
  });

  it('leaves the bilingual reporting surface outside the deferred English boundary', async () => {
    mockReportingSession(['reporting:recruitment:view']);

    render(<App />);
    await loginAs('viewonly-report@example.test');
    await openMoreMenu();

    fireEvent.click(await primaryLink(/^reporting$/i));

    const heading = await screen.findByRole('heading', {
      level: 1,
      name: 'Recruitment reporting',
    });
    expect(heading.closest('.legacy-english-content')).toBeNull();
  });

  it('exposes the export action and triggers a CSV download when permitted', async () => {
    const fetchMock = mockReportingSession([
      'reporting:recruitment:view',
      'reporting:recruitment:export',
    ]);
    const createObjectURL = vi.fn(() => 'blob:reporting');
    const revokeObjectURL = vi.fn();
    Object.assign(URL, { createObjectURL, revokeObjectURL });

    render(<App />);
    await loginAs('full-report@example.test');
    await openMoreMenu();

    fireEvent.click(await primaryLink(/^reporting$/i));

    const exportButton = await screen.findByRole('button', { name: /export csv/i });
    fireEvent.click(exportButton);

    expect(await screen.findByRole('status')).toHaveTextContent(/Exported/i);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/v1/reporting/recruitment/export.csv'),
      expect.objectContaining({ credentials: 'include' }),
    );
  });

  it('pushes a reporting deep link and restores it through Back, Forward, and direct URL state', async () => {
    mockReportingSession(['reporting:recruitment:view', 'candidates:view', 'missions:view']);

    render(<App />);
    await loginAs('navigation-report@example.test');
    await openMoreMenu();

    fireEvent.click(await primaryLink(/^reporting$/i));
    fireEvent.click(
      await screen.findByRole('link', { name: 'Open candidate Deep Link Candidate' }),
    );

    expect(window.location.pathname).toBe('/candidates');
    expect(window.location.search).toBe('?candidate=55555555-5555-4555-8555-555555555555');
    expect(
      await screen.findByRole(
        'heading',
        { level: 2, name: 'Deep Link Candidate' },
        { timeout: 5000 },
      ),
    ).toBeVisible();

    act(() => window.history.back());
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Recruitment reporting' }),
    ).toBeVisible();
    expect(window.location.pathname).toBe('/reporting');

    act(() => window.history.forward());
    expect(
      await screen.findByRole(
        'heading',
        { level: 2, name: 'Deep Link Candidate' },
        { timeout: 5000 },
      ),
    ).toBeVisible();
    expect(window.location.search).toBe('?candidate=55555555-5555-4555-8555-555555555555');

    fireEvent.click(screen.getByRole('link', { name: 'Home' }));
    expect(window.location.pathname).toBe('/');
    expect(window.location.search).toBe('');
  });

  it('resolves a direct Candidate URL after authentication and ignores malformed intent', async () => {
    const fetchMock = mockReportingSession(['candidates:view']);
    window.history.pushState({}, '', '/candidates?candidate=55555555-5555-4555-8555-555555555555');

    const view = render(<App />);
    await loginAs('direct-candidate@example.test');
    expect(
      await screen.findByRole(
        'heading',
        { level: 2, name: 'Deep Link Candidate' },
        { timeout: 5000 },
      ),
    ).toBeVisible();
    expect(screen.getByRole('tab', { name: 'Candidates · Record' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    view.unmount();

    window.history.pushState({}, '', '/candidates?candidate=not-a-uuid&unknown=value');
    render(<App />);
    await loginAs('malformed-candidate@example.test');
    // A malformed intent opens nothing: the directory shows, with no record.
    expect(
      await screen.findByRole('heading', { level: 2, name: 'General candidate pool' }),
    ).toBeVisible();
    expect(screen.queryByRole('button', { name: /Back to candidates/ })).toBeNull();
    expect(screen.queryByRole('tab', { name: 'Candidates · Record' })).toBeNull();
    expect(
      fetchMock.mock.calls.filter(([input]) => requestUrl(input).includes('not-a-uuid')),
    ).toHaveLength(0);
  });

  it('moves between the candidate directory and a focused record with Back and Forward', async () => {
    mockReportingSession(['candidates:view']);
    const deepLink = '?candidate=55555555-5555-4555-8555-555555555555';
    window.history.pushState({}, '', `/candidates${deepLink}`);
    render(<App />);
    await loginAs('candidate-history@example.test');
    expect(
      await screen.findByRole(
        'heading',
        { level: 2, name: 'Deep Link Candidate' },
        { timeout: 5000 },
      ),
    ).toBeVisible();

    // The record's own Back action is a history entry to the directory.
    fireEvent.click(screen.getByRole('button', { name: /Back to candidates/ }));
    expect(window.location.pathname).toBe('/candidates');
    expect(window.location.search).toBe('');
    expect(
      await screen.findByRole('heading', { level: 2, name: 'General candidate pool' }),
    ).toBeVisible();

    act(() => window.history.back());
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Deep Link Candidate' }),
    ).toBeVisible();
    expect(window.location.search).toBe(deepLink);
    expect(screen.getByRole('tab', { name: 'Candidates · Record' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    act(() => window.history.forward());
    expect(
      await screen.findByRole('heading', { level: 2, name: 'General candidate pool' }),
    ).toBeVisible();
    expect(screen.queryByRole('heading', { level: 2, name: 'Deep Link Candidate' })).toBeNull();
  });

  it('resolves a direct Mission URL through the existing scoped mission read', async () => {
    const fetchMock = mockMissionWorkspace(['missions:view']);
    window.history.pushState({}, '', `/missions?mission=${syntheticMissionId}`);

    render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
    await loginAs('direct-mission@example.test');

    expect(
      await screen.findByRole(
        'heading',
        { level: 2, name: 'Synthetic Mission' },
        { timeout: 5000 },
      ),
    ).toBeVisible();
    expect(window.location.search).toBe(`?mission=${syntheticMissionId}`);
    expect(fetchMock).toHaveBeenCalledWith(
      `http://127.0.0.1:3000/v1/missions/${syntheticMissionId}`,
      expect.objectContaining({ credentials: 'include' }),
    );
    expect(screen.queryByText(syntheticMissionId)).toBeNull();
  });

  it('moves between the mission directory and a focused record with Back and Forward', async () => {
    mockMissionWorkspace(['missions:view']);
    const deepLink = `?mission=${syntheticMissionId}`;
    window.history.pushState({}, '', `/missions${deepLink}`);
    render(<App />);
    await loginAs('mission-history@example.test');
    expect(
      await screen.findByRole(
        'heading',
        { level: 2, name: 'Synthetic Mission' },
        { timeout: 5000 },
      ),
    ).toBeVisible();

    // The record's own Back action is a history entry to the directory.
    fireEvent.click(screen.getByRole('button', { name: /Back to missions/ }));
    expect(window.location.pathname).toBe('/missions');
    expect(window.location.search).toBe('');
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Mission directory' }),
    ).toBeVisible();

    act(() => window.history.back());
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Synthetic Mission' }),
    ).toBeVisible();
    expect(window.location.search).toBe(deepLink);

    act(() => window.history.forward());
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Mission directory' }),
    ).toBeVisible();
  });

  it('hides the accounting workspace without any accounting permission', async () => {
    mockAccountingWorkspace(['records:view']);

    render(<App />);
    await loginAs('no-accounting@example.test');

    expect(await screen.findByRole('link', { name: 'Home' })).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Accounting' })).toBeNull();
  });

  it('shows redacted accounting amounts without commercial data access', async () => {
    mockAccountingWorkspace(['clients:view', 'payments:view', 'expenses:view'], { redacted: true });

    render(<App />);
    await loginAs('accounting-reader@example.test');
    await openMoreMenu();

    fireEvent.click(await primaryLink('Accounting'));

    expect(
      await screen.findByRole('heading', { name: 'Accounting' }, { timeout: 3000 }),
    ).toBeVisible();
    expect(await screen.findByRole('button', { name: 'PAY39-1' })).toBeVisible();
    expect(screen.getAllByText('Hidden').length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: 'Expenses' }));
    expect(await screen.findByRole('button', { name: 'EXP39-1' })).toBeVisible();

    expect(screen.queryByRole('button', { name: 'Record payment' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Record expense' })).toBeNull();
    expect(screen.queryByText('33333333-3333-4333-8333-333333333333')).toBeNull();
  });

  it('exposes accounting amounts and controls to an authorized operator', async () => {
    const fetchMock = mockAccountingWorkspace([
      'clients:view',
      'commercial_data:access',
      'payments:view',
      'payments:manage',
      'payments:correct',
      'expenses:view',
      'expenses:manage',
      'client_balances:view',
      'profitability:view',
      'invoices:view',
    ]);

    render(<App />);
    await loginAs('accounting-operator@example.test');
    await openMoreMenu();

    fireEvent.click(await primaryLink('Accounting'));

    expect(await screen.findByRole('button', { name: 'Record payment' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Client balances' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Profitability' })).toBeVisible();
    expect(await screen.findByRole('button', { name: 'PAY39-1' })).toBeVisible();
    expect(screen.getByText(/100\.00/)).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: 'PAY39-1' }));
    expect(await screen.findByRole('button', { name: 'Allocate to invoice' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Reverse allocation' })).toBeVisible();

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/v1/accounting/payments'),
      expect.objectContaining({ credentials: 'include' }),
    );
  });
});

function syntheticPayment(redacted: boolean) {
  return {
    id: '33333333-3333-4333-8333-333333333333',
    reference: 'PAY39-1',
    clientId: '44444444-4444-4444-8444-444444444444',
    display: { clientName: 'Issue39 Client' },
    receivedDate: '2026-09-01T09:00:00.000Z',
    method: 'BANK_TRANSFER',
    externalReference: null,
    note: null,
    status: 'RECORDED',
    amounts: redacted
      ? null
      : { currency: 'MAD', amountCents: 10000, allocatedCents: 4000, unallocatedCents: 6000 },
    correctedAt: null,
    correctionReason: null,
    recordedByUserId: null,
    archivedAt: null,
    createdAt: '2026-09-01T09:00:00.000Z',
    updatedAt: '2026-09-01T09:00:00.000Z',
  };
}

function syntheticAllocation(redacted: boolean) {
  return {
    id: '55555555-5555-4555-8555-555555555555',
    paymentId: '33333333-3333-4333-8333-333333333333',
    invoiceId: '66666666-6666-4666-8666-666666666666',
    display: { invoiceReference: 'INV39-1', paymentReference: 'PAY39-1' },
    status: 'ACTIVE',
    amountCents: redacted ? null : 4000,
    allocatedByUserId: null,
    reversedAt: null,
    reversalReason: null,
    createdAt: '2026-09-01T09:00:00.000Z',
    updatedAt: '2026-09-01T09:00:00.000Z',
  };
}

function syntheticExpense(redacted: boolean) {
  return {
    id: '77777777-7777-4777-8777-777777777777',
    reference: 'EXP39-1',
    expenseDate: '2026-09-01T09:00:00.000Z',
    category: 'TRAVEL',
    context: {
      clientId: null,
      recruitmentMissionId: null,
      missionPlacementId: null,
      trainingProgramId: null,
    },
    display: { clientName: null, missionTitle: null, placement: null, trainingProgramName: null },
    vendorLabel: redacted ? null : 'Issue39 vendor',
    description: null,
    status: 'RECORDED',
    amounts: redacted ? null : { currency: 'MAD', amountCents: 2500 },
    correctedAt: null,
    correctionReason: null,
    createdByUserId: null,
    archivedAt: null,
    createdAt: '2026-09-01T09:00:00.000Z',
    updatedAt: '2026-09-01T09:00:00.000Z',
  };
}

function mockAccountingWorkspace(permissions: string[], options: { redacted?: boolean } = {}) {
  const redacted = options.redacted ?? false;
  const payment = syntheticPayment(redacted);
  const allocation = syntheticAllocation(redacted);
  const expense = syntheticExpense(redacted);

  return vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
    const url = requestUrl(input);

    if (url.endsWith('/health')) {
      return Promise.resolve(
        jsonResponse({
          status: 'ok',
          service: 'hire-me-api',
          timestamp: '2026-09-01T09:00:00.000Z',
          uptimeSeconds: 1,
        }),
      );
    }

    if (url.endsWith('/auth/refresh')) {
      return Promise.resolve(new Response('{}', { status: 401 }));
    }

    if (url.endsWith('/auth/login')) {
      return Promise.resolve(
        jsonResponse({
          accessToken: 'synthetic-access-token',
          accessTokenExpiresAt: '2026-09-01T09:05:00.000Z',
          user: {
            id: '88888888-8888-4888-8888-888888888888',
            displayName: 'Accounting Operator',
            email: 'accounting-operator@example.test',
            permissions,
          },
        }),
      );
    }

    if (url.includes(`/v1/accounting/payments/${payment.id}`)) {
      return Promise.resolve(
        jsonResponse({ payment: { ...payment, allocations: [allocation], history: [] } }),
      );
    }

    if (url.includes('/v1/accounting/payments')) {
      return Promise.resolve(
        jsonResponse({
          payments: [payment],
          pagination: { page: 1, pageSize: 20, total: 1 },
        }),
      );
    }

    if (url.includes(`/v1/accounting/expenses/${expense.id}`)) {
      return Promise.resolve(jsonResponse({ expense: { ...expense, history: [] } }));
    }

    if (url.includes('/v1/accounting/expenses')) {
      return Promise.resolve(
        jsonResponse({
          expenses: [expense],
          pagination: { page: 1, pageSize: 20, total: 1 },
        }),
      );
    }

    if (url.includes('/v1/accounting/receivables/overdue')) {
      return Promise.resolve(
        jsonResponse({
          asOf: '2026-09-01T09:00:00.000Z',
          rows: [],
          pagination: { page: 1, pageSize: 20, total: 0 },
        }),
      );
    }

    if (url.includes('/v1/clients')) {
      return Promise.resolve(
        jsonResponse({
          clients: [
            {
              id: payment.clientId,
              name: payment.display.clientName,
              normalizedName: 'issue39 client',
              status: 'ACTIVE',
              industry: null,
              website: null,
              mainPhone: null,
              country: null,
              city: null,
              commercial: null,
              archivedAt: null,
              createdAt: payment.createdAt,
              updatedAt: payment.updatedAt,
            },
          ],
          pagination: { page: 1, pageSize: 20, total: 1 },
        }),
      );
    }

    return Promise.reject(new Error(`Unexpected request ${url}`));
  });
}

/** Any canonical UUID; Training screens must never show one. */
const SYNTHETIC_UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

function syntheticTrainingProgram() {
  return {
    id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
    reference: 'Issue37-001',
    name: 'Internal Onboarding',
    description: 'Internal onboarding training program.',
    targetAudience: 'New internal staff',
    status: 'PROGRAM_DRAFT',
    ownerUserId: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
    ownerDisplayName: 'Training Operator',
    clientId: null,
    clientDisplayName: null,
    plannedStartDate: null,
    plannedEndDate: null,
    archivedAt: null,
    createdAt: '2026-09-01T09:00:00.000Z',
    updatedAt: '2026-09-01T09:00:00.000Z',
  };
}

function syntheticTrainingSession(trainingProgramId: string) {
  return {
    id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
    trainingProgramId,
    title: 'Day one induction',
    sequence: 1,
    scheduledAt: '2026-09-10T09:00:00.000Z',
    scheduledEndAt: '2026-09-10T12:00:00.000Z',
    deliveryMode: 'ONSITE',
    trainerUserId: null,
    trainerDisplayName: null,
    location: 'Casablanca office',
    meetingUrl: null,
    status: 'SESSION_SCHEDULED',
    outcome: null,
    rescheduleCount: 0,
    previousScheduledAt: null,
    lastRescheduledAt: null,
    lastRescheduleReason: null,
    canceledAt: null,
    cancellationReason: null,
    archivedAt: null,
    createdAt: '2026-09-01T09:00:00.000Z',
    updatedAt: '2026-09-01T09:00:00.000Z',
  };
}

function syntheticTrainingEnrollment(trainingProgramId: string) {
  return {
    id: 'ffffffff-ffff-4fff-8fff-ffffffffffff',
    trainingProgramId,
    participantType: 'CANDIDATE',
    participant: {
      candidateId: '11111111-1111-4111-8111-111111111111',
      userId: null,
      clientContactId: null,
      externalTrainingParticipantId: null,
    },
    participantDisplay: {
      displayName: 'Synthetic Candidate',
      email: 'candidate@example.test',
    },
    status: 'REGISTERED',
    enrolledAt: null,
    withdrawnAt: null,
    withdrawalReason: null,
    completedAt: null,
    certificateStatus: 'NOT_APPLICABLE',
    certificateReady: false,
    createdByUserId: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
    archivedAt: null,
    createdAt: '2026-09-01T09:00:00.000Z',
    updatedAt: '2026-09-01T09:00:00.000Z',
  };
}

function syntheticTrainingParticipation(trainingSessionId: string, trainingEnrollmentId: string) {
  return {
    id: '22222222-2222-4222-8222-222222222222',
    trainingSessionId,
    trainingEnrollmentId,
    enrollment: {
      id: trainingEnrollmentId,
      participantType: 'CANDIDATE',
      participantDisplay: {
        displayName: 'Synthetic Candidate',
        email: 'candidate@example.test',
      },
    },
    status: 'EXPECTED',
    attendanceRecordedAt: null,
    recordedByUserId: null,
    sessionOutcome: null,
    completionStatus: null,
    trainerNotes: null,
    correctionCount: 0,
    lastCorrectedAt: null,
    lastCorrectionReason: null,
    archivedAt: null,
    createdAt: '2026-09-01T09:00:00.000Z',
    updatedAt: '2026-09-01T09:00:00.000Z',
  };
}

function mockTrainingWorkspace(permissions: string[]) {
  const program = syntheticTrainingProgram();
  const session = syntheticTrainingSession(program.id);
  const enrollment = syntheticTrainingEnrollment(program.id);
  const participation = syntheticTrainingParticipation(session.id, enrollment.id);

  return vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
    const url = input instanceof Request ? input.url : input.toString();

    if (url.endsWith('/health')) {
      return Promise.resolve(
        jsonResponse({
          status: 'ok',
          service: 'hire-me-api',
          timestamp: '2026-09-01T09:00:00.000Z',
          uptimeSeconds: 1,
        }),
      );
    }

    if (url.endsWith('/auth/refresh')) {
      return Promise.resolve(new Response('{}', { status: 401 }));
    }

    if (url.endsWith('/auth/login')) {
      return Promise.resolve(
        jsonResponse({
          accessToken: 'synthetic-access-token',
          accessTokenExpiresAt: '2026-09-01T09:05:00.000Z',
          user: {
            id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
            displayName: 'Training Operator',
            email: 'training-operator@example.test',
            permissions,
          },
        }),
      );
    }

    if (url.includes('-user-options') || url.includes('/enrollment-options')) {
      return Promise.resolve(
        jsonResponse(url.includes('/enrollment-options') ? { enrollments: [] } : { users: [] }),
      );
    }

    if (url.includes(`/v1/training/programs/${program.id}/sessions/${session.id}/participations`)) {
      return Promise.resolve(
        jsonResponse({
          participations: [participation],
          pagination: { page: 1, pageSize: 20, total: 1 },
        }),
      );
    }

    if (url.includes(`/v1/training/programs/${program.id}/sessions`)) {
      return Promise.resolve(
        jsonResponse({
          sessions: [session],
          pagination: { page: 1, pageSize: 20, total: 1 },
        }),
      );
    }

    if (url.includes(`/v1/training/programs/${program.id}/enrollments`)) {
      return Promise.resolve(
        jsonResponse({
          enrollments: [enrollment],
          pagination: { page: 1, pageSize: 20, total: 1 },
        }),
      );
    }

    if (url.includes('/v1/training/programs?')) {
      return Promise.resolve(
        jsonResponse({
          programs: [program],
          pagination: { page: 1, pageSize: 20, total: 1 },
        }),
      );
    }

    return Promise.reject(new Error(`Unexpected request ${url}`));
  });
}

function mockCommercialWorkspace(permissions: string[]) {
  const quotation = syntheticQuotation();
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
    const url = requestUrl(input);

    if (url.endsWith('/health')) {
      return Promise.resolve(
        jsonResponse({
          status: 'ok',
          service: 'hire-me-api',
          timestamp: '2026-07-21T10:00:00.000Z',
          uptimeSeconds: 1,
        }),
      );
    }

    if (url.endsWith('/auth/refresh')) {
      return Promise.resolve(new Response('{}', { status: 401 }));
    }

    if (url.endsWith('/auth/login')) {
      return Promise.resolve(
        jsonResponse({
          accessToken: 'synthetic-access-token',
          accessTokenExpiresAt: '2026-07-21T10:05:00.000Z',
          user: {
            id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
            displayName: 'Commercial Operator',
            email: 'commercial-operator@example.test',
            permissions,
          },
        }),
      );
    }

    if (url.includes('/generate') && init?.method === 'POST') {
      return Promise.resolve(
        new Response(
          JSON.stringify({
            generated: {
              documentId: syntheticGeneratedDocumentId,
              versionId: syntheticGeneratedVersionId,
              versionNumber: 1,
              sourceType: 'COMMERCIAL_QUOTATION',
              sourceId: syntheticQuotationId,
              documentType: 'QUOTATION',
              outputFamily: 'PDF',
              language: 'fr',
              templateId: 'commercial.quotation',
              templateVersion: 1,
              filename: 'quotation-q38-web-v1.pdf',
              mimeType: 'application/pdf',
              sizeBytes: 2048,
              checksumSha256: 'a'.repeat(64),
              generatedByUserId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
              generatedAt: '2026-09-09T10:00:00.000Z',
              replayed: false,
            },
          }),
          { status: 201, headers: { 'Content-Type': 'application/json' } },
        ),
      );
    }

    if (url.includes('/versions/') && url.endsWith('/download')) {
      return Promise.resolve(
        new Response(new Blob(['%PDF-1.7'], { type: 'application/pdf' }), { status: 200 }),
      );
    }

    if (url.includes('/v1/documents/') && url.endsWith('/versions')) {
      return Promise.resolve(
        jsonResponse({
          versions: [
            {
              id: syntheticGeneratedVersionId,
              documentId: syntheticGeneratedDocumentId,
              versionNumber: 1,
              filename: 'quotation-q38-web-v1.pdf',
              originalFilename: null,
              mimeType: 'application/pdf',
              sizeBytes: 2048,
              checksumSha256: 'a'.repeat(64),
              outputFamily: 'PDF',
              source: 'GENERATED',
              templateId: 'commercial.quotation',
              templateVersion: 1,
              generationLanguage: 'fr',
              status: 'ACTIVE',
              archivedAt: null,
              createdByUserId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
              createdByDisplayName: 'Commercial Operator',
              createdAt: '2026-09-09T10:00:00.000Z',
            },
          ],
        }),
      );
    }

    if (url.includes('/v1/clients?')) {
      return Promise.resolve(
        jsonResponse({
          clients: [syntheticCommercialClient],
          pagination: { page: 1, pageSize: 20, total: 1 },
        }),
      );
    }

    if (url.includes('/v1/commercial/quotations') && init?.method === 'POST') {
      return Promise.resolve(
        jsonResponse({
          quotation: {
            ...quotation,
            reference: 'Q38-WEB-CREATE',
            lines: [syntheticCommercialLine()],
            history: [],
          },
        }),
      );
    }

    if (url.includes(`/v1/commercial/quotations/${syntheticQuotationId}`)) {
      return Promise.resolve(
        jsonResponse({
          quotation: {
            ...(permissions.includes('commercial_data:access')
              ? quotation
              : { ...quotation, amounts: null }),
            lines: permissions.includes('commercial_data:access')
              ? [syntheticCommercialLine()]
              : null,
            history: [],
          },
        }),
      );
    }

    if (url.includes('/v1/commercial/quotations')) {
      return Promise.resolve(
        jsonResponse({
          quotations: [
            permissions.includes('commercial_data:access')
              ? quotation
              : { ...quotation, amounts: null },
          ],
          pagination: { page: 1, pageSize: 10, total: 1 },
        }),
      );
    }

    if (url.includes('/v1/commercial/contracts')) {
      return Promise.resolve(
        jsonResponse({ contracts: [], pagination: { page: 1, pageSize: 10, total: 0 } }),
      );
    }

    if (url.includes('/v1/commercial/purchase-orders')) {
      return Promise.resolve(
        jsonResponse({ purchaseOrders: [], pagination: { page: 1, pageSize: 10, total: 0 } }),
      );
    }

    if (url.includes('/v1/commercial/invoices')) {
      return Promise.resolve(
        jsonResponse({ invoices: [], pagination: { page: 1, pageSize: 10, total: 0 } }),
      );
    }

    return Promise.reject(new Error(`Unexpected request ${url}`));
  });

  return fetchMock;
}

/** Opens destinations that are outside the primary module navigation. */
async function openMoreMenu(): Promise<void> {
  fireEvent.click(await screen.findByRole('button', { name: /^More workspaces$/ }));
}

async function openCommercialQuotation(displayName: string): Promise<void> {
  await openCommercialWorkspace(displayName);
  fireEvent.click(await screen.findByRole('button', { name: 'Q38-WEB' }));
  await screen.findByRole('heading', { level: 2, name: 'Q38-WEB' });
}

async function openCommercialWorkspace(displayName: string): Promise<void> {
  render(<App />);
  fireEvent.change(await screen.findByLabelText(/email/i), {
    target: { value: `${displayName.toLowerCase().replaceAll(' ', '-')}@example.test` },
  });
  fireEvent.change(screen.getByLabelText(/^password$/i), {
    target: { value: 'Synthetic-password-123!' },
  });
  fireEvent.click(screen.getByRole('button', { name: /login/i }));
  fireEvent.click(
    within(await screen.findByRole('navigation', { name: 'Primary navigation' })).getByRole(
      'link',
      { name: /commercial/i },
    ),
  );
}

function mockMissionWorkspace(
  permissions: string[],
  options: { offerStatus?: string; placement?: null; linkOpen?: boolean } = {},
) {
  const mission = syntheticMission();
  const missionCandidate = syntheticMissionCandidate();
  const baseOffer = syntheticOffer();
  const offer = options.offerStatus
    ? {
        ...baseOffer,
        versions: baseOffer.versions.map((version) => ({
          ...version,
          status: options.offerStatus,
        })),
      }
    : baseOffer;
  const confirmedPlacement = syntheticPlacement();
  let placement: ReturnType<typeof syntheticPlacement> | null =
    options.placement === null ? null : confirmedPlacement;
  const publicOpportunity = {
    ...syntheticPublicOpportunity(),
    ...(options.linkOpen ? { status: 'OPEN', applicationLinkEnabled: true } : {}),
  };
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
    const url = input instanceof Request ? input.url : input.toString();

    if (url.endsWith('/health')) {
      return Promise.resolve(
        jsonResponse({
          status: 'ok',
          service: 'hire-me-api',
          timestamp: '2026-07-21T10:00:00.000Z',
          uptimeSeconds: 1,
        }),
      );
    }

    if (url.endsWith('/auth/refresh')) {
      return Promise.resolve(new Response('{}', { status: 401 }));
    }

    if (url.endsWith('/auth/login')) {
      return Promise.resolve(
        jsonResponse({
          accessToken: 'synthetic-access-token',
          accessTokenExpiresAt: '2026-07-21T10:05:00.000Z',
          user: {
            id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
            displayName: 'Mission Operator',
            email: 'mission-operator@example.test',
            permissions,
          },
        }),
      );
    }

    if (url.includes('/v1/missions?')) {
      return Promise.resolve(
        jsonResponse({
          missions: [mission],
          pagination: { page: 1, pageSize: 20, total: 1 },
        }),
      );
    }

    if (url.endsWith(`/v1/missions/${mission.id}`)) {
      return Promise.resolve(jsonResponse({ mission }));
    }

    if (isCandidateList(url, mission.id)) {
      return Promise.resolve(
        jsonResponse({
          candidates: [missionCandidate],
          pagination: { page: 1, pageSize: 20, total: 1 },
        }),
      );
    }

    if (
      url.endsWith(`/v1/missions/${mission.id}/candidates/${missionCandidate.id}/offers`) &&
      init?.method === 'POST'
    ) {
      return Promise.resolve(jsonResponse({ offer }));
    }

    if (url.endsWith(`/v1/missions/${mission.id}/candidates/${missionCandidate.id}/offers`)) {
      return Promise.resolve(jsonResponse({ offer }));
    }

    if (
      url.endsWith(
        `/v1/missions/${mission.id}/candidates/${missionCandidate.id}/offers/${offer.currentVersionId}/revise`,
      )
    ) {
      return Promise.resolve(
        jsonResponse({
          offer: {
            ...offer,
            versions: [
              {
                ...offer.versions[0],
                id: '44444444-4444-4444-8444-444444444444',
                versionNumber: 2,
                status: 'DRAFT',
                isCurrent: true,
              },
              { ...offer.versions[0], isCurrent: false },
            ],
            currentVersionId: '44444444-4444-4444-8444-444444444444',
          },
        }),
      );
    }

    if (
      url.endsWith(
        `/v1/missions/${mission.id}/candidates/${missionCandidate.id}/offers/${offer.currentVersionId}/mark-sent`,
      )
    ) {
      return Promise.resolve(
        jsonResponse({
          offer: { ...offer, versions: [{ ...offer.versions[0], status: 'SENT' }] },
        }),
      );
    }

    if (
      url.endsWith(
        `/v1/missions/${mission.id}/candidates/${missionCandidate.id}/offers/${offer.currentVersionId}/response`,
      )
    ) {
      const update = requestJsonBody(init);
      return Promise.resolve(
        jsonResponse({
          offer: {
            ...offer,
            versions: [{ ...offer.versions[0], status: update.status ?? 'ACCEPTED' }],
          },
        }),
      );
    }

    if (
      url.endsWith(
        `/v1/missions/${mission.id}/candidates/${missionCandidate.id}/offers/${offer.currentVersionId}/withdraw`,
      )
    ) {
      return Promise.resolve(
        jsonResponse({
          offer: { ...offer, versions: [{ ...offer.versions[0], status: 'WITHDRAWN' }] },
        }),
      );
    }

    if (url.endsWith(`/v1/missions/${mission.id}/candidates/${missionCandidate.id}/placement`)) {
      return Promise.resolve(jsonResponse({ placement }));
    }

    if (
      url.endsWith(
        `/v1/missions/${mission.id}/candidates/${missionCandidate.id}/offers/${offer.currentVersionId}/confirm-placement`,
      )
    ) {
      placement = confirmedPlacement;
      return Promise.resolve(jsonResponse({ placement }));
    }

    if (
      url.endsWith(`/v1/missions/${mission.id}/candidates/${missionCandidate.id}/placement/correct`)
    ) {
      return Promise.resolve(
        jsonResponse({
          placement: {
            ...placement,
            status: 'CORRECTED',
            correctionReason: 'ADMINISTRATIVE_ERROR',
          },
        }),
      );
    }

    if (url.endsWith(`/v1/missions/${mission.id}/public-opportunity`) && init?.method === 'PATCH') {
      const update = requestJsonBody(init);
      return Promise.resolve(
        jsonResponse({
          publicOpportunity: {
            ...publicOpportunity,
            ...update,
            updatedAt: '2026-07-21T10:10:00.000Z',
          },
        }),
      );
    }

    if (url.endsWith(`/v1/missions/${mission.id}/public-opportunity`)) {
      return Promise.resolve(jsonResponse({ publicOpportunity }));
    }

    if (url.endsWith(`/v1/missions/${mission.id}/public-opportunity/applications`)) {
      return Promise.resolve(
        jsonResponse({
          applications: [
            {
              id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
              publicOpportunityId: publicOpportunity.id,
              missionId: mission.id,
              candidateId: 'ffffffff-ffff-4fff-8fff-ffffffffffff',
              missionCandidateId: '99999999-9999-4999-8999-999999999999',
              submittedFullName: 'Public Applicant',
              submittedEmail: 'applicant@example.test',
              submittedCity: 'Paris',
              submittedCountry: 'France',
              submittedCurrentPosition: 'Consultant',
              fileCount: 2,
              submittedAt: '2026-07-21T10:00:00.000Z',
            },
          ],
        }),
      );
    }

    return Promise.reject(new Error(`Unexpected request ${url}`));
  });

  return fetchMock;
}

async function openMissionWorkspace(displayName: string): Promise<void> {
  render(<App />);
  fireEvent.change(await screen.findByLabelText(/email/i), {
    target: { value: `${displayName.toLowerCase().replaceAll(' ', '-')}@example.test` },
  });
  fireEvent.change(screen.getByLabelText(/^password$/i), {
    target: { value: 'Synthetic-password-123!' },
  });
  fireEvent.click(screen.getByRole('button', { name: /login/i }));
  fireEvent.click(
    within(await screen.findByRole('navigation', { name: 'Primary navigation' })).getByRole(
      'link',
      { name: /missions/i },
    ),
  );
  await openMissionRecord(/synthetic mission/i);
}

async function openMissionPipelineTab(): Promise<void> {
  fireEvent.click(await screen.findByRole('tab', { name: 'Mission candidates' }));
}

async function openMissionPublicTab(): Promise<void> {
  fireEvent.click(await screen.findByRole('tab', { name: 'Public' }));
}

async function openMissionProcess(): Promise<void> {
  await openMissionPipelineTab();
  fireEvent.click(
    await screen.findByRole('button', { name: 'Open the process for Synthetic Candidate' }),
  );
  await screen.findByRole('region', { name: 'Synthetic Candidate' });
}

function syntheticMission() {
  return {
    id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    clientId: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
    clientName: 'Synthetic Client',
    title: 'Synthetic Mission',
    description: 'Synthetic mission description',
    requirements: null,
    state: 'ACTIVE',
    priority: 'NORMAL',
    numberOfPositions: 1,
    filledPlacementCount: 0,
    location: 'Paris',
    workArrangement: 'Hybrid',
    engagementType: 'CDI',
    targetStartDate: null,
    applicationDeadline: null,
    commercial: null,
    closureReason: null,
    closedAt: null,
    archivedAt: null,
    createdAt: '2026-07-21T10:00:00.000Z',
    updatedAt: '2026-07-21T10:00:00.000Z',
  };
}

function syntheticMissionCandidate() {
  return {
    id: '99999999-9999-4999-8999-999999999999',
    missionId: syntheticMissionId,
    candidateId: '88888888-8888-4888-8888-888888888888',
    candidate: {
      id: '88888888-8888-4888-8888-888888888888',
      displayName: 'Synthetic Candidate',
      firstName: 'Synthetic',
      lastName: 'Candidate',
      email: 'candidate@example.test',
      normalizedEmail: 'candidate@example.test',
      phone: null,
      city: null,
      country: null,
      currentJobTitle: null,
      professionalSummary: null,
      linkedinUrl: null,
      status: 'ACTIVE',
      source: null,
      sourceDetail: null,
      availabilityNotice: null,
      compensation: null,
      consent: null,
      archivedAt: null,
      createdAt: '2026-07-21T10:00:00.000Z',
      updatedAt: '2026-07-21T10:00:00.000Z',
    },
    responsibleRecruiterUserId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    responsibleRecruiterDisplayName: 'Mission Operator',
    state: 'CLIENT_OFFER',
    rank: null,
    source: 'PUBLIC_APPLICATION',
    sourceContext: null,
    priority: 'NORMAL',
    internalNotes: null,
    outcomeReason: null,
    clientVisible: false,
    presentedAt: null,
    placementConfirmedAt: null,
    archivedAt: null,
    createdAt: '2026-07-21T10:00:00.000Z',
    updatedAt: '2026-07-21T10:00:00.000Z',
  };
}

function syntheticOffer() {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    missionId: syntheticMissionId,
    missionCandidateId: '99999999-9999-4999-8999-999999999999',
    currentVersionId: '22222222-2222-4222-8222-222222222222',
    versions: [
      {
        id: '22222222-2222-4222-8222-222222222222',
        offerId: '11111111-1111-4111-8111-111111111111',
        missionId: syntheticMissionId,
        missionCandidateId: '99999999-9999-4999-8999-999999999999',
        versionNumber: 1,
        status: 'SENT',
        isCurrent: true,
        offeredSalaryAmountCents: 900000,
        offeredSalaryCurrency: 'MAD',
        contractType: 'CDI',
        proposedStartDate: null,
        probationPeriod: null,
        bonuses: null,
        benefits: null,
        allowances: null,
        compensationNotes: null,
        clientFacingRemarks: null,
        internalRecruiterRemarks: null,
        sentAt: '2026-07-21T10:00:00.000Z',
        responseRecordedAt: null,
        responseReason: null,
        withdrawnAt: null,
        withdrawalReason: null,
        expiresAt: null,
        expiredAt: null,
        archivedAt: null,
        createdAt: '2026-07-21T10:00:00.000Z',
        updatedAt: '2026-07-21T10:00:00.000Z',
      },
    ],
    history: [],
    archivedAt: null,
    createdAt: '2026-07-21T10:00:00.000Z',
    updatedAt: '2026-07-21T10:00:00.000Z',
  };
}

function syntheticPlacement() {
  return {
    id: '33333333-3333-4333-8333-333333333333',
    missionId: syntheticMissionId,
    missionCandidateId: '99999999-9999-4999-8999-999999999999',
    offerVersionId: '22222222-2222-4222-8222-222222222222',
    status: 'CONFIRMED',
    integrationStartDate: '2026-07-21T10:00:00.000Z',
    confirmedAt: '2026-07-21T10:00:00.000Z',
    confirmedByUserId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    operationalNote: null,
    eligibleForInvoicing: true,
    invoicingEligibleAt: '2026-07-21T10:00:00.000Z',
    correctedAt: null,
    correctedByUserId: null,
    correctionReason: null,
    correctionComment: null,
    closureEligible: true,
    archivedAt: null,
    createdAt: '2026-07-21T10:00:00.000Z',
    updatedAt: '2026-07-21T10:00:00.000Z',
    history: [],
  };
}

function syntheticDocument() {
  return {
    id: '12121212-1212-4121-8121-121212121212',
    title: 'Issue35 Contract',
    documentType: 'CONTRAT_RECRUTEMENT',
    visibility: 'INTERNAL_ONLY',
    status: 'ACTIVE',
    outputFamily: 'PDF',
    ownerUserId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    createdByUserId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    context: {
      clientId: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
      recruitmentMissionId: syntheticMissionId,
    },
    ownerDisplayName: 'Document Operator',
    createdByDisplayName: 'Document Operator',
    contextDisplay: {
      client: { id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', label: 'Synthetic Client' },
      candidate: null,
      mission: { id: syntheticMissionId, label: 'Synthetic Mission' },
      missionCandidate: null,
      interview: null,
    },
    generatedSourceType: null,
    currentVersionId: null,
    currentVersion: null,
    archivedAt: null,
    createdAt: '2026-07-21T10:00:00.000Z',
    updatedAt: '2026-07-21T10:00:00.000Z',
  };
}

const syntheticQuotationId = '56565656-5656-4565-8565-565656565656';
const syntheticGeneratedDocumentId = '57575757-5757-4575-8575-575757575757';
const syntheticGeneratedVersionId = '58585858-5858-4585-8585-585858585858';

function syntheticQuotation() {
  return {
    id: syntheticQuotationId,
    reference: 'Q38-WEB',
    clientId: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
    recruitmentMissionId: syntheticMissionId,
    display: {
      clientName: 'Synthetic Commercial Client',
      missionTitle: 'Synthetic Commercial Mission',
      linkedQuotationReference: null,
      linkedContractReference: null,
      linkedPurchaseOrderReference: null,
      correctionOfInvoiceReference: null,
      placement: null,
    },
    // Issued: generation controls are disabled for lifecycle-ineligible records.
    status: 'ISSUED',
    issueDate: null,
    validUntil: null,
    amounts: {
      currency: 'MAD',
      subtotalCents: 50000,
      taxCents: 10000,
      totalCents: 60000,
    },
    archivedAt: null,
    createdAt: '2026-07-21T10:00:00.000Z',
    updatedAt: '2026-07-21T10:00:00.000Z',
  };
}

const syntheticCommercialClient = {
  id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
  name: 'Synthetic Commercial Client',
  normalizedName: 'synthetic commercial client',
  status: 'ACTIVE',
  industry: null,
  website: null,
  mainPhone: null,
  country: null,
  city: 'Synthetic City',
  commercial: null,
  archivedAt: null,
  createdAt: '2026-07-21T10:00:00.000Z',
  updatedAt: '2026-07-21T10:00:00.000Z',
};

function syntheticCommercialLine() {
  return {
    id: '67676767-6767-4676-8676-676767676767',
    description: 'Recruitment fee',
    quantity: 1,
    unitPriceCents: 50000,
    taxRateBps: 2000,
    sortOrder: 0,
    lineSubtotalCents: 50000,
    lineTaxCents: 10000,
    lineTotalCents: 60000,
  };
}

function syntheticPublicOpportunity() {
  return {
    id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
    missionId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    publicSlug: 'synthetic-public-role',
    status: 'DRAFT',
    applicationLinkEnabled: false,
    listedOnWebsite: false,
    publicationStartsAt: null,
    publicTitle: 'Synthetic public role',
    publicSummary: 'Short public summary',
    publicDescription: 'Public description',
    publicLocation: 'Paris',
    publicWorkArrangement: 'Hybrid',
    publicEngagementType: 'CDI',
    publicExperienceLevel: 'Senior',
    publicSkills: 'TypeScript, PostgreSQL',
    contentLanguage: null,
    clientName: null,
    salary: null,
    applicationDeadline: null,
    showClientName: false,
    showSalary: false,
    uploadRequirements: {
      cvRequired: true,
      certificationsEnabled: true,
      certificationsRequired: false,
      diplomasEnabled: true,
      diplomasRequired: false,
      additionalAttachmentsEnabled: true,
      maxFileSizeBytes: 5_000_000,
      maxTotalUploadBytes: 12_000_000,
      allowedMimeTypes: ['application/pdf'],
    },
    consentTextVersion: 'synthetic-v1',
    archivedAt: null,
    createdAt: '2026-07-21T10:00:00.000Z',
    updatedAt: '2026-07-21T10:00:00.000Z',
  };
}

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    headers: { 'Content-Type': 'application/json' },
  });
}

async function loginAs(email: string): Promise<void> {
  fireEvent.change(await screen.findByLabelText(/email/i), { target: { value: email } });
  fireEvent.change(screen.getByLabelText(/^password$/i), {
    target: { value: 'Synthetic-password-123!' },
  });
  fireEvent.click(screen.getByRole('button', { name: /login/i }));
}

function reportingWindowBody() {
  return { start: '2026-06-01T00:00:00.000Z', end: '2026-09-01T00:00:00.000Z' };
}

function reportingScopeBody() {
  return { kind: 'assigned' as const, authorizedMissionCount: 1 };
}

function reportingFiltersBody() {
  return {
    clientId: null,
    missionId: null,
    recruiterUserId: null,
    pipelineState: null,
    offerStatus: null,
    placementStatus: null,
    source: null,
  };
}

function reportingSummaryBody() {
  return {
    summary: {
      window: reportingWindowBody(),
      scope: reportingScopeBody(),
      filters: reportingFiltersBody(),
      missions: {
        total: 2,
        open: 1,
        closureEligible: 1,
        closed: 1,
        requestedPositions: 4,
        byState: [],
      },
      pipeline: {
        totalProcesses: 3,
        presentedToClient: 1,
        byState: [{ key: 'HR_PRESELECTION', count: 2 }],
      },
      applications: { newInWindow: 1 },
      interviews: { scheduled: 1, completed: 1, canceled: 0, byStatus: [], byType: [] },
      offers: { total: 1, accepted: 1, rejected: 0, withdrawn: 0, byCurrentStatus: [] },
      placements: { confirmed: 1, corrected: 0, requestedPositions: 4, byStatus: [] },
      aging: { overdueMissions: 0, stalePipelineProcesses: 0 },
    },
  };
}

function reportingPipelineBody() {
  return {
    window: reportingWindowBody(),
    scope: reportingScopeBody(),
    filters: reportingFiltersBody(),
    distributions: {
      missionsByState: [],
      processesByState: [{ key: 'HR_PRESELECTION', count: 2 }],
      interviewsByStatus: [],
      interviewsByType: [],
      offersByCurrentStatus: [],
      placementsByStatus: [],
    },
  };
}

function reportingBreakdownsBody() {
  return {
    window: reportingWindowBody(),
    scope: reportingScopeBody(),
    filters: reportingFiltersBody(),
    byClient: [
      {
        clientId: '11111111-1111-4111-8111-111111111111',
        clientName: 'Reporting Client',
        openMissions: 1,
        totalProcesses: 3,
        confirmedPlacements: 1,
      },
    ],
    byMission: [],
    byRecruiter: [],
  };
}

function reportingTrendsBody() {
  return {
    window: reportingWindowBody(),
    scope: reportingScopeBody(),
    filters: reportingFiltersBody(),
    interval: 'week' as const,
    series: [
      {
        metric: 'processesCreated',
        points: [{ bucketStart: reportingWindowBody().start, count: 3 }],
      },
      { metric: 'publicApplications', points: [] },
      { metric: 'interviewsScheduled', points: [] },
      { metric: 'offersCreated', points: [] },
      { metric: 'placementsConfirmed', points: [] },
    ],
  };
}

function reportingDrilldownBody() {
  return {
    window: reportingWindowBody(),
    scope: reportingScopeBody(),
    filters: reportingFiltersBody(),
    rows: [
      {
        candidateDisplayName: 'Deep Link Candidate',
        candidateId: '55555555-5555-4555-8555-555555555555',
        clientId: '11111111-1111-4111-8111-111111111111',
        clientName: 'Reporting Client',
        clientVisible: false,
        createdAt: '2026-08-20T10:00:00.000Z',
        missionId: '22222222-2222-4222-8222-222222222222',
        missionTitle: 'Deep Link Mission',
        pipelineState: 'HR_PRESELECTION',
        presentedAt: null,
        processId: '66666666-6666-4666-8666-666666666666',
        responsibleRecruiterDisplayName: 'Plain Recruiter',
        responsibleRecruiterUserId: '33333333-3333-4333-8333-333333333333',
        source: null,
        updatedAt: '2026-08-21T10:00:00.000Z',
      },
    ],
    pageInfo: { page: 1, pageSize: 25, total: 1, hasNextPage: false },
  };
}

function mockReportingSession(permissions: string[]) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
    const url = requestUrl(input);

    if (url.endsWith('/health')) {
      return Promise.resolve(
        jsonResponse({
          status: 'ok',
          service: 'hire-me-api',
          timestamp: '2026-07-21T10:00:00.000Z',
          uptimeSeconds: 1,
        }),
      );
    }
    if (url.endsWith('/auth/refresh')) {
      return Promise.resolve(new Response('{}', { status: 401 }));
    }
    if (url.endsWith('/auth/login')) {
      return Promise.resolve(
        jsonResponse({
          accessToken: 'synthetic-access-token',
          accessTokenExpiresAt: '2026-07-21T10:05:00.000Z',
          user: {
            id: '6f6d50ec-7fcf-4420-b41d-d723bdd7b07d',
            displayName: 'Reporting User',
            email: 'reporting@example.test',
            permissions,
          },
        }),
      );
    }
    if (url.includes('/v1/reporting/recruitment/export.csv')) {
      return Promise.resolve(
        new Response('processId\r\nrow', {
          headers: {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': 'attachment; filename="recruitment-report-20260901.csv"',
          },
        }),
      );
    }
    if (url.includes('/v1/reporting/recruitment/summary')) {
      return Promise.resolve(jsonResponse(reportingSummaryBody()));
    }
    if (url.includes('/v1/reporting/recruitment/pipeline')) {
      return Promise.resolve(jsonResponse(reportingPipelineBody()));
    }
    if (url.includes('/v1/reporting/recruitment/breakdowns')) {
      return Promise.resolve(jsonResponse(reportingBreakdownsBody()));
    }
    if (url.includes('/v1/reporting/recruitment/trends')) {
      return Promise.resolve(jsonResponse(reportingTrendsBody()));
    }
    if (url.includes('/v1/reporting/recruitment/drilldown')) {
      return Promise.resolve(jsonResponse(reportingDrilldownBody()));
    }
    if (url.includes('/v1/candidates?')) {
      return Promise.resolve(
        jsonResponse({ candidates: [], pagination: { page: 1, pageSize: 20, total: 0 } }),
      );
    }
    if (url.endsWith('/v1/candidates/55555555-5555-4555-8555-555555555555')) {
      return Promise.resolve(
        jsonResponse({
          candidate: {
            archivedAt: null,
            availabilityNotice: null,
            city: 'Paris',
            compensation: null,
            consent: null,
            country: 'France',
            createdAt: '2026-08-20T10:00:00.000Z',
            currentJobTitle: 'Engineer',
            displayName: 'Deep Link Candidate',
            education: [],
            email: 'deep-link@example.test',
            firstName: null,
            id: '55555555-5555-4555-8555-555555555555',
            languages: [],
            lastName: null,
            linkedinUrl: null,
            normalizedEmail: 'deep-link@example.test',
            phone: null,
            professionalSummary: null,
            skills: [],
            source: 'Synthetic',
            sourceDetail: null,
            status: 'ACTIVE',
            updatedAt: '2026-08-21T10:00:00.000Z',
            workExperiences: [],
          },
        }),
      );
    }

    void init;
    return Promise.reject(new Error(`Unexpected request ${url}`));
  });
}

function requestJsonBody(init: RequestInit | undefined): Record<string, unknown> {
  if (typeof init?.body !== 'string') {
    return {};
  }

  const parsed: unknown = JSON.parse(init.body);
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
    ? (parsed as Record<string, unknown>)
    : {};
}

function requestUrl(input: string | URL | Request): string {
  if (input instanceof Request) {
    return input.url;
  }
  if (input instanceof URL) {
    return input.toString();
  }
  return input;
}

/** The mission candidate-process list, with or without its pagination query. */
function isCandidateList(url: string, missionId: string): boolean {
  return new RegExp(`/v1/missions/${missionId}/candidates(\\?|$)`).test(url);
}
