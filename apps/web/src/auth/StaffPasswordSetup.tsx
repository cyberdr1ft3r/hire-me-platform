import { useEffect, useState, type FormEvent } from 'react';
import { getApiBaseUrl } from '../api.js';
import { useI18n } from '../i18n/index.js';
import { PublicSite } from '../public-opportunities/PublicSite.js';
import { Button, TextField } from '../ui/index.js';
import { SignInBrandPanel } from './SignInBrandPanel.js';

export default function StaffPasswordSetup() {
  const { t } = useI18n();
  const [token, setToken] = useState(() => window.location.hash.slice(1));
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<'link' | 'password' | 'unavailable' | null>(null);
  useEffect(() => {
    const consumeFragment = () => {
      if (!window.location.hash) return;
      const incoming = window.location.hash.slice(1);
      window.history.replaceState(window.history.state, '', window.location.pathname);
      setToken(incoming);
      setSaved(false);
      setError(null);
    };
    consumeFragment();
    window.addEventListener('hashchange', consumeFragment);
    return () => window.removeEventListener('hashchange', consumeFragment);
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get('password') !== data.get('confirmation')) {
      setError('password');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(getApiBaseUrl() + '/v1/staff-account/complete', {
        method: 'POST',
        credentials: 'omit',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password: data.get('password') }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: { code?: string } };
        setError(
          body.error?.code === 'STAFF_PASSWORD_POLICY'
            ? 'password'
            : response.status === 400
              ? 'link'
              : 'unavailable',
        );
        return;
      }
      form.reset();
      setToken('');
      setSaved(true);
    } catch {
      setError('unavailable');
    } finally {
      setBusy(false);
    }
  }

  return (
    <PublicSite showRolesLink={false} plainHeader>
      <section className="public-page public-auth">
        <SignInBrandPanel />
        <h1>{t('admin.staffLinks.passwordTitle')}</h1>
        {saved ? (
          <p role="status">{t('admin.staffLinks.passwordSaved')}</p>
        ) : /^[A-Za-z0-9_-]{43}$/.test(token) && error !== 'link' ? (
          <form className="public-form" onSubmit={(event) => void submit(event)}>
            <TextField
              label={t('admin.staffLinks.newPassword')}
              name="password"
              required
              minLength={12}
              maxLength={256}
              type="password"
              autoComplete="new-password"
            />
            <TextField
              label={t('admin.staffLinks.confirmPassword')}
              name="confirmation"
              required
              minLength={12}
              maxLength={256}
              type="password"
              autoComplete="new-password"
            />
            {error ? (
              <p role="alert">
                {t(
                  error === 'password'
                    ? 'admin.staffLinks.passwordError'
                    : 'admin.staffLinks.retryLater',
                )}
              </p>
            ) : null}
            <Button type="submit" loading={busy}>
              {t('admin.staffLinks.setPassword')}
            </Button>
          </form>
        ) : (
          <p role="alert">{t('admin.staffLinks.invalidLink')}</p>
        )}
        <a className="public-auth__link" href="/">
          {t('admin.staffLinks.back')}
        </a>
      </section>
    </PublicSite>
  );
}
