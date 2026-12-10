import type {
  InterviewSummary,
  MissionAssignmentSummary,
  MissionCandidateSummary,
  MissionSummary,
  OfferAggregate,
} from '@hire-me/contracts';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { I18nProvider, useI18n } from '../i18n/index.js';
import { deferredEnglishRoutes } from '../navigation/internal-navigation.js';
import { MissionsPanel } from './MissionsPanel.js';
import {
  ACTOR_ID,
  CLIENT_ID,
  MISSION_A_ID,
  MISSION_B_ID,
  RECRUITER_ID,
  deferred,
  jsonResponse,
  mockMissionApi,
  page,
  syntheticAssignment,
  syntheticInterview,
  syntheticMission,
  syntheticOffer,
  syntheticProcess,
  type RecordedCall,
} from './mission-test-data.js';
import { MISSIONS_READ_ONLY_EVIDENCE_PERMISSIONS } from './mission-test-personas.js';
import { showMissionDetailTab, openMissionRecord } from './mission-test-navigation.js';

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

const VIEW = [...MISSIONS_READ_ONLY_EVIDENCE_PERMISSIONS];

const MANAGE = [
  ...VIEW,
  'missions:create',
  'missions:update',
  'missions:status:manage',
  'mission_assignments:manage',
  'mission_candidates:create',
  'mission_candidates:transition',
  'offers:create',
  'offers:update',
  'offers:send_or_mark_sent',
  'offers:withdraw',
  'clients:view',
  'candidates:view',
];

interface World {
  assignments: Record<string, MissionAssignmentSummary[]>;
  interviews: Record<string, InterviewSummary[]>;
  missions: MissionSummary[];
  offers: Record<string, OfferAggregate | null>;
  processes: Record<string, MissionCandidateSummary[]>;
  userOptions: Record<string, { displayName: string; email: string; id: string }[]>;
}

const missionA = syntheticMission(MISSION_A_ID, 'Mission Alpha');
const missionB = syntheticMission(MISSION_B_ID, 'Mission Beta');
const processA = syntheticProcess(MISSION_A_ID, 'Alex Candidate');
const processB = syntheticProcess(MISSION_B_ID, 'Bea Candidate');

function world(overrides: Partial<World> = {}): World {
  return {
    assignments: {
      [MISSION_A_ID]: [syntheticAssignment(MISSION_A_ID, 'Alpha Recruiter')],
      [MISSION_B_ID]: [syntheticAssignment(MISSION_B_ID, 'Beta Recruiter')],
    },
    interviews: {
      [processA.id]: [syntheticInterview(processA, 'Alpha Organizer')],
      [processB.id]: [syntheticInterview(processB, 'Beta Organizer')],
    },
    missions: [missionA, missionB],
    offers: {
      [processA.id]: syntheticOffer(processA, 'Alpha contract'),
      [processB.id]: syntheticOffer(processB, 'Beta contract'),
    },
    processes: { [MISSION_A_ID]: [processA], [MISSION_B_ID]: [processB] },
    userOptions: {},
    ...overrides,
  };
}

/** Slices like the API: `page`/`pageSize` default to 1 and 20, with real totals. */
function serverPage<T>(key: string, items: T[], search: URLSearchParams) {
  const pageNumber = Number(search.get('page') ?? '1');
  const pageSize = Number(search.get('pageSize') ?? '20');
  const start = (pageNumber - 1) * pageSize;
  return {
    [key]: items.slice(start, start + pageSize),
    pagination: { page: pageNumber, pageSize, total: items.length },
  };
}

type Override = (call: RecordedCall) => Promise<Response> | Response | undefined;

function serve(data: World, override?: Override): RecordedCall[] {
  return mockMissionApi((call) => {
    const special = override?.(call);
    if (special) return special;
    const { method, path } = call;
    if (path === '/v1/missions' && method === 'GET') {
      return jsonResponse(page('missions', data.missions));
    }
    let match = /^\/v1\/missions\/([^/]+)$/.exec(path);
    if (match && method === 'GET') {
      const mission = data.missions.find((entry) => entry.id === match![1]);
      return mission
        ? jsonResponse({ mission })
        : jsonResponse({ code: 'MISSION_NOT_FOUND', message: 'Not found' }, 404);
    }
    match = /^\/v1\/missions\/([^/]+)\/assignments$/.exec(path);
    if (match && method === 'GET') {
      return jsonResponse(
        serverPage('assignments', data.assignments[match[1]!] ?? [], call.search),
      );
    }
    match = /^\/v1\/missions\/([^/]+)\/assignment-user-options$/.exec(path);
    if (match) {
      return jsonResponse({ users: data.userOptions[match[1]!] ?? [] });
    }
    match = /^\/v1\/missions\/([^/]+)\/candidates$/.exec(path);
    if (match && method === 'GET') {
      return jsonResponse(serverPage('candidates', data.processes[match[1]!] ?? [], call.search));
    }
    match = /^\/v1\/missions\/[^/]+\/candidates\/([^/]+)\/offers$/.exec(path);
    if (match && method === 'GET') {
      return jsonResponse({ offer: data.offers[match[1]!] ?? null });
    }
    if (/^\/v1\/missions\/[^/]+\/candidates\/[^/]+\/placement$/.test(path)) {
      return jsonResponse({ placement: null });
    }
    match = /^\/v1\/missions\/[^/]+\/candidates\/([^/]+)\/interviews$/.exec(path);
    if (match && method === 'GET') {
      return jsonResponse(serverPage('interviews', data.interviews[match[1]!] ?? [], call.search));
    }
    if (path === '/v1/clients' || path === '/v1/candidates') {
      return jsonResponse(page(path === '/v1/clients' ? 'clients' : 'candidates', []));
    }
    return undefined;
  });
}

function LocaleToggle() {
  const { locale, setLocale } = useI18n();
  return (
    <button onClick={() => setLocale(locale === 'en' ? 'fr' : 'en')} type="button">
      Toggle locale
    </button>
  );
}

function Workspace({
  accessToken = 'token-a',
  initialInterviewId = null,
  recordMissionId = null,
  initialProcessId = null,
  onCloseRecord,
  onOpenRecord = () => undefined,
  permissions,
}: {
  accessToken?: string;
  initialInterviewId?: string | null;
  recordMissionId?: string | null;
  initialProcessId?: string | null;
  onCloseRecord?: () => void;
  onOpenRecord?: (missionId: string) => void;
  permissions: string[];
}) {
  return (
    <>
      <LocaleToggle />
      <MissionsPanel
        accessToken={accessToken}
        actorUserId={ACTOR_ID}
        initialInterviewId={initialInterviewId}
        recordMissionId={recordMissionId}
        initialProcessId={initialProcessId}
        onCloseRecord={onCloseRecord}
        onOpenRecord={onOpenRecord}
        permissions={permissions}
      />
    </>
  );
}

