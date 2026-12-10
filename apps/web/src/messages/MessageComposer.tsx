import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';

import { useI18n } from '../i18n/index.js';
import { Button, InlineMessage, TextArea } from '../ui/index.js';
import {
  COMPOSER_WARNING_LENGTH,
  MESSAGE_BODY_MAX_LENGTH,
  messageBodyProblem,
  type FailureKey,
  type ReadOnlyReason,
} from './messaging-state.js';

const COARSE_POINTER = '(pointer: coarse)';

function coarsePointer(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia(COARSE_POINTER).matches;
}

/** Touch-first devices keep Enter as a newline; the Send button sends. */
export function useCoarsePointer(): boolean {
  const [coarse, setCoarse] = useState(coarsePointer);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') {
      return;
    }
    const media = window.matchMedia(COARSE_POINTER);
    const sync = () => setCoarse(media.matches);
    sync();
    media.addEventListener?.('change', sync);
    return () => media.removeEventListener?.('change', sync);
  }, []);
  return coarse;
}

export function ReadOnlyComposer({ reason }: { reason: ReadOnlyReason }) {
  const { t } = useI18n();
  if (reason === 'archived') {
    return (
      <InlineMessage title={t('messages.composer.readOnlyArchivedTitle')} tone="info">
        <p className="messages-text">{t('messages.composer.readOnlyArchived')}</p>
      </InlineMessage>
    );
  }
  if (reason === 'inactive') {
    return (
      <InlineMessage title={t('messages.composer.readOnlyInactiveTitle')} tone="info">
        <p className="messages-text">{t('messages.composer.readOnlyInactive')}</p>
      </InlineMessage>
    );
  }
  return (
    <InlineMessage title={t('messages.readOnly.title')} tone="info">
      <p className="messages-text">{t('messages.composer.readOnlyPermission')}</p>
    </InlineMessage>
  );
}

export function MessageComposer({
  compact = false,
  draft,
  error,
  onChange,
  onSend,
  sending,
}: {
  compact?: boolean;
  draft: string;
  error: FailureKey | null;
  onChange: (draft: string) => void;
  onSend: () => void;
  sending: boolean;
}) {
  const { t } = useI18n();
  const coarse = useCoarsePointer();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    const resize = () => {
      input.style.height = 'auto';
      // Include the border box; CSS bounds growth and keeps long drafts scrollable.
      input.style.height = `${input.scrollHeight + input.offsetHeight - input.clientHeight}px`;
    };
    resize();
    if (typeof ResizeObserver === 'undefined') return;
    // Observe width changes without feeding textarea height changes back into the observer.
    const parent = input.parentElement;
    let width = parent?.clientWidth;
    const widthObserver = new ResizeObserver(() => {
      if (parent && parent.clientWidth !== width) {
        width = parent.clientWidth;
        resize();
      }
    });
    if (parent) widthObserver.observe(parent);
    return () => widthObserver.disconnect();
  }, [draft]);
  const problem = messageBodyProblem(draft);
  const length = draft.trim().length;
  const baseHint = coarse ? t('messages.composer.hintTouch') : t('messages.composer.hintDesktop');
  const hint =
    length > COMPOSER_WARNING_LENGTH
      ? `${baseHint} ${t('messages.composer.counter', { max: MESSAGE_BODY_MAX_LENGTH, used: length })}`
      : baseHint;

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!problem && !sending) {
      onSend();
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>): void {
    if (event.key !== 'Enter' || event.shiftKey || coarse || event.nativeEvent.isComposing) {
      return;
    }
    event.preventDefault();
    if (!problem && !sending) {
      onSend();
    }
  }

  return (
    <form
      className={compact ? 'messages-composer messages-composer--compact' : 'messages-composer'}
      onSubmit={submit}
    >
      <TextArea
        ref={inputRef}
        error={
          problem === 'tooLong'
            ? t('messages.composer.tooLong', { max: MESSAGE_BODY_MAX_LENGTH })
            : undefined
        }
        hint={hint}
        label={t('messages.composer.label')}
        onChange={(event) => onChange(event.currentTarget.value)}
        onFocus={(event) => event.currentTarget.scrollIntoView?.({ block: 'nearest' })}
        onKeyDown={handleKeyDown}
        placeholder={compact ? t('messages.composer.label') : undefined}
        rows={compact ? 1 : 2}
        translate="no"
        value={draft}
      />
      {error ? (
        <InlineMessage announce title={t('messages.feedback.errorTitle')} tone="danger">
          <p className="messages-text">{t(error)}</p>
        </InlineMessage>
      ) : null}
      <div className="messages-composer__actions">
        <Button
          aria-label={compact ? t('messages.composer.send') : undefined}
          disabled={problem !== null}
          loading={sending}
          loadingLabel={t('messages.composer.sending')}
          title={compact ? t('messages.composer.send') : undefined}
          type="submit"
        >
          {compact ? (
            <svg
              className="messages-composer__send-icon"
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 4l17 8-17 8 4-8-4-8Zm4 8h13" />
            </svg>
          ) : (
            t('messages.composer.send')
          )}
        </Button>
      </div>
    </form>
  );
}
