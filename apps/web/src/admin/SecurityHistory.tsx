import {
  AdminSecurityActionSchema,
  AdminSetupActionSchema,
  AdminSignInActionSchema,
  type AdminSecurityQuery,
  type AdminSecurityResponse,
  type AdminSecurityView,
} from '@hire-me/contracts';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { listAdminSecurityEvents } from '../api.js';
import { useI18n, type PlainMessageKey } from '../i18n/index.js';
import { Button, Select, StatusBadge, TextField } from '../ui/index.js';
import { formatAdminRoleName } from './role-labels.js';
import { userActivityActionLabels } from './UserActivity.js';

const actionLabels = {
  'admin.billing_settings.updated': 'admin.security.billingUpdated',
  'admin.invoice_number_baseline.confirmed': 'admin.security.numberingConfirmed',
  'auth.login.succeeded': 'admin.security.success',
  'auth.login.failed': 'admin.security.failure',
} as const;
function actionLabel(action: AdminSecurityResponse['events'][number]['action']): PlainMessageKey {
  if (action in actionLabels) return actionLabels[action as keyof typeof actionLabels];
  return `admin.activity.${userActivityActionLabels[action as keyof typeof userActivityActionLabels]}`;
}
const blank = { person: '', action: '', from: '', to: '' };

export function SecurityHistory({
  accessToken,
  view,
}: {
  accessToken: string;
  view: AdminSecurityView;
}) {
  const { t, locale } = useI18n();
  const isAudit = view === 'audit';
  const actions = isAudit ? AdminSetupActionSchema.options : AdminSignInActionSchema.options;
  const date = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }),
    [locale],
  );
  const [draft, setDraft] = useState(blank);
  const [query, setQuery] = useState<AdminSecurityQuery>({});
  const [attempt, setAttempt] = useState(0);
  const [data, setData] = useState<AdminSecurityResponse | null>(null);
  const [busy, setBusy] = useState(true);
  const [failed, setFailed] = useState(false);
  const [badDates, setBadDates] = useState(false);

  useEffect(() => {
    let active = true;
    setBusy(true);
    setFailed(false);
    void listAdminSecurityEvents(accessToken, view, query).then(
      (page) => {
        if (!active) return;
        setData((prior) => ({
          ...page,
          events: query.cursor ? [...(prior?.events ?? []), ...page.events] : page.events,
        }));
        setBusy(false);
      },
      () => {
        if (!active) return;
        setFailed(true);
        setBusy(false);
      },
    );
    return () => {
      active = false;
    };
  }, [accessToken, view, query, attempt]);

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { from, to } = draft;
    if (from && to && from > to) {
      setBadDates(true);
      return;
    }
    setBadDates(false);
    setData(null);
    setQuery({
      person: draft.person.trim() || undefined,
      action: AdminSecurityActionSchema.safeParse(draft.action).data,
      from: from || undefined,
      to: to || undefined,
    });
  }

  return (
    <section className="admin-section admin-security">
      <header className="admin-section__heading">
        <h2>{t(isAudit ? 'admin.security.auditTitle' : 'admin.security.signInsTitle')}</h2>
        <p>{t(isAudit ? 'admin.security.auditIntro' : 'admin.security.signInsIntro')}</p>
      </header>
      <form
        className="admin-security__filters"
        aria-label={t('admin.security.filters')}
        onSubmit={apply}
      >
        <TextField
          label={t(isAudit ? 'admin.security.actor' : 'admin.security.account')}
          placeholder={t('admin.security.name')}
          maxLength={120}
          value={draft.person}
          onChange={(e) => setDraft({ ...draft, person: e.target.value })}
        />
        <Select
          label={t(isAudit ? 'admin.security.action' : 'admin.security.outcome')}
          value={draft.action}
          onChange={(e) => setDraft({ ...draft, action: e.target.value })}
        >
          <option value="">{t('admin.security.all')}</option>
          {actions.map((action) => (
            <option key={action} value={action}>
              {t(actionLabel(action))}
            </option>
          ))}
        </Select>
        <TextField
          type="date"
          label={t('admin.security.from')}
          value={draft.from}
          onChange={(e) => setDraft({ ...draft, from: e.target.value })}
        />
        <TextField
          type="date"
          label={t('admin.security.to')}
          value={draft.to}
          onChange={(e) => setDraft({ ...draft, to: e.target.value })}
        />
        <div className="admin-security__actions">
          <Button type="submit">{t('admin.security.apply')}</Button>
          <Button
            variant="quiet"
            onClick={() => {
              setDraft(blank);
              setData(null);
              setBadDates(false);
              setQuery({});
            }}
          >
            {t('admin.security.clear')}
          </Button>
        </div>
        {badDates ? <p role="alert">{t('admin.security.badDates')}</p> : null}
      </form>
      {failed ? (
        <div>
          <p role="alert">{t('admin.security.failed')}</p>
          <Button variant="secondary" onClick={() => setAttempt((count) => count + 1)}>
            {t('common.actions.retry')}
          </Button>
        </div>
      ) : null}
      {busy ? <p role="status">{t('admin.security.loading')}</p> : null}
      {data?.events.length ? (
        <ol className="admin-security__events" aria-label={t('admin.security.results')}>
          {data.events.map((event) => (
            <li key={event.id}>
              <div className="admin-security__event">
                <strong>
                  {isAudit ? (
                    t(actionLabel(event.action))
                  ) : (
                    <StatusBadge
                      tone={event.action === 'auth.login.succeeded' ? 'success' : 'warning'}
                    >
                      {t(actionLabel(event.action))}
                    </StatusBadge>
                  )}
                </strong>
                <time dateTime={event.occurredAt}>
                  {date.format(new Date(event.occurredAt))} UTC
                </time>
              </div>
              <dl className="admin-security__people">
                {isAudit ? (
                  <div>
                    <dt>{t('admin.security.actor')}</dt>
                    <dd>{event.actorName ?? t('admin.activity.unknownActor')}</dd>
                  </div>
                ) : null}
                <div>
                  <dt>{t(isAudit ? 'admin.security.affected' : 'admin.security.account')}</dt>
                  <dd>
                    {event.targetName ??
                      (isAudit
                        ? t('admin.security.orgSettings')
                        : t('admin.security.unrecognized'))}
                  </dd>
                </div>
                {event.roleName ? (
                  <div>
                    <dt>{t('admin.users.fields.role')}</dt>
                    <dd>{formatAdminRoleName(t, event.roleName)}</dd>
                  </div>
                ) : null}
                {event.status ? (
                  <div>
                    <dt>{t('admin.users.filters.status')}</dt>
                    <dd>{t(`admin.users.status.${event.status}`)}</dd>
                  </div>
                ) : null}
              </dl>
            </li>
          ))}
        </ol>
      ) : data && !busy && !failed ? (
        <p>{t('admin.security.empty')}</p>
      ) : null}
      {data?.nextCursor && !failed ? (
        <div>
          <Button
            variant="secondary"
            disabled={busy}
            onClick={() => setQuery({ ...query, cursor: data.nextCursor ?? undefined })}
          >
            {t('admin.security.more')}
          </Button>
        </div>
      ) : null}
    </section>
  );
}
