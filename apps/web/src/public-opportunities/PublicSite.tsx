import type { ReactNode } from 'react';

import { useI18n } from '../i18n/index.js';
import { HireMeWordmark } from '../ui/shell/HireMeWordmark.js';
import { LanguageSelect } from '../ui/shell/LanguageSelect.js';
import './portal-home.css';

/**
 * The restrained public frame around the opportunity pages.
 *
 * It is deliberately not the internal AppShell: no navigation, no session, no
 * API health. It carries the HireMe mark, the shared language control, and the
 * page content in the `public-spacious` density. Links are ordinary anchors, so
 * the browser owns history, Back, and deep links.
 */
export function PublicSite({
  children,
  showRolesLink = true,
  showCandidateLink = false,
  plainHeader = false,
  centeredAuth = false,
  workspaceHome,
}: {
  children: ReactNode;
  /** The footer link back to the list is omitted on the list itself. */
  showRolesLink?: boolean;
  showCandidateLink?: boolean;
  plainHeader?: boolean;
  centeredAuth?: boolean;
  workspaceHome?: '/client' | '/candidate/applications';
}) {
  const { t } = useI18n();

  return (
    <div
      className="public-site"
      data-density="public-spacious"
      data-centered-auth={centeredAuth ? 'true' : undefined}
      data-portal-workspace={workspaceHome ? 'true' : undefined}
    >
      <a className="public-site__skip-link" href="#public-main">
        {t('publicOpportunity.site.skipToMain')}
      </a>
      <header className={`public-site__header${plainHeader ? ' public-site__header--plain' : ''}`}>
        <div className="public-site__bar">
          <a className="public-site__brand" href={workspaceHome ?? '/opportunities'}>
            <HireMeWordmark size={plainHeader ? 'sign-in' : 'compact'} />
            {!workspaceHome && (
              <span className="public-site__brand-subtitle">
                {t('publicOpportunity.site.brandSubtitle')}
              </span>
            )}
          </a>
          <LanguageSelect classPrefix="public-site__language" />
        </div>
      </header>
      <main className="public-site__main" id="public-main" tabIndex={-1}>
        <div className="public-site__content">{children}</div>
      </main>
      <footer className="public-site__footer">
        <div className="public-site__footer-inner">
          <HireMeWordmark size="small" />
          {showRolesLink ? <a href="/opportunities">{t('publicOpportunity.list.title')}</a> : null}
          {showCandidateLink ? (
            <a href="/candidate/applications">{t('publicOpportunity.candidate.applications')}</a>
          ) : null}
        </div>
      </footer>
    </div>
  );
}