function renderWorkspace(
  props: Parameters<typeof Workspace>[0],
  locale: 'en' | 'fr' = 'en',
): { rerender: (next: Parameters<typeof Workspace>[0]) => void } {
  const view = render(
    <I18nProvider initialLocale={locale}>
      <Workspace {...props} />
    </I18nProvider>,
  );
  return {
    rerender: (next) =>
      view.rerender(
        <I18nProvider initialLocale={locale}>
          <Workspace {...next} />
        </I18nProvider>,
      ),
  };
}

async function selectMission(title: string): Promise<void> {
  await openMissionRecord(new RegExp(`^${title}`));
}

async function showPipelineTab(locale: 'en' | 'fr' = 'en'): Promise<void> {
  await showMissionDetailTab('pipeline', locale);
}

async function openProcess(candidateName: string): Promise<HTMLElement> {
  await showPipelineTab();
  fireEvent.click(
    await screen.findByRole('button', { name: `Open the process for ${candidateName}` }),
  );
  return screen.findByRole('region', { name: candidateName });
}

async function flush(): Promise<void> {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
}

function writes(calls: RecordedCall[]): RecordedCall[] {
  return calls.filter((call) => call.method !== 'GET');
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Missions detail navigation (#118)', () => {
  it('names the Overview panel without a missing tab when navigation is omitted', async () => {
    serve(world());
    renderWorkspace({ permissions: ['missions:view'] });

    await selectMission('Mission Alpha');
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(screen.queryByRole('tab')).toBeNull();
    expect(screen.queryByRole('tabpanel')).toBeNull();
    expect(await screen.findByRole('region', { name: 'Overview' })).toBeVisible();
    expect(screen.getByRole('heading', { level: 3, name: 'Mission profile' })).toBeVisible();
  });

  it('hides the edit form until Edit mission is chosen on Overview', async () => {
    serve(world());
    renderWorkspace({ permissions: MANAGE });

    await selectMission('Mission Alpha');
    await screen.findByRole('heading', { level: 2, name: 'Mission Alpha' });
    expect(screen.queryByRole('form', { name: 'Edit mission' })).toBeNull();
    fireEvent.click(await screen.findByRole('button', { name: 'Edit mission' }));
    expect(await screen.findByRole('form', { name: 'Edit mission' })).toBeVisible();
  });

  it('shows team content only on the Team tab', async () => {
    serve(world());
    renderWorkspace({ permissions: MANAGE });

    await selectMission('Mission Alpha');
    expect(screen.queryByRole('region', { name: 'Mission team' })).toBeNull();
    fireEvent.click(await screen.findByRole('tab', { name: 'Team' }));
    expect(await screen.findByRole('region', { name: 'Mission team' })).toBeVisible();
  });

  it('opens the Pipeline tab and process detail for a process deep link', async () => {
    serve(world());
    renderWorkspace({
      recordMissionId: MISSION_A_ID,
      initialProcessId: processA.id,
      permissions: MANAGE,
    });

    expect(
      await screen.findByRole('tab', { name: 'Mission candidates', selected: true }),
    ).toBeVisible();
    expect(await screen.findByRole('region', { name: 'Alex Candidate' })).toBeVisible();
    expect(await screen.findByText('Alpha contract')).toBeVisible();
  });

  it('keeps lifecycle actions on Overview while pipeline stays on Pipeline', async () => {
    serve(world());
    renderWorkspace({ permissions: MANAGE });

    await selectMission('Mission Alpha');
    expect(await screen.findByRole('region', { name: 'Lifecycle' })).toBeVisible();
    await openProcess('Alex Candidate');
    expect(screen.getByRole('tab', { name: 'Mission candidates', selected: true })).toBeVisible();
    expect(screen.queryByRole('region', { name: 'Lifecycle' })).toBeNull();
  });
});

describe('Missions workspace localization and structure', () => {
  it.each([
    ['en', 'Mission status', 'Paused', 'Positions filled', '1 of 3'],
    ['fr', 'Statut de la mission', 'En pause', 'Postes pourvus', '1 sur 3'],
  ] as const)(
    'shows localized mission facts in the %s full record header',
    async (locale, status, state, positions, count) => {
      serve(
        world({
          missions: [
            { ...missionA, state: 'PAUSED', filledPlacementCount: 1, numberOfPositions: 3 },
          ],
        }),
      );
      renderWorkspace({ permissions: VIEW }, locale);
      await selectMission('Mission Alpha');
      const title = await screen.findByRole('heading', { name: 'Mission Alpha', level: 2 });
      const header = within(title.closest('header')!);
      expect(header.getAllByRole('term').map((term) => term.textContent)).toEqual([
        status,
        positions,
      ]);
      expect(header.getAllByRole('definition').map((value) => value.textContent)).toEqual([
        state,
        count,
      ]);
    },
  );

  it('is bilingual and no longer marked as deferred English content', async () => {
    serve(world());
    renderWorkspace({ permissions: VIEW }, 'fr');

    expect(deferredEnglishRoutes).not.toContain('missions');
    expect(await screen.findByRole('heading', { level: 1, name: 'Missions' })).toBeVisible();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(document.querySelector('[data-page-kind="directory"]')).not.toBeNull();
    expect(screen.getByRole('search').querySelector('.ui-filter-toolbar')).not.toBeNull();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Répertoire des missions' }),
    ).toBeVisible();
    expect(screen.getByRole('search', { name: 'Recherche de missions' })).toBeVisible();
    expect(await screen.findByText('2 missions')).toBeVisible();
    expect(document.querySelector('.legacy-english-content')).toBeNull();
    // Recruiter-authored titles are data, shown exactly as stored.
    expect(screen.getByRole('button', { name: /^Mission Alpha/ })).toBeVisible();
  });

  it('keeps selection, the open process, filters, and typed values across a locale switch without refetching', async () => {
    const calls = serve(world());
    renderWorkspace({ permissions: MANAGE });

    // An unapplied search typed in the directory stays while a record is open.
    const search = within(await screen.findByRole('search', { name: 'Mission search' })).getByRole(
      'searchbox',
      { name: 'Search' },
    );
    fireEvent.change(search, { target: { value: 'unapplied draft' } });
    await selectMission('Mission Alpha');
    await screen.findByRole('heading', { level: 2, name: 'Mission Alpha' });
    fireEvent.click(await screen.findByRole('button', { name: 'Edit mission' }));
    const title = within(await screen.findByRole('form', { name: 'Edit mission' })).getByRole(
      'textbox',
      { name: 'Title' },
    );
    fireEvent.change(title, { target: { value: 'Typed but unsaved title' } });
    await openProcess('Alex Candidate');
    await screen.findByText('Alpha contract');
    await flush();
    const before = calls.length;

    fireEvent.click(screen.getByRole('button', { name: 'Toggle locale' }));

    expect(await screen.findByRole('heading', { level: 2, name: 'Mission Alpha' })).toBeVisible();
    expect(screen.getByRole('region', { name: 'Alex Candidate' })).toBeVisible();
    expect(screen.getByText('Alpha contract')).toBeVisible();
    await showMissionDetailTab('overview', 'fr');
    expect(
      within(screen.getByRole('form', { name: 'Modifier la mission' })).getByRole('textbox', {
        name: 'Intitulé',
      }),
    ).toHaveValue('Typed but unsaved title');
    await flush();
    expect(calls.length).toBe(before);

    // Leaving with the unsaved title asks first; the directory keeps the typed search.
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    fireEvent.click(screen.getByRole('button', { name: /Retour aux missions/ }));
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Répertoire des missions' }),
    ).toBeVisible();
    expect(
      within(screen.getByRole('search', { name: 'Recherche de missions' })).getByRole('searchbox', {
        name: 'Rechercher',
      }),
    ).toHaveValue('unapplied draft');
    expect(calls.length).toBe(before);
  });
});

