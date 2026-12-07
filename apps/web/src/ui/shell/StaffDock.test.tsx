import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { I18nProvider } from '../../i18n/index.js';
import { StaffDock } from './StaffDock.js';

function renderDock(permissions: string[] = []) {
  render(
    <I18nProvider initialLocale="en">
      <StaffDock
        accessToken="synthetic-token"
        actorUserId="11111111-1111-4111-8111-111111111111"
        permissions={permissions}
        refreshUnread={vi.fn()}
        onNavigate={vi.fn()}
        unreadCount={3}
      />
    </I18nProvider>,
  );
}

afterEach(() => vi.unstubAllGlobals());

describe('staff toolkit', () => {
  it('hides Messages without permission and does not fetch until a tool opens', () => {
    const fetcher = vi.fn();
    vi.stubGlobal('fetch', fetcher);
    renderDock();
    expect(screen.getByRole('button', { name: 'Journal' })).toBeVisible();
    expect(screen.queryByRole('button', { name: /messages/i })).not.toBeInTheDocument();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('saves Journal content and retains drafts when the panel is minimized', async () => {
    const fetcher = vi.fn((_url: string, init?: RequestInit) =>
      Promise.resolve(
        new Response(
          JSON.stringify({
            content:
              init?.method === 'PUT' ? JSON.parse(String(init.body)).content : 'Saved before',
          }),
        ),
      ),
    );
    vi.stubGlobal('fetch', fetcher);
    renderDock();
    const launch = screen.getByRole('button', { name: 'Journal' });
    launch.focus();
    fireEvent.click(launch);
    const panel = within(screen.getByRole('dialog', { name: 'Journal' }));
    const editor = await panel.findByRole('textbox', { name: 'Your notes' });
    expect(editor).toHaveValue('Saved before');
    fireEvent.change(editor, { target: { value: 'New note' } });
    fireEvent.click(panel.getByRole('button', { name: 'Save notes' }));
    expect(await panel.findByText('Notes saved')).toBeVisible();
    expect(fetcher).toHaveBeenLastCalledWith(
      expect.stringContaining('/v1/journal'),
      expect.objectContaining({ method: 'PUT', body: '{"content":"New note"}' }),
    );
    fireEvent.change(editor, { target: { value: 'Unsaved' } });
    fireEvent.keyDown(editor, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(launch).toHaveFocus();
    fireEvent.click(launch);
    expect(screen.getByRole('textbox', { name: 'Your notes' })).toHaveValue('Unsaved');
  });
});
