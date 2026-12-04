import { useLanguage } from '../i18n/LanguageContext';
import type { Language } from '../i18n/translations';

const options: Language[] = ['en', 'fr'];

/** Segmented EN / FR switch (DESIGN.md section 7). Language is persisted in localStorage. */
export function LanguageToggle() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t('lang.switch')}
      className="flex h-12 items-center rounded-full bg-surface-container-high p-1"
    >
      {options.map((option) => {
        const selected = language === option;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={selected}
            onClick={() => setLanguage(option)}
            className={[
              'flex min-h-10 min-w-12 items-center justify-center rounded-full px-3 text-sm font-semibold transition-colors',
              selected
                ? 'bg-surface text-primary shadow-sm'
                : 'text-on-surface-variant hover:text-primary-dark',
            ].join(' ')}
          >
            {t(option === 'en' ? 'lang.en' : 'lang.fr')}
          </button>
        );
      })}
    </div>
  );
}
