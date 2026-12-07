import { useI18n } from '../i18n/index.js';

export function SignInBrandPanel() {
  const { t } = useI18n();

  return (
    <div className="sign-in-brand">
      <span>Cabinet HireMe</span>
      <p>{t('auth.cabinetCaption')}</p>
    </div>
  );
}
