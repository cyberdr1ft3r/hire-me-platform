import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { ConversationDetail, ConversationSummary, MessageView } from '@hire-me/contracts';

import { useI18n } from '../../i18n/index.js';
import { MessageComposer, ReadOnlyComposer } from '../../messages/MessageComposer.js';
import {
  getConversation,
  listConversationMessages,
  listConversations,
  markConversationRead,
  sendConversationMessage,
} from '../../messages/messages-api.js';
import { resolveMessagingAccess } from '../../messages/messaging-access.js';
import {
  composerReadOnlyReason,
  conversationName,
  formatUnreadBadge,
  isOwnMessage,
  mergeMessages,
  messageBodyProblem,
  messagingFailureKey,
  newClientMessageId,
  type FailureKey,
} from '../../messages/messaging-state.js';
import { useAliveRef, useVisibleInterval } from '../../messages/polling.js';
import { conversationDeepLink } from '../../navigation/record-deep-links.js';
import { Button } from '../Button.js';
import type { useNotificationSound } from './notification-sound.js';
import { journalMaxLength, requestJournal } from './staff-journal-api.js';

import './staff-dock.css';

type Tool = 'journal' | 'messages' | 'chooser';

interface StaffDockProps {
  accessToken: string;
  actorUserId: string;
  permissions: readonly string[];
  unreadCount: number;
  sound?: Pick<ReturnType<typeof useNotificationSound>, 'enabled' | 'toggle'>;
  inFullInbox?: boolean;
  refreshUnread: () => void;
  onNavigate: (path: string) => void;
}

function DockIcon({ tool }: { tool: Tool }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {tool === 'journal' ? (
        <>
          <path d="M5 5a2 2 0 0 1 2-2h12v18H7a2 2 0 1 1 0-4h12M5 5v14" />
          <path d="M9 7h6m-6 4h5" />
        </>
      ) : tool === 'messages' ? (
        <path d="M20 11.5a7 7 0 0 1-7 7H5l1.8-3.6A7 7 0 1 1 20 11.5ZM9 11.5h6" />
      ) : (
        <path d="M4 8h16v11H4zm4 0V5h8v3M4 13h16m-10 0v2h4v-2" />
      )}
    </svg>
  );
}

function DockBadge({ count }: { count: number }) {
  const { t } = useI18n();
  return count > 0 ? (
    <span
      role="img"
      className="staff-dock__badge"
      aria-label={t('messages.unreadBadge', { count })}
    >
      {formatUnreadBadge(count)}
    </span>
  ) : null;
}

type ToolPanelProps = {
  id: string;
  open: boolean;
  title: string;
  description?: string;
  thread?: { name: string; back: () => void; expand: () => void; navigationDisabled: boolean };
  footer?: ReactNode;
  children: ReactNode;
  onClose: () => void;
  kind: Tool;
};

/** A non-modal utility window: the page stays usable and a hidden tool retains its draft. */
function ToolPanel({
  id,
  open,
  title,
  description,
  thread,
  footer,
  children,
  onClose,
  kind,
}: ToolPanelProps) {
  const { t } = useI18n();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (open) heading.current?.focus({ preventScroll: true });
  }, [open, thread?.name]);

  return (
    <section
      aria-label={thread ? title : undefined}
      aria-labelledby={thread ? undefined : id + '-title'}
      aria-describedby={description ? id + '-description' : undefined}
      className="staff-tool"
      data-thread={thread ? '' : undefined}
      data-tool={kind}
      hidden={!open}
      id={id}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !event.defaultPrevented) {
          event.preventDefault();
          event.stopPropagation();
          onClose();
        }
      }}
      role="dialog"
    >
      <header className="staff-tool__header">
        <div className="staff-tool__heading">
          {thread ? (
            <button
              type="button"
              className="staff-tool__close"
              aria-label={t('messages.actions.back')}
              title={t('messages.actions.back')}
              disabled={thread.navigationDisabled}
              onClick={thread.back}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m14 6-6 6 6 6" />
              </svg>
            </button>
          ) : (
            <span className="staff-tool__glyph">
              <DockIcon tool={kind} />
            </span>
          )}
          <div>
            <h2 id={id + '-title'} ref={heading} tabIndex={-1}>
              {thread?.name ?? title}
            </h2>
            {description ? <p id={id + '-description'}>{description}</p> : null}
          </div>
        </div>
        <div className="staff-tool__header-actions">
          {thread ? (
            <button
              type="button"
              className="staff-tool__close"
              aria-label={t('staffDock.fullInbox')}
              title={t('staffDock.fullInbox')}
              disabled={thread.navigationDisabled}
              onClick={thread.expand}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 5h5v5m0-5-7 7m5 1v6H5V7h6" />
              </svg>
            </button>
          ) : null}
          <button
            className="staff-tool__close"
            aria-label={t('common.actions.close')}
            onClick={onClose}
            type="button"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
      </header>
      <div className="staff-tool__body">{children}</div>
      {footer ? <footer className="staff-tool__bottom">{footer}</footer> : null}
    </section>
  );
}

