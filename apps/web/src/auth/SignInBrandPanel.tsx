import type { ReactNode } from 'react';

import { useI18n } from '../i18n/index.js';

export function SignInBrandPanel({ children }: { children?: ReactNode }) {
  const { t } = useI18n();

  return (
    <div className="sign-in-brand">
      <span>Cabinet HireMe</span>
      <p>{t('auth.cabinetCaption')}</p>
      {children}
    </div>
  );
}
