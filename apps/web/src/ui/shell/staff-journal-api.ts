import { getApiBaseUrl } from '../../api.js';
import { authenticatedFetch } from '../../auth/authenticated-request.js';

export const journalMaxLength = 10000;

export async function requestJournal(
  accessToken: string,
  options: { signal?: AbortSignal; content?: string } = {},
) {
  const api = getApiBaseUrl();
  const response = await authenticatedFetch(accessToken, api, `${api}/v1/journal`, {
    credentials: 'include',
    cache: 'no-store',
    signal: options.signal,
    ...(options.content === undefined
      ? {}
      : {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: options.content }),
        }),
  });
  if (!response.ok) throw new Error('Journal request failed');
  const result: unknown = await response.json();
  if (
    !result ||
    typeof result !== 'object' ||
    !('content' in result) ||
    typeof result.content !== 'string'
  ) {
    throw new Error('Invalid journal response');
  }
  return result.content;
}