describe('Missions option sources and raw identifiers', () => {
  it('offers no raw-ID controls and never shows an identifier', async () => {
    const calls = serve(
      world({
        userOptions: {
          [MISSION_A_ID]: [
            { id: ACTOR_ID, displayName: 'Option Person', email: 'option@example.test' },
          ],
        },
      }),
    );
    renderWorkspace({ permissions: MANAGE });

    await selectMission('Mission Alpha');
    await openProcess('Alex Candidate');
    await screen.findByText('Alpha contract');
    await showMissionDetailTab('team');
    fireEvent.focus(
      within(screen.getByRole('region', { name: 'Mission team' })).getByRole('combobox', {
        name: /Team member/,
      }),
    );
    await screen.findByRole('option', { name: /Option Person/ });

    const controls = [
      ...document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea'),
    ];
    expect(controls.length).toBeGreaterThan(0);
    for (const control of controls) {
      const label = control.labels?.[0]?.textContent ?? control.getAttribute('aria-label') ?? '';
      expect(label, control.name).not.toMatch(/\b(id|uuid|identifier)\b/i);
      expect(control.value, control.name).not.toMatch(UUID);
    }
    const shownText = document.body.textContent ?? '';
    for (const id of [MISSION_A_ID, CLIENT_ID, RECRUITER_ID, ACTOR_ID, processA.id]) {
      expect(shownText).not.toContain(id);
    }
    // Team options come from the mission-scoped endpoint, never the admin user directory.
    expect(calls.some((call) => call.path.endsWith('/assignment-user-options'))).toBe(true);
    expect(calls.some((call) => call.path.startsWith('/v1/admin'))).toBe(false);
    expect(
      calls.some((call) => call.path.includes('user-options') && call.path.startsWith('/v1/tasks')),
    ).toBe(false);
  });

  it('filters by the signed-in user only through the Assigned to me control', async () => {
    const calls = serve(world());
    renderWorkspace({ permissions: VIEW });

    const filters = await screen.findByRole('search', { name: 'Mission search' });
    // Status, priority, client, deadlines and Assigned to me are behind Filters.
    fireEvent.click(within(filters).getByRole('button', { name: 'Filters' }));
    fireEvent.click(within(filters).getByRole('checkbox', { name: 'Assigned to me' }));
    fireEvent.click(within(filters).getByRole('button', { name: 'Apply filters' }));

    await waitFor(() =>
      expect(
        calls.some((call) => call.path === '/v1/missions' && call.search.has('assigneeUserId')),
      ).toBe(true),
    );
    const listCall = calls.filter((call) => call.path === '/v1/missions').at(-1)!;
    expect(listCall.search.get('assigneeUserId')).toBe(ACTOR_ID);
    // Without client directory access there is no client picker and no client read.
    expect(within(filters).queryByRole('combobox', { name: 'Client' })).toBeNull();
    expect(calls.some((call) => call.path === '/v1/clients')).toBe(false);
  });

  it('explains missing directory access instead of offering a typed identifier', async () => {
    const calls = serve(world());
    renderWorkspace({
      permissions: [...VIEW, 'missions:create', 'mission_candidates:create'],
    });

    await selectMission('Mission Alpha');
    fireEvent.click(screen.getByRole('button', { name: 'New mission' }));
    const drawer = await screen.findByRole('dialog', { name: 'New mission' });
    expect(
      within(drawer).getByText('Creating a mission requires access to the client directory.'),
    ).toBeInTheDocument();
    expect(within(drawer).getByRole('button', { name: 'Create mission' })).toBeDisabled();
    fireEvent.click(within(drawer).getByRole('button', { name: 'Cancel' }));
    await showMissionDetailTab('pipeline');
    expect(
      await screen.findByText('Linking a candidate requires access to the candidate directory.'),
    ).toBeVisible();
    expect(calls.some((call) => call.path === '/v1/candidates')).toBe(false);
    expect(calls.some((call) => call.path === '/v1/clients')).toBe(false);
  });

  it('shows a read-only workspace to an actor without write permissions', async () => {
    serve(world());
    renderWorkspace({ permissions: VIEW });

    await selectMission('Mission Alpha');
    await openProcess('Alex Candidate');
    expect(screen.getByText('Read-only access')).toBeVisible();
    expect(screen.queryByText('New mission')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Save mission' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Assign' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Link candidate' })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Move to/ })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Mark sent' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Schedule interview' })).toBeNull();
  });
});

describe('Missions context ownership', () => {
  it('never lets Mission A team rows populate Mission B', async () => {
    const lateTeam = deferred();
    serve(world(), (call) =>
      call.path === `/v1/missions/${MISSION_A_ID}/assignments` ? lateTeam.promise : undefined,
    );
    renderWorkspace({ permissions: VIEW });

    await selectMission('Mission Alpha');
    await selectMission('Mission Beta');
    await showMissionDetailTab('team');
    expect(await screen.findByText('Beta Recruiter')).toBeVisible();

    await act(async () => {
      lateTeam.resolve(
        jsonResponse(page('assignments', [syntheticAssignment(MISSION_A_ID, 'Alpha Recruiter')])),
      );
      await lateTeam.promise;
    });
    await flush();
    expect(screen.getByRole('heading', { level: 2, name: 'Mission Beta' })).toBeVisible();
    expect(screen.queryByText('Alpha Recruiter')).toBeNull();
  });

  it('never lets Mission A team options populate the Mission B picker', async () => {
    const lateOptions = deferred();
    serve(
      world({
        userOptions: {
          [MISSION_B_ID]: [{ id: ACTOR_ID, displayName: 'Beta Option', email: 'b@example.test' }],
        },
      }),
      (call) =>
        call.path === `/v1/missions/${MISSION_A_ID}/assignment-user-options`
          ? lateOptions.promise
          : undefined,
    );
    renderWorkspace({ permissions: MANAGE });

    await selectMission('Mission Alpha');
    await showMissionDetailTab('team');
    await screen.findByRole('region', { name: 'Mission team' });
    fireEvent.focus(
      within(screen.getByRole('region', { name: 'Mission team' })).getByRole('combobox', {
        name: /Team member/,
      }),
    );
    await selectMission('Mission Beta');
    await showMissionDetailTab('team');
    fireEvent.focus(
      within(screen.getByRole('region', { name: 'Mission team' })).getByRole('combobox', {
        name: /Team member/,
      }),
    );
    expect(await screen.findByRole('option', { name: /Beta Option/ })).toBeInTheDocument();

    await act(async () => {
      lateOptions.resolve(
        jsonResponse({
          users: [{ id: RECRUITER_ID, displayName: 'Alpha Option', email: 'a@example.test' }],
        }),
      );
      await lateOptions.promise;
    });
    await flush();
    expect(screen.queryByRole('option', { name: /Alpha Option/ })).toBeNull();
  });

  it('never lets a Mission A process, offer, or interview populate Mission B', async () => {
    const lateOffer = deferred();
    const lateInterviews = deferred();
    serve(world(), (call) => {
      if (call.path.endsWith(`/candidates/${processA.id}/offers`)) return lateOffer.promise;
      if (call.path.endsWith(`/candidates/${processA.id}/interviews`))
        return lateInterviews.promise;
      return undefined;
    });
    renderWorkspace({ permissions: VIEW });

    await selectMission('Mission Alpha');
    await openProcess('Alex Candidate');
    await selectMission('Mission Beta');
    await screen.findByRole('heading', { level: 2, name: 'Mission Beta' });
    expect(screen.queryByRole('region', { name: 'Alex Candidate' })).toBeNull();

    await act(async () => {
      lateOffer.resolve(jsonResponse({ offer: syntheticOffer(processA, 'Alpha contract') }));
      lateInterviews.resolve(
        jsonResponse(page('interviews', [syntheticInterview(processA, 'Alpha Organizer')])),
      );
      await Promise.all([lateOffer.promise, lateInterviews.promise]);
    });
    await flush();
    expect(screen.queryByText('Alpha contract')).toBeNull();
    expect(screen.queryByText('Alpha Organizer')).toBeNull();

    await openProcess('Bea Candidate');
    expect(await screen.findByText('Beta contract')).toBeVisible();
    expect(await screen.findByText('Beta Organizer')).toBeVisible();
    expect(screen.queryByText('Alpha contract')).toBeNull();
    expect(screen.queryByText('Alpha Organizer')).toBeNull();
  });

  it('drops a late offer after the process is closed', async () => {
    const lateOffer = deferred();
    serve(world(), (call) =>
      call.path.endsWith(`/candidates/${processA.id}/offers`) ? lateOffer.promise : undefined,
    );
    renderWorkspace({ permissions: VIEW });

    await selectMission('Mission Alpha');
    const process = await openProcess('Alex Candidate');
    fireEvent.click(within(process).getByRole('button', { name: 'Close process' }));
    expect(screen.queryByRole('region', { name: 'Alex Candidate' })).toBeNull();

    await act(async () => {
      lateOffer.resolve(jsonResponse({ offer: syntheticOffer(processA, 'Alpha contract') }));
      await lateOffer.promise;
    });
    await flush();
    expect(screen.queryByText('Alpha contract')).toBeNull();
  });
});

describe('Missions writes', () => {
  it('runs one write at a time', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const sent = deferred();
    const calls = serve(world(), (call) =>
      call.method === 'POST' && call.path.endsWith('/mark-sent') ? sent.promise : undefined,
    );
    renderWorkspace({ permissions: MANAGE });

    await selectMission('Mission Alpha');
    await openProcess('Alex Candidate');
    const offer = await screen.findByRole('region', { name: 'Offer' });
    fireEvent.click(within(offer).getByRole('button', { name: 'Mark sent' }));
    fireEvent.click(within(offer).getByRole('button', { name: 'Withdraw offer' }));
    fireEvent.click(within(offer).getByRole('button', { name: 'Revise offer' }));
    expect(writes(calls)).toHaveLength(1);
    expect(within(offer).getByRole('button', { name: 'Withdraw offer' })).toBeDisabled();

    await act(async () => {
      sent.resolve(jsonResponse({ offer: syntheticOffer(processA, 'Alpha contract', 'SENT') }));
      await sent.promise;
    });
    expect(await screen.findByText('Offer marked as sent.')).toBeVisible();
    expect(writes(calls)).toHaveLength(1);
  });

  it('drops a write result that settles after the session changed', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const sent = deferred();
    serve(world(), (call) =>
      call.method === 'POST' && call.path.endsWith('/mark-sent') ? sent.promise : undefined,
    );
    const view = renderWorkspace({ permissions: MANAGE });

    await selectMission('Mission Alpha');
    await openProcess('Alex Candidate');
    const offer = await screen.findByRole('region', { name: 'Offer' });
    fireEvent.click(within(offer).getByRole('button', { name: 'Mark sent' }));

    view.rerender({ accessToken: 'token-b', permissions: MANAGE });
    await act(async () => {
      sent.resolve(jsonResponse({ offer: syntheticOffer(processA, 'Alpha contract', 'SENT') }));
      await sent.promise;
    });
    await flush();
    expect(screen.queryByText('Offer marked as sent.')).toBeNull();
    expect(screen.queryByRole('heading', { level: 2, name: 'Mission Alpha' })).toBeNull();
    expect(screen.queryByText('Alpha contract')).toBeNull();
  });

  it('asks before a lifecycle change and sends nothing when declined', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const calls = serve(world());
    renderWorkspace({ permissions: MANAGE });

    await selectMission('Mission Alpha');
    const lifecycle = await screen.findByRole('region', { name: 'Lifecycle' });
    const [move] = within(lifecycle).getAllByRole('button', { name: /^Move to/ });
    fireEvent.click(move!);
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(writes(calls)).toHaveLength(0);
  });

  it('reports the selection so the deep link follows the chosen mission', async () => {
    serve(world());
    const onOpenRecord = vi.fn<(missionId: string) => void>();
    renderWorkspace({ onOpenRecord, permissions: VIEW });

    await selectMission('Mission Beta');
    expect(onOpenRecord).toHaveBeenCalledWith(MISSION_B_ID);
    expect(await screen.findByRole('heading', { level: 2, name: 'Mission Beta' })).toBeVisible();
  });
});

