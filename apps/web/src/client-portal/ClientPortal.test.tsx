import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { I18nProvider } from '../i18n/index.js';
import { ClientPortal } from './ClientPortal.js';

vi.mock('./api.js', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  clientConfig: () => Promise.resolve({ enabled: true }),
  clientPortal: () =>
    Promise.resolve({
      organization: { name: 'Sandbox organization', website: null },
      demands: [
        {
          id: 'synthetic-request',
          title: 'Synthetic request',
          description: 'Synthetic description',
          status: 'SUBMITTED',
          numberOfPositions: 2,
          updatedAt: '2026-01-01T00:00:00Z',
          history: [],
        },
      ],
    }),
}));

it('opens a client request with its localized status as text metadata', async () => {
  render(
    <I18nProvider initialLocale="fr">
      <ClientPortal pathname="/client/dashboard" />
    </I18nProvider>,
  );
  fireEvent.click(await screen.findByRole('button', { name: /Synthetic request/ }));
  expect(screen.getByRole('heading', { name: 'Synthetic request' })).toBeVisible();
  expect(screen.getByRole('term')).toHaveTextContent('Statut');
  expect(screen.getByRole('definition')).toHaveTextContent('Soumise');
});
