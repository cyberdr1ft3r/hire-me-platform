import { useEffect, useId, useRef, useState } from 'react';

import { LOCALE_METADATA, SUPPORTED_LOCALES, useI18n } from '../../i18n/index.js';
import './language-select.css';

/** A shared language disclosure for sign-in, public, and staff pages. */
export function LanguageSelect({ classPrefix = 'app-shell__language' }: { classPrefix?: string }) {
  const { locale, setLocale, t } = useI18n();
  const menuId = useId();
  const valueId = useId();
  const wrapper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: Event) {
      if (event.target instanceof Node && !wrapper.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [open]);

  function closeAndFocus() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <div
      className={classPrefix + ' hireme-language'}

      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.preventDefault();
          event.stopPropagation();
          closeAndFocus();
        }
      }}
      ref={wrapper}
    >
      <button
        aria-controls={open ? menuId : undefined}
        aria-describedby={valueId}
        aria-expanded={open}
        aria-label={t('shell.language.label')}
        className={classPrefix + '-trigger hireme-language__trigger'}
        onClick={() => setOpen(!open)}
        ref={trigger}
        type="button"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <circle cx="12" cy="12" r="9" />
          <ellipse cx="12" cy="12" rx="4" ry="9" />
          <path d="M3 12h18" />
        </svg>
        <span aria-hidden="true" className="hireme-language__value">
          {LOCALE_METADATA[locale].autonym}
        </span>
        <svg
          aria-hidden="true"
          className="hireme-language__chevron"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m4 6 4 4 4-4" />
        </svg>
      </button>
      <span className="sr-only" id={valueId} lang={locale}>
        {LOCALE_METADATA[locale].autonym}
      </span>
      {open ? (
        <ul className="hireme-language__panel" id={menuId}>
          {SUPPORTED_LOCALES.map((supported) => (
            <li key={supported}>
              <button
                aria-pressed={locale === supported}
                lang={supported}
                onClick={() => {
                  setLocale(supported);
                  closeAndFocus();
                }}
                type="button"
              >
                {LOCALE_METADATA[supported].autonym}
                {locale === supported ? (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m3.5 8 3 3 6-6" />
                  </svg>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