describe('Missions candidate pipeline pagination', () => {
  const PROCESS_COUNT = 25;

  function numberedProcess(missionId: string, index: number): MissionCandidateSummary {
    const name = `Candidate ${String(index).padStart(2, '0')}`;
    const base = syntheticProcess(missionId, name);
    const suffix = String(index).padStart(10, '0');
    const candidateId = `${missionId.slice(0, 24)}${suffix}88`;
    return {
      ...base,
      id: `${missionId.slice(0, 24)}${suffix}99`,
      candidateId,
      candidate: { ...base.candidate, id: candidateId },
    };
  }

  const many = Array.from({ length: PROCESS_COUNT }, (_, index) =>
    numberedProcess(MISSION_A_ID, index + 1),
  );
  const byName = (name: string) => many.find((entry) => entry.candidate.displayName === name)!;

  function manyWorld(): World {
    return world({
      offers: Object.fromEntries(
        many.map((entry) => [
          entry.id,
          syntheticOffer(entry, `${entry.candidate.displayName} contract`),
        ]),
      ),
      processes: { [MISSION_A_ID]: [...many], [MISSION_B_ID]: [processB] },
    });
  }

  function isCandidatePage(call: RecordedCall, missionId: string, pageNumber: number): boolean {
    return (
      call.method === 'GET' &&
      call.path === `/v1/missions/${missionId}/candidates` &&
      call.search.get('page') === String(pageNumber)
    );
  }

  function pipeline(): HTMLElement {
    return screen.getByRole('region', { name: 'Mission candidates' });
  }

  function shownCandidates(): string[] {
    return within(pipeline())
      .getAllByRole('rowheader')
      .map((cell) => cell.textContent ?? '');
  }

  async function nextPage(): Promise<void> {
    await showPipelineTab();
    fireEvent.click(await screen.findByRole('button', { name: 'Next candidate page' }));
    await flush();
  }

  it('shows the first page, reaches page 2, and opens a candidate there without omitting anyone', async () => {
    const calls = serve(manyWorld());
    renderWorkspace({ permissions: VIEW });

    await selectMission('Mission Alpha');
    await showPipelineTab();
    await screen.findByRole('button', { name: 'Open the process for Candidate 01' });
    const firstPage = shownCandidates();
    expect(firstPage).toHaveLength(20);
    expect(firstPage[0]).toBe('Candidate 01');
    expect(firstPage.at(-1)).toBe('Candidate 20');
    expect(within(pipeline()).getByText('Page 1 of 2')).toBeVisible();
    expect(within(pipeline()).getByText('1–20 of 25')).toBeVisible();
    const firstRequest = calls.find((call) => isCandidatePage(call, MISSION_A_ID, 1))!;
    expect(firstRequest.search.get('pageSize')).toBe('20');

    await nextPage();
    await screen.findByRole('button', { name: 'Open the process for Candidate 21' });
    const secondPage = shownCandidates();
    expect(secondPage).toEqual([
      'Candidate 21',
      'Candidate 22',
      'Candidate 23',
      'Candidate 24',
      'Candidate 25',
    ]);
    expect(within(pipeline()).getByText('Page 2 of 2')).toBeVisible();
    expect(within(pipeline()).getByText('21–25 of 25')).toBeVisible();
    expect(new Set([...firstPage, ...secondPage]).size).toBe(PROCESS_COUNT);
    expect(within(pipeline()).getByRole('button', { name: 'Next candidate page' })).toBeDisabled();

    const process = await openProcess('Candidate 23');
    expect(process).toBeVisible();
    expect(await within(process).findByText('Candidate 23 contract')).toBeVisible();
    const row = within(pipeline()).getByRole('rowheader', { name: 'Candidate 23' }).closest('tr')!;
    expect(row.getAttribute('aria-current')).toBe('true');
    expect(
      calls.some((call) => call.path.endsWith(`/candidates/${byName('Candidate 23').id}/offers`)),
    ).toBe(true);
  });

  it('closes an open process explicitly when paging away and drops its late detail', async () => {
    const lateOffer = deferred();
    serve(manyWorld(), (call) =>
      call.path.endsWith(`/candidates/${byName('Candidate 03').id}/offers`)
        ? lateOffer.promise
        : undefined,
    );
    renderWorkspace({ permissions: VIEW });

    await selectMission('Mission Alpha');
    await openProcess('Candidate 03');
    await nextPage();

    expect(await screen.findByRole('button', { name: 'Open the process for Candidate 21' }));
    expect(screen.queryByRole('region', { name: 'Candidate 03' })).toBeNull();
    expect(
      within(pipeline()).getByText(
        'The open candidate process was closed because it is not on this page. Open a candidate on this page to continue.',
      ),
    ).toBeVisible();

    await act(async () => {
      lateOffer.resolve(
        jsonResponse({ offer: syntheticOffer(byName('Candidate 03'), 'Candidate 03 contract') }),
      );
      await lateOffer.promise;
    });
    await flush();
    expect(screen.queryByText('Candidate 03 contract')).toBeNull();

    await openProcess('Candidate 22');
    expect(await screen.findByText('Candidate 22 contract')).toBeVisible();
    expect(within(pipeline()).queryByText(/was closed because it is not on this page/)).toBeNull();
  });

  it('never lets a stale page-1 refresh overwrite page 2', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const staleFirstPage = deferred();
    let firstPageReads = 0;
    serve(manyWorld(), (call) => {
      if (call.method === 'POST' && call.path.endsWith('/transition')) {
        return jsonResponse({ error: { code: 'MISSION_CANDIDATE_STALE', message: 'Stale' } }, 409);
      }
      if (isCandidatePage(call, MISSION_A_ID, 1) && ++firstPageReads === 2) {
        return staleFirstPage.promise;
      }
      return undefined;
    });
    renderWorkspace({ permissions: [...VIEW, 'mission_candidates:transition'] });

    await selectMission('Mission Alpha');
    const process = await openProcess('Candidate 02');
    fireEvent.click(await within(process).findByRole('button', { name: 'Move to Offer accepted' }));
    // The conflict refreshes the mission, which re-reads page 1 and stays pending.
    await waitFor(() => expect(firstPageReads).toBe(2));

    await nextPage();
    await screen.findByRole('button', { name: 'Open the process for Candidate 21' });

    await act(async () => {
      staleFirstPage.resolve(
        jsonResponse(serverPage('candidates', many, new URLSearchParams('page=1&pageSize=20'))),
      );
      await staleFirstPage.promise;
    });
    await flush();
    expect(shownCandidates()[0]).toBe('Candidate 21');
    expect(within(pipeline()).getByText('Page 2 of 2')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Open the process for Candidate 01' })).toBeNull();
  });

  it('never lets a stale page-2 response overwrite a newer page 1 or a new session', async () => {
    const stalePage = deferred();
    let pageTwoReads = 0;
    serve(manyWorld(), (call) =>
      isCandidatePage(call, MISSION_A_ID, 2) && ++pageTwoReads === 1
        ? stalePage.promise
        : undefined,
    );
    const view = renderWorkspace({ permissions: VIEW });

    await selectMission('Mission Alpha');
    await showPipelineTab();
    await screen.findByRole('button', { name: 'Open the process for Candidate 01' });
    await nextPage();
    await selectMission('Mission Beta');
    await selectMission('Mission Alpha');
    await showPipelineTab();
    await screen.findByRole('button', { name: 'Open the process for Candidate 01' });

    await act(async () => {
      stalePage.resolve(
        jsonResponse(serverPage('candidates', many, new URLSearchParams('page=2&pageSize=20'))),
      );
      await stalePage.promise;
    });
    await flush();
    expect(shownCandidates()[0]).toBe('Candidate 01');
    expect(within(pipeline()).getByText('Page 1 of 2')).toBeVisible();

    // A page request still pending when the session changes is dropped with it.
    const sessionPage = deferred();
    serve(manyWorld(), (call) =>
      isCandidatePage(call, MISSION_A_ID, 2) ? sessionPage.promise : undefined,
    );
    await nextPage();
    view.rerender({ accessToken: 'token-b', permissions: VIEW });
    await act(async () => {
      sessionPage.resolve(
        jsonResponse(serverPage('candidates', many, new URLSearchParams('page=2&pageSize=20'))),
      );
      await sessionPage.promise;
    });
    await flush();
    expect(screen.queryByRole('region', { name: 'Mission candidates' })).toBeNull();
    expect(screen.queryByText('Candidate 21')).toBeNull();
  });

  it('keeps the write lock across paging and never applies a stale offer write to the new process', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const sent = deferred();
    const calls = serve(manyWorld(), (call) =>
      call.method === 'POST' && call.path.endsWith('/mark-sent') ? sent.promise : undefined,
    );
    renderWorkspace({ permissions: MANAGE });

    await selectMission('Mission Alpha');
    await openProcess('Candidate 04');
    const offer = await screen.findByRole('region', { name: 'Offer' });
    fireEvent.click(within(offer).getByRole('button', { name: 'Mark sent' }));
    expect(writes(calls)).toHaveLength(1);

    await nextPage();
    const process = await openProcess('Candidate 24');
    expect(await within(process).findByText('Candidate 24 contract')).toBeVisible();
    const newOffer = within(process).getByRole('region', { name: 'Offer' });
    expect(within(newOffer).getByRole('button', { name: 'Mark sent' })).toBeDisabled();

    await act(async () => {
      sent.resolve(
        jsonResponse({
          offer: syntheticOffer(byName('Candidate 04'), 'Candidate 04 contract', 'SENT'),
        }),
      );
      await sent.promise;
    });
    await flush();
    expect(within(process).getByText('Candidate 24 contract')).toBeVisible();
    expect(screen.queryByText('Candidate 04 contract')).toBeNull();
    expect(screen.queryByText('Offer marked as sent.')).toBeNull();
    expect(within(newOffer).getByRole('button', { name: 'Mark sent' })).toBeEnabled();
    expect(writes(calls)).toHaveLength(1);
  });

  it('falls back to the last page with entries and closes a process that left it', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const data = manyWorld();
    serve(data, (call) =>
      call.method === 'POST' && call.path.endsWith('/transition')
        ? jsonResponse({ error: { code: 'MISSION_CANDIDATE_STALE', message: 'Stale' } }, 409)
        : undefined,
    );
    renderWorkspace({ permissions: [...VIEW, 'mission_candidates:transition'] });

    await selectMission('Mission Alpha');
    await nextPage();
    const process = await openProcess('Candidate 25');
    data.processes[MISSION_A_ID] = many.slice(0, 20);
    fireEvent.click(await within(process).findByRole('button', { name: 'Move to Offer accepted' }));

    expect(await within(pipeline()).findByText('Page 1 of 1')).toBeVisible();
    expect(shownCandidates()).toHaveLength(20);
    expect(screen.queryByRole('region', { name: 'Candidate 25' })).toBeNull();
    expect(within(pipeline()).getByText(/was closed because it is not on this page/)).toBeVisible();
  });

  it('keeps page 2 and its open process across a locale switch without refetching', async () => {
    const calls = serve(manyWorld());
    renderWorkspace({ permissions: VIEW });

    await selectMission('Mission Alpha');
    await nextPage();
    await openProcess('Candidate 23');
    await screen.findByText('Candidate 23 contract');
    await flush();
    const before = calls.length;

    fireEvent.click(screen.getByRole('button', { name: 'Toggle locale' }));

    const frenchPipeline = await screen.findByRole('region', { name: 'Candidats de la mission' });
    expect(within(frenchPipeline).getByText('Page 2 sur 2')).toBeVisible();
    expect(within(frenchPipeline).getByText('21–25 sur 25')).toBeVisible();
    expect(
      within(frenchPipeline).getByRole('button', { name: 'Page de candidats précédente' }),
    ).toBeEnabled();
    expect(screen.getByRole('region', { name: 'Candidate 23' })).toBeVisible();
    expect(screen.getByText('Candidate 23 contract')).toBeVisible();
    await flush();
    expect(calls.length).toBe(before);
  });
});

