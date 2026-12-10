import { fireEvent, screen } from '@testing-library/react';
import { expect } from 'vitest';

const languageLabels = { en: 'Language', fr: 'Langue' } as const;
const languageNames = { en: 'English', fr: 'Français' } as const;
type TestLocale = keyof typeof languageLabels;

export function switchUiLanguage(from: TestLocale, to: TestLocale) {
  const trigger = screen.getByRole('button', { name: languageLabels[from] });
  fireEvent.click(trigger);
  const option = screen.getByRole('button', { name: languageNames[to] });
  expect(option).toHaveAttribute('lang', to);
  fireEvent.click(option);
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
  expect(trigger).toHaveFocus();
  expect(document.documentElement.lang).toBe(to);
}

/** The language picker's announced autonym is not a content override. */
export function contentLanguageOverrides(): Element[] {
  const locale = document.documentElement.lang === 'fr' ? 'fr' : 'en';
  const trigger = screen.getByRole('button', { name: languageLabels[locale] });
  const descriptionId = trigger.getAttribute('aria-describedby');
  if (!descriptionId) throw new Error('The language picker must describe its current choice');
  const autonym = document.getElementById(descriptionId);
  expect(autonym).toHaveAttribute('lang', locale);
  expect(autonym).toHaveTextContent(languageNames[locale]);
  return [...document.body.querySelectorAll('[lang]')].filter((element) => element !== autonym);
}
