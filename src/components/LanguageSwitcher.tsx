"use client";

import { useDictionary, useLanguage } from "@/context/LanguageContext";
import type { Locale } from "@/lib/i18n";

const OPTIONS = [
  { locale: "hu", label: "HU", testId: "lang-hu" },
  { locale: "en", label: "EN", testId: "lang-en" },
] as const satisfies ReadonlyArray<{
  locale: Locale;
  label: string;
  testId: string;
}>;

export default function LanguageSwitcher() {
  const { locale, setLocale } = useLanguage();
  const dictionary = useDictionary();
  const labels: Record<Locale, string> = {
    hu: dictionary.common.languageSwitcher.hu,
    en: dictionary.common.languageSwitcher.en,
  };

  return (
    <div
      aria-label={dictionary.common.languageSwitcher.label}
      className="lang-switcher"
      data-testid="lang-switcher"
      role="group"
    >
      {OPTIONS.map((option) => {
        const isActive = locale === option.locale;

        return (
          <button
            aria-label={labels[option.locale]}
            aria-pressed={isActive}
            className={isActive ? "is-active" : undefined}
            data-testid={option.testId}
            key={option.locale}
            lang={option.locale}
            onClick={() => setLocale(option.locale)}
            type="button"
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