function forceStackedMissionsLayout(): void {
  const container = document.querySelector('.mission-record');
  if (!container) {
    throw new Error('Missing missions layout container');
  }
  Object.defineProperty(container, 'clientWidth', { configurable: true, value: 400 });
}

describe('Stacked master-detail reveal', () => {
  it('opens a process from the candidate name control and focuses it on stacked layouts', async () => {
    serve(world());
    renderWorkspace({ permissions: VIEW });
    await openMissionRecord(/Mission Alpha/);
    await showMissionDetailTab('pipeline');
    const pipelineRegion = await screen.findByRole('region', { name: 'Mission candidates' });
    forceStackedMissionsLayout();
    fireEvent.click(within(pipelineRegion).getByRole('button', { name: 'Alex Candidate' }));
    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 3, name: 'Alex Candidate' })).toHaveFocus(),
    );
  });
});

describe('Mission creation drawer (Issue #196)', () => {
  const NEW_ID = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
  const clientOption = {
    id: CLIENT_ID,
    name: 'Synthetic Client',
    normalizedName: 'synthetic client',
    status: 'ACTIVE',
    industry: null,
    website: null,
    mainPhone: null,
    country: null,
    city: 'Casablanca',
    commercial: null,
    archivedAt: null,
    createdAt: '2026-10-01T09:00:00.000Z',
    updatedAt: '2026-10-01T09:00:00.000Z',
  };

  function serveCreation(createResponse: () => Promise<Response> | Response): {
    calls: RecordedCall[];
    data: World;
  } {
    const data = world();
    const calls = serve(data, (call) => {
      if (call.path === '/v1/clients') return jsonResponse(page('clients', [clientOption]));
      if (call.path === '/v1/missions' && call.method === 'POST') return createResponse();
      return undefined;
    });
    return { calls, data };
  }

  async function openDrawerAndFill(title: string): Promise<HTMLElement> {
    fireEvent.click(await screen.findByRole('button', { name: 'New mission' }));
    const drawer = await screen.findByRole('dialog', { name: 'New mission' });
    const client = within(drawer).getByRole('combobox', { name: 'Client' });
    fireEvent.focus(client);
    await within(drawer).findByRole('option', { name: /Synthetic Client/ });
    fireEvent.keyDown(client, { key: 'ArrowDown' });
    fireEvent.keyDown(client, { key: 'Enter' });
    fireEvent.change(within(drawer).getByRole('textbox', { name: /^Title/ }), {
      target: { value: title },
    });
    return drawer;
  }

  it('opens from the page header, not from the bottom of the directory', async () => {
    serve(world());
    renderWorkspace({ permissions: MANAGE });
    const header = (await screen.findByRole('heading', { level: 1, name: 'Missions' })).closest(
      'header',
    );
    expect(header).toContainElement(screen.getByRole('button', { name: 'New mission' }));
    expect(document.querySelector('.mission-disclosure')).toBeNull();
    expect(screen.queryByRole('form', { name: 'New mission' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'New mission' }));
    const drawer = await screen.findByRole('dialog', { name: 'New mission' });
    // The client picker opens suggestions on focus, so the drawer starts on its title.
    expect(within(drawer).getByRole('heading', { name: 'New mission' })).toHaveFocus();
    expect(within(drawer).queryByRole('listbox')).toBeNull();
  });

  it('creates once, closes, selects the new mission and keeps it out of the drawer on success', async () => {
    let posts = 0;
    const created = syntheticMission(NEW_ID, 'Drawer Mission');
    const { data } = serveCreation(() => {
      posts += 1;
      data.missions = [created, ...data.missions];
      return jsonResponse({ mission: created }, 201);
    });
    renderWorkspace({ permissions: MANAGE });
    await selectMission('Mission Beta');
    const drawer = await openDrawerAndFill('Drawer Mission');
    const submit = within(drawer).getByRole('button', { name: 'Create mission' });
    fireEvent.click(submit);
    fireEvent.click(submit);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(posts).toBe(1);
    expect(await screen.findByText('Mission created.')).toBeVisible();
    // The new mission opens as the focused record.
    expect(await screen.findByRole('heading', { level: 2, name: 'Drawer Mission' })).toBeVisible();
  });

  it('keeps the drawer, the draft and the directory selection when creation fails', async () => {
    serveCreation(() => jsonResponse({ code: 'VALIDATION_FAILED', message: 'Rejected' }, 400));
    renderWorkspace({ permissions: MANAGE });
    await selectMission('Mission Beta');
    const drawer = await openDrawerAndFill('Rejected Mission');
    fireEvent.click(within(drawer).getByRole('button', { name: 'Create mission' }));
    expect(await within(drawer).findByRole('alert')).toBeVisible();
    expect(within(drawer).getByRole('textbox', { name: /^Title/ })).toHaveValue('Rejected Mission');
    fireEvent.keyDown(drawer, { key: 'Escape' });
    fireEvent.click(within(drawer).getByRole('button', { name: 'Discard changes' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    // The record that was open before stays open.
    expect(screen.getByRole('heading', { level: 2, name: 'Mission Beta' })).toBeVisible();
  });

  it('never offers creation without missions:create', async () => {
    serve(world());
    renderWorkspace({ permissions: [...VIEW, 'clients:view'] });
    await screen.findByRole('heading', { level: 1, name: 'Missions' });
    expect(screen.queryByRole('button', { name: 'New mission' })).toBeNull();
  });
});

describe('Missions v2.0: directory, quick preview and focused record (Issue #204)', () => {
  const missionReads = (calls: RecordedCall[]) =>
    calls.filter((call) => call.method === 'GET' && /^\/v1\/missions\/[^/]+/.test(call.path));
  const listReads = (calls: RecordedCall[]) =>
    calls.filter((call) => call.method === 'GET' && call.path === '/v1/missions');

  it('renders localized directory status and priority as text and emphasizes exceptions', async () => {
    serve(world({ missions: [missionA, { ...missionB, priority: 'URGENT', state: 'PAUSED' }] }));
    renderWorkspace({ permissions: VIEW }, 'fr');
    const routine = within(await screen.findByRole('row', { name: /Mission Alpha/ }));
    for (const name of ['Active', 'Normale']) {
      expect(routine.getByRole('cell', { name }).childElementCount).toBe(0);
    }
    const exceptional = within(screen.getByRole('row', { name: /Mission Beta/ }));
    for (const name of ['En pause', 'Urgente']) {
      const cell = exceptional.getByRole('cell', { name });
      expect(within(cell).getByRole('strong')).toHaveTextContent(name);
      expect(cell.querySelector('.ui-status')).toBeNull();
    }
  });

  it('shows a full-width directory and previews a row with no request and no commercial terms', async () => {
    const commercialAlpha = syntheticMission(MISSION_A_ID, 'Mission Alpha', {
      commercial: {
        commercialSummary: 'Confidential margin note',
        salaryCurrency: 'EUR',
        salaryMaxCents: 9_900_000,
        salaryMinCents: 8_800_000,
      },
      location: 'Lyon',
    });
    const calls = serve(world({ missions: [commercialAlpha, missionB] }));
    renderWorkspace({ permissions: MANAGE });
    const row = await screen.findByRole('button', { name: /^Mission Alpha/ });
    expect(document.querySelectorAll('.ui-workspace__pane')).toHaveLength(1);
    expect(screen.getByRole('table', { name: 'Mission directory' })).toBeVisible();
    const before = calls.length;

    row.focus();
    fireEvent.click(row);

    const preview = screen.getByRole('region', { name: 'Mission Alpha' });
    expect(within(preview).getByRole('heading', { level: 2 })).toHaveFocus();
    expect(row).toHaveAttribute('aria-current', 'true');
    expect(within(preview).getByText('Lyon')).toBeVisible();
    expect(within(preview).getByText('Mission status', { selector: 'dt' })).toBeVisible();
    expect(within(preview).getByText('Active', { selector: 'dd' })).toBeVisible();
    expect(within(preview).getByText('Normal', { selector: 'dd' })).toBeVisible();
    expect(preview.textContent).not.toMatch(/Confidential|88,000|99,000|EUR|Commercial/);
    expect(calls.length).toBe(before);
    expect(missionReads(calls)).toHaveLength(0);

    fireEvent.keyDown(preview, { key: 'Escape' });
    expect(screen.queryByRole('region', { name: 'Mission Alpha' })).toBeNull();
    await waitFor(() => expect(row).toHaveFocus());
  });

  it('reads the mission only when its record opens and returns to the same page without re-reading', async () => {
    const calls = serve(world());
    const onCloseRecord = vi.fn();
    const onOpenRecord = vi.fn();
    renderWorkspace({ onCloseRecord, onOpenRecord, permissions: VIEW });
    fireEvent.click(await screen.findByRole('button', { name: /^Mission Alpha/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Open full record' }));

    const heading = await screen.findByRole('heading', { level: 2, name: 'Mission Alpha' });
    await waitFor(() => expect(heading).toHaveFocus());
    expect(document.querySelector('[data-page-kind="record"]')).not.toBeNull();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(onOpenRecord).toHaveBeenCalledWith(MISSION_A_ID);
    expect(screen.queryByRole('table', { name: 'Mission directory' })).toBeNull();
    await waitFor(() =>
      expect(calls.some((call) => call.path.endsWith(`/${MISSION_A_ID}/candidates`))).toBe(true),
    );
    const listsBefore = listReads(calls).length;
    expect(calls.filter((call) => call.path === `/v1/missions/${MISSION_A_ID}`)).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: /Back to missions/ }));
    expect(onCloseRecord).toHaveBeenCalledTimes(1);
    const row = await screen.findByRole('button', { name: /^Mission Alpha/ });
    await waitFor(() => expect(row).toHaveFocus());
    expect(listReads(calls)).toHaveLength(listsBefore);
  });

  it('opens the preview as a bottom sheet on a narrow workspace', async () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      return new DOMRect(0, 0, this.classList.contains('missions__workspace') ? 358 : 0, 0);
    });
    const calls = serve(world());
    renderWorkspace({ permissions: VIEW });
    const row = await screen.findByRole('button', { name: /^Mission Beta/ });
    const before = calls.length;
    row.focus();
    fireEvent.click(row);

    const sheet = screen.getByRole('dialog', { name: 'Mission Beta' });
    expect(sheet.closest('.ui-drawer')).toHaveAttribute('data-placement', 'bottom');
    expect(within(sheet).getByRole('heading', { level: 2 })).toHaveFocus();
    expect(document.querySelectorAll('.ui-workspace__pane')).toHaveLength(1);
    expect(calls.length).toBe(before);

    fireEvent.keyDown(sheet, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() => expect(row).toHaveFocus());

    fireEvent.click(row);
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Open full record' }),
    );
    expect(await screen.findByRole('heading', { level: 2, name: 'Mission Beta' })).toBeVisible();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('asks before leaving unsaved mission edits; a saved form leaves quietly, a failed save asks', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    let failSave = false;
    serve(world(), (call) =>
      call.method === 'PATCH' && call.path === `/v1/missions/${MISSION_A_ID}`
        ? failSave
          ? jsonResponse({ code: 'VALIDATION_FAILED', message: 'Rejected' }, 400)
          : jsonResponse({ mission: { ...missionA, title: 'Mission Alpha renamed' } })
        : undefined,
    );
    renderWorkspace({ permissions: MANAGE });
    await selectMission('Mission Alpha');
    fireEvent.click(await screen.findByRole('button', { name: 'Edit mission' }));
    const form = await screen.findByRole('form', { name: 'Edit mission' });
    const title = within(form).getByRole('textbox', { name: 'Title' });

    // Unsaved: Back asks and, when declined, keeps the input.
    fireEvent.change(title, { target: { value: 'Mission Alpha renamed' } });
    fireEvent.click(screen.getByRole('button', { name: /Back to missions/ }));
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(title).toHaveValue('Mission Alpha renamed');

    // A failed save keeps the input at risk: leaving still asks.
    failSave = true;
    fireEvent.submit(form);
    expect(await screen.findByRole('alert')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: /Back to missions/ }));
    expect(confirm).toHaveBeenCalledTimes(2);

    // A successful save: leaving no longer asks.
    failSave = false;
    fireEvent.submit(form);
    expect(await screen.findByText('Mission updated.')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: /Back to missions/ }));
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(await screen.findByRole('table', { name: 'Mission directory' })).toBeVisible();
  });
});

it('shows pipeline signals as text in the row and the selected process', async () => {
  const process = {
    ...processA,
    state: 'WAITING',
    priority: 'URGENT',
    clientVisible: false,
  } as const;
  serve(
    world({
      processes: { [MISSION_A_ID]: [process] },
      offers: { [process.id]: syntheticOffer(process, 'Alpha contract', 'ACCEPTED') },
    }),
  );
  renderWorkspace({ permissions: MANAGE });
  await selectMission('Mission Alpha');
  await showPipelineTab();
  const row = await screen.findByRole('row', { name: /Alex Candidate/ });
  expect(row.querySelector('.ui-status')).toBeNull();
  expect(within(row).getByText('Urgent')).toHaveAttribute('data-tone', 'danger');
  expect(within(row).getByText('Internal only')).toBeVisible();
  expect(within(row).getByText('Waiting')).toHaveAttribute('data-tone', 'warning');
  const panel = await openProcess('Alex Candidate');
  expect(panel.querySelector('dd [data-tone="warning"]')).toHaveTextContent('Waiting');
  expect(
    await within(panel).findByText('Accepted', { selector: '[data-tone="success"]' }),
  ).toBeVisible();
});