function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
}

const narrowDock = '(max-width: 48rem)';

export function StaffDock(props: StaffDockProps) {
  const { t } = useI18n();
  const id = useId();
  const journalTrigger = useRef<HTMLButtonElement>(null);
  const messagesTrigger = useRef<HTMLButtonElement>(null);
  const chooserTrigger = useRef<HTMLButtonElement>(null);
  const [tool, setTool] = useState<Tool | null>(null);
  const [visited, setVisited] = useState({ journal: false, messages: false });
  const [narrow, setNarrow] = useState(() => globalThis.matchMedia?.(narrowDock).matches ?? false);
  useEffect(() => {
    const query = globalThis.matchMedia?.(narrowDock);
    if (!query) return;
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const access = resolveMessagingAccess(props.permissions);
  const showMessages = access.view && !props.inFullInbox;
  useEffect(() => {
    if (!showMessages) setTool((current) => (current === 'messages' ? null : current));
    if (!access.view)
      setVisited((current) => (current.messages ? { ...current, messages: false } : current));
  }, [showMessages, access.view]);
  function close() {
    setTool(null);
    const trigger = narrow
      ? chooserTrigger
      : tool === 'messages'
        ? messagesTrigger
        : journalTrigger;
    trigger.current?.focus({ preventScroll: true });
  }
  function toggle(target: Tool) {
    if (target === tool || (target === 'chooser' && tool)) {
      close();
      return;
    }
    if (target !== 'chooser') setVisited((current) => ({ ...current, [target]: true }));
    setTool(target);
  }
  const currentId = tool && (tool !== 'messages' || showMessages) ? id + '-' + tool : undefined;

  return (
    <div className="staff-dock" role="group" aria-label={t('staffDock.title')}>
      {narrow ? (
        <button
          aria-haspopup="dialog"
          aria-expanded={Boolean(currentId)}
          aria-controls={currentId}
          onClick={() => toggle('chooser')}
          ref={chooserTrigger}
          type="button"
        >
          <DockIcon tool="chooser" /> {t('staffDock.title')}{' '}
          {showMessages && <DockBadge count={props.unreadCount} />}
        </button>
      ) : (
        <>
          <button
            aria-haspopup="dialog"
            aria-expanded={tool === 'journal'}
            aria-controls={visited.journal ? id + '-journal' : undefined}
            onClick={() => toggle('journal')}
            ref={journalTrigger}
            type="button"
          >
            <DockIcon tool="journal" /> {t('staffDock.journal')}
          </button>
          {showMessages && (
            <button
              aria-haspopup="dialog"
              aria-expanded={tool === 'messages'}
              aria-controls={visited.messages ? id + '-messages' : undefined}
              onClick={() => toggle('messages')}
              ref={messagesTrigger}
              type="button"
            >
              <DockIcon tool="messages" /> {t('navigation.destinations.messages')}{' '}
              <DockBadge count={props.unreadCount} />
            </button>
          )}
        </>
      )}
      {tool === 'chooser' && (
        <ToolPanel
          id={id + '-chooser'}
          kind="chooser"
          open
          title={t('staffDock.title')}
          onClose={close}
        >
          <div className="staff-tool__choices">
            <Button variant="secondary" onClick={() => toggle('journal')}>
              <DockIcon tool="journal" /> {t('staffDock.journal')}
            </Button>
            {showMessages && (
              <Button variant="secondary" onClick={() => toggle('messages')}>
                <DockIcon tool="messages" /> {t('navigation.destinations.messages')}{' '}
                <DockBadge count={props.unreadCount} />
              </Button>
            )}
          </div>
        </ToolPanel>
      )}
      {visited.journal && (
        <JournalPanel
          accessToken={props.accessToken}
          close={close}
          open={tool === 'journal'}
          id={id + '-journal'}
        />
      )}
      {visited.messages && access.view && (
        <InboxPanel
          {...props}
          canReply={access.create}
          close={close}
          open={tool === 'messages' && showMessages}
          id={id + '-messages'}
        />
      )}
    </div>
  );
}

function JournalPanel({
  accessToken,
  close,
  id,
  open: panelOpen,
}: {
  accessToken: string;
  close: () => void;
  id: string;
  open: boolean;
}) {
  const { t } = useI18n();
  const alive = useAliveRef();
  const editorId = useId();
  const [saved, setSaved] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    requestJournal(accessToken, { signal: controller.signal })
      .then(
        (content) => {
          if (controller.signal.aborted) return;
          setSaved(content);
          setDraft(content);
        },
        () => {
          if (!controller.signal.aborted) setFailure(true);
        },
      )
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [accessToken, attempt]);
  const dirty = saved !== null && saved !== draft;
  useUnsavedWarning(dirty);

  async function save() {
    if (!dirty || saving) return;
    setSaving(true);
    setFailure(false);
    setSavedNotice(false);
    try {
      const content = await requestJournal(accessToken, { content: draft });
      if (!alive.current) return;
      setSaved(content);
      setSavedNotice(true);
    } catch {
      if (alive.current) setFailure(true);
    } finally {
      if (alive.current) setSaving(false);
    }
  }

  return (
    <ToolPanel
      id={id}
      kind="journal"
      open={panelOpen}
      description={t('staffDock.privateNote')}
      footer={
        saved === null ? null : (
          <div className="staff-tool__footer">
            <span role="status">{savedNotice ? t('staffDock.saved') : ''}</span>
            <Button disabled={!dirty || saving} onClick={() => void save()}>
              {t('staffDock.save')}
            </Button>
          </div>
        )
      }
      onClose={close}
      title={t('staffDock.journal')}
    >
      {loading ? (
        <p className="staff-tool__muted" role="status">
          {t('staffDock.loading')}
        </p>
      ) : null}
      {failure && (
        <p className="staff-tool__error" role="alert">
          {t(saved === null ? 'staffDock.loadFailed' : 'staffDock.saveFailed')}
        </p>
      )}
      {failure && saved === null && (
        <Button
          variant="secondary"
          onClick={() => {
            setLoading(true);
            setFailure(false);
            setAttempt((last) => last + 1);
          }}
        >
          {t('staffDock.retry')}
        </Button>
      )}
      {saved !== null && (
        <div className="staff-tool__journal">
          <label htmlFor={editorId}>{t('staffDock.yourNotes')}</label>
          <textarea
            id={editorId}
            maxLength={journalMaxLength}
            onChange={(event) => {
              setDraft(event.target.value);
              setSavedNotice(false);
            }}
            placeholder={t('staffDock.noteHint')}
            readOnly={saving}
            value={draft}
          />
        </div>
      )}
    </ToolPanel>
  );
}

function InboxPanel({
  accessToken,
  actorUserId,
  canReply,
  close,
  onNavigate,
  id,
  open: panelOpen,
  refreshUnread,
  sound,
}: StaffDockProps & { canReply: boolean; close: () => void; id: string; open: boolean }) {
  const { t } = useI18n();
  const alive = useAliveRef();
  const [threads, setThreads] = useState<ConversationSummary[] | null>(null);
  const [failure, setFailure] = useState(false);
  const [selected, setSelected] = useState<ConversationSummary | null>(null);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const clientMessageId = useRef<string | null>(null);
  const dirty = draft.length > 0;
  useUnsavedWarning(dirty);
  const [loadRequest, setLoadRequest] = useState(0);
  const [threadRequest, setThreadRequest] = useState(0);
  const [detail, setDetail] = useState<ConversationDetail | null>(null);
  const [history, setHistory] = useState<MessageView[]>([]);
  const [sendError, setSendError] = useState<FailureKey | null>(null);
  const [threadFailure, setThreadFailure] = useState(false);
  const [limitsHistory, setLimitsHistory] = useState(false);
  const viewed = useRef(0);
  const selectedId = useRef<string | null>(null);
  const generation = useRef(0);
  const historyEnd = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const followLatest = useRef(true);
  useLayoutEffect(() => {
    const log = logRef.current;
    if (panelOpen && log && followLatest.current) log.scrollTop = log.scrollHeight;
  }, [history, panelOpen]);
  const listHeading = useRef<HTMLHeadingElement>(null);
  const changingView = useRef(false);
  useEffect(() => {
    if (!panelOpen || !changingView.current) return;
    changingView.current = false;
    if (!selected) listHeading.current?.focus({ preventScroll: true });
  }, [panelOpen, selected]);

  useEffect(() => {
    if (selected || !panelOpen) return;
    let drop = false;
    listConversations(accessToken, { filter: 'all' }).then(
      ({ conversations }) => {
        if (!drop) setThreads(conversations.slice(0, 8));
      },
      () => {
        if (!drop) setFailure(true);
      },
    );
    return () => {
      drop = true;
    };
  }, [accessToken, loadRequest, panelOpen, selected]);

  useEffect(() => {
    if (!selected) return;
    let drop = false;
    Promise.all([
      getConversation(accessToken, selected.id),
      listConversationMessages(accessToken, selected.id, { limit: 20 }),
    ]).then(
      ([record, list]) => {
        if (drop) return;
        setDetail(record.conversation);
        setHistory(mergeMessages([], list.messages));
        setLimitsHistory(list.hasMore);
      },
      () => {
        if (!drop) setThreadFailure(true);
      },
    );
    return () => {
      drop = true;
    };
  }, [accessToken, selected, threadRequest]);

  const lastSequence = history.at(-1)?.sequence ?? 0;
  useEffect(() => {
    if (!panelOpen || !detail || lastSequence <= Math.max(viewed.current, detail.lastReadSequence))
      return;
    const end = historyEnd.current;
    if (!end || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting) || document.visibilityState !== 'visible')
        return;
      if (viewed.current >= lastSequence) return;
      viewed.current = lastSequence;
      void markConversationRead(accessToken, detail.id, lastSequence)
        .then(() => {
          if (alive.current) refreshUnread();
        })
        .catch(() => {
          if (viewed.current === lastSequence) viewed.current = 0;
        });
    });
    observer.observe(end);
    return () => observer.disconnect();
  }, [accessToken, alive, detail, lastSequence, panelOpen, refreshUnread]);

  const readOnly = detail ? composerReadOnlyReason(detail, canReply) : null;
  async function send() {
    if (!detail || sending || readOnly || messageBodyProblem(draft)) return;
    generation.current += 1;
    const clientId = clientMessageId.current ?? newClientMessageId();
    clientMessageId.current = clientId;
    setSending(true);
    setSendError(null);
    try {
      const response = await sendConversationMessage(accessToken, detail.id, {
        body: draft.trim(),
        clientMessageId: clientId,
      });
      if (!alive.current) return;
      clientMessageId.current = null;
      followLatest.current = true;
      setHistory((current) => mergeMessages(current, [response.message]));
      setDraft('');
      refreshUnread();
    } catch (error) {
      if (alive.current) setSendError(messagingFailureKey(error));
    } finally {
      if (alive.current) setSending(false);
    }
  }

  useVisibleInterval(
    () => {
      if (!detail || sending) return;
      const conversationId = detail.id;
      const requestGeneration = generation.current;
      void listConversationMessages(accessToken, conversationId, { limit: 20 })
        .then((response) => {
          if (
            alive.current &&
            selectedId.current === conversationId &&
            requestGeneration === generation.current
          ) {
            setHistory(mergeMessages([], response.messages));
            setLimitsHistory(response.hasMore);
          }
        })
        .catch(() => undefined);
    },
    15000,
    { enabled: panelOpen && detail !== null },
  );

  function open(conversation: ConversationSummary | null) {
    changingView.current = true;
    followLatest.current = true;
    selectedId.current = conversation?.id ?? null;
    generation.current += 1;
    setSelected(conversation);
    setDetail(null);
    setHistory([]);
    setFailure(false);
    setThreadFailure(false);
    setLimitsHistory(false);
    setSendError(null);
    viewed.current = 0;
  }

  return (
    <ToolPanel
      id={id}
      kind="messages"
      open={panelOpen}
      description={selected ? undefined : t('staffDock.inboxHint')}
      thread={
        selected
          ? {
              name: conversationName(selected) || t('staffDock.conversation'),
              back: () => open(null),
              expand: () => {
                close();
                onNavigate(conversationDeepLink(selected.id));
              },
              navigationDisabled: dirty || sending,
            }
          : undefined
      }
      footer={
        selected ? null : (
          <div className="staff-tool__footer">
            {sound && (
              <Button
                variant="quiet"
                size="compact"
                aria-pressed={sound.enabled}
                onClick={sound.toggle}
              >
                {t(sound.enabled ? 'notificationCenter.soundOn' : 'notificationCenter.soundOff')}
              </Button>
            )}
            <Button
              disabled={dirty || sending}
              variant="secondary"
              onClick={() => {
                close();
                onNavigate('/messages');
              }}
            >
              {t('staffDock.fullInbox')}
            </Button>
          </div>
        )
      }
      onClose={close}
      title={t('navigation.destinations.messages')}
    >
      {selected === null ? (
        <>
          <h3 className="staff-tool__eyebrow" ref={listHeading} tabIndex={-1}>
            {t('staffDock.recent')}
          </h3>
          {failure ? (
            <>
              <p role="alert" className="staff-tool__error">
                {t('staffDock.loadFailed')}
              </p>
              <Button
                variant="secondary"
                onClick={() => {
                  setFailure(false);
                  setLoadRequest((current) => current + 1);
                }}
              >
                {t('staffDock.retry')}
              </Button>
            </>
          ) : threads === null ? (
            <p role="status" className="staff-tool__muted">
              {t('staffDock.loading')}
            </p>
          ) : threads.length === 0 ? (
            <p className="staff-tool__muted">{t('staffDock.emptyInbox')}</p>
          ) : (
            <ul className="staff-tool__threads">
              {threads.map((thread) => {
                const name = conversationName(thread) || t('staffDock.conversation');
                const initials = name
                  .trim()
                  .split(/\s+/u)
                  .slice(0, 2)
                  .map((word) => Array.from(word)[0])
                  .join('')
                  .toUpperCase();
                return (
                  <li key={thread.id}>
                    <button onClick={() => open(thread)} type="button">
                      <span className="staff-tool__avatar" aria-hidden="true">
                        {initials}
                      </span>
                      <span className="staff-tool__thread-copy">
                        <strong>{name}</strong>
                      </span>
                      <DockBadge count={thread.unreadCount} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      ) : (
        <section className="staff-tool__conversation">
          {threadFailure ? (
            <>
              <p role="alert" className="staff-tool__error">
                {t('staffDock.loadFailed')}
              </p>
              <Button
                variant="secondary"
                onClick={() => {
                  setThreadFailure(false);
                  setThreadRequest((current) => current + 1);
                }}
              >
                {t('staffDock.retry')}
              </Button>
            </>
          ) : detail === null ? (
            <p role="status" className="staff-tool__muted">
              {t('staffDock.loading')}
            </p>
          ) : (
            <>
              {limitsHistory && <p className="staff-tool__muted">{t('staffDock.latestOnly')}</p>}
              <div
                className="staff-tool__history"
                ref={logRef}
                onScroll={(event) => {
                  const log = event.currentTarget;
                  followLatest.current = log.scrollHeight - log.clientHeight - log.scrollTop < 16;
                }}
                role="log"
                aria-label={t('messages.conversation.logLabel')}
              >
                {history.length === 0 && (
                  <p className="staff-tool__muted">{t('messages.conversation.emptyTitle')}</p>
                )}
                {history.map((entry) => (
                  <div
                    className="staff-tool__message"
                    data-own={isOwnMessage(entry, actorUserId)}
                    key={entry.id}
                  >
                    <strong className={detail.type === 'GROUP' ? undefined : 'sr-only'}>
                      {isOwnMessage(entry, actorUserId)
                        ? t('messages.conversation.you')
                        : entry.author.displayName}
                    </strong>
                    <p>{entry.withdrawn ? t('messages.conversation.withdrawn') : entry.body}</p>
                  </div>
                ))}
                <div ref={historyEnd} className="staff-tool__history-end" aria-hidden="true" />
              </div>
              {readOnly ? (
                <ReadOnlyComposer reason={readOnly} />
              ) : (
                <MessageComposer
                  compact
                  draft={draft}
                  error={sendError}
                  onChange={(value) => {
                    setDraft(value);
                    clientMessageId.current = null;
                  }}
                  onSend={() => void send()}
                  sending={sending}
                />
              )}
            </>
          )}
        </section>
      )}
    </ToolPanel>
  );
}
