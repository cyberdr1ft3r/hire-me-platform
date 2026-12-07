import { useEffect, useState } from 'react';
import { getAdminSecurityCapabilities } from '../api.js';
import { useI18n, type PlainMessageKey } from '../i18n/index.js';
import { Button, DirectoryPage, InlineMessage } from '../ui/index.js';
import {
  adminSectionPath,
  canAccessAdminSection,
  isSecuritySection,
  visibleAdminSections,
  type AdminSection,
} from './admin-sections.js';
import { BillingSettingsPanel } from './BillingSettingsPanel.js';
import { AccessAdministrationPanel } from './AccessAdministrationPanel.js';
import { UserAdministrationPanel } from './UserAdministrationPanel.js';
import { SecurityHistory } from './SecurityHistory.js';
import './admin.css';

const sectionLabels: Record<AdminSection, PlainMessageKey> = {
  billing: 'admin.sections.billing.title',
  users: 'admin.sections.users.title',
  access: 'admin.sections.access.title',
  audit: 'admin.security.auditTitle',
  'sign-ins': 'admin.security.signInsTitle',
};

export function AdminPanel({
  accessToken,
  onNavigateSection,
  permissions = ['users:view'],
  section,
}: {
  accessToken: string;
  onNavigateSection?: (section: AdminSection) => void;
  permissions?: readonly string[];
  section?: AdminSection | null;
}) {
  const { t } = useI18n();
  const hasUserAccess = permissions.includes('users:view');
  const [check, setCheck] = useState<{ token: string; result: 'allowed' | 'denied' | 'error' }>();
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!hasUserAccess) return;
    let active = true;
    void getAdminSecurityCapabilities(accessToken).then(
      (answer) => {
        if (active) setCheck({ token: accessToken, result: answer.canView ? 'allowed' : 'denied' });
      },
      () => {
        if (active) setCheck({ token: accessToken, result: 'error' });
      },
    );
    return () => {
      active = false;
    };
  }, [accessToken, hasUserAccess, retry]);
  const security = hasUserAccess && check?.token === accessToken ? check.result : undefined;
  const visibleSections = visibleAdminSections(permissions, security === 'allowed');
  const activeSection = section ?? visibleSections[0] ?? null;
  const requestedSectionDenied = Boolean(
    section && !canAccessAdminSection(section, permissions, security === 'allowed'),
  );

  return (
    <DirectoryPage
      className="admin-workspace"
      compact
      eyebrow={t('admin.header.eyebrow')}
      title={t('admin.header.title')}
      toolbar={
        visibleSections.length ? (
          <nav aria-label={t('admin.navigation.label')} className="admin-section-nav">
            <ul>
              {visibleSections.map((item) => (
                <li key={item}>
                  <a
                    aria-current={
                      !requestedSectionDenied && activeSection === item ? 'page' : undefined
                    }
                    href={adminSectionPath(item)}
                    onClick={(event) => {
                      if (!onNavigateSection) return;
                      event.preventDefault();
                      onNavigateSection(item);
                    }}
                  >
                    {t(sectionLabels[item])}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : undefined
      }
    >
      {isSecuritySection(section) && hasUserAccess && !security ? (
        <p role="status">{t('admin.security.loading')}</p>
      ) : isSecuritySection(section) && security === 'error' ? (
        <div>
          <p role="alert">{t('admin.security.failed')}</p>
          <Button
            variant="secondary"
            onClick={() => {
              setCheck(undefined);
              setRetry((count) => count + 1);
            }}
          >
            {t('common.actions.retry')}
          </Button>
        </div>
      ) : requestedSectionDenied || !activeSection ? (
        <InlineMessage announce title={t('admin.denied.title')} tone="danger">
          {t('admin.denied.message')}
        </InlineMessage>
      ) : activeSection === 'billing' ? (
        <BillingSettingsPanel
          accessToken={accessToken}
          canManage={permissions.includes('billing_settings:manage')}
        />
      ) : activeSection === 'users' ? (
        <UserAdministrationPanel accessToken={accessToken} permissions={permissions} />
      ) : isSecuritySection(activeSection) ? (
        <SecurityHistory key={activeSection} accessToken={accessToken} view={activeSection} />
      ) : (
        <AccessAdministrationPanel accessToken={accessToken} permissions={permissions} />
      )}
    </DirectoryPage>
  );
}
