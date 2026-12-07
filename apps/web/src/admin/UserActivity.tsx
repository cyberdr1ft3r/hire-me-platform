import { useEffect, useState } from 'react';
import type { AdminUserActivityResponse, AdminUserDetail } from '@hire-me/contracts';
import { listAdminUserActivity } from '../api.js';
import { useI18n } from '../i18n/index.js';
import { Button } from '../ui/index.js';
import { formatAdminRoleName } from './role-labels.js';

export const userActivityActionLabels = {
  'admin.user.created': 'created',
  'admin.user.updated': 'updated',
  'admin.user.role_assigned': 'assigned',
  'admin.user.role_removed': 'removed',
  'admin.user.status_updated': 'statusChanged',
  'admin.user.session_revoked': 'sessionRevoked',
  'admin.user.sessions_revoked': 'sessionsRevoked',
  'admin.user.invitation_sent': 'invitationSent',
  'admin.user.reset_sent': 'resetSent',
  'admin.user.password_set': 'passwordSet',
} as const;

export function UserActivity({
  accessToken,
  user,
}: {
  accessToken: string;
  user: AdminUserDetail;
}) {
  const { t, formatDateTime } = useI18n();
  const [open, setOpen] = useState(false);
  const [events, setEvents] = useState<AdminUserActivityResponse['events'] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!open) return;
    let current = true;
    setEvents(null);
    setFailed(false);
    void listAdminUserActivity(accessToken, user.id).then(
      (result) => {
        if (current) setEvents(result.events);
      },
      () => {
        if (current) setFailed(true);
      },
    );
    return () => {
      current = false;
    };
  }, [open, accessToken, user, attempt]);

  return (
    <details
      className="admin-access-disclosure"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>{t('admin.activity.title')}</summary>
      <p>{t('admin.activity.description')}</p>
      {failed ? (
        <div>
          <p role="alert">{t('admin.activity.error')}</p>
          <Button variant="secondary" onClick={() => setAttempt((value) => value + 1)}>
            {t('admin.access.retry')}
          </Button>
        </div>
      ) : !events ? (
        open ? (
          <p role="status">{t('admin.activity.loading')}</p>
        ) : null
      ) : events.length === 0 ? (
        <p>{t('admin.activity.empty')}</p>
      ) : (
        <ol className="admin-users__activity-list">
          {events.map((event) => (
            <li key={event.id}>
              <strong>
                {t(`admin.activity.${userActivityActionLabels[event.action]}`)}
                {event.roleName ? ' · ' + formatAdminRoleName(t, event.roleName) : null}
                {event.status ? ' · ' + t(`admin.users.status.${event.status}`) : null}
              </strong>
              <span>
                {event.actorName ?? t('admin.activity.unknownActor')} ·{' '}
                <time dateTime={event.occurredAt}>{formatDateTime(event.occurredAt)}</time>
              </span>
            </li>
          ))}
        </ol>
      )}
    </details>
  );
}
