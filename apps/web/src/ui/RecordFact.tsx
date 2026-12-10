import type { ReactNode } from 'react';

import { useI18n } from '../i18n/index.js';
import './record-fact.css';

export function RecordFact({ label, children }: { label?: string; children: ReactNode }) {
  const { t } = useI18n();
  return (
    <dl className="record-fact">
      <dt>{label ?? t('recordMetadata.status')}</dt>
      <dd>{children}</dd>
    </dl>
  );
}
