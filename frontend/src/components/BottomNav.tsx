import { NavLink } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import type { TranslationKey } from '../i18n/translations';

const tabs: { to: string; icon: string; key: TranslationKey }[] = [
  { to: '/', icon: 'storefront', key: 'nav.market' },
  { to: '/orders', icon: 'local_shipping', key: 'nav.orders' },
  { to: '/sell/dashboard', icon: 'add_business', key: 'nav.sell' },
  { to: '/notifications', icon: 'notifications', key: 'nav.alerts' },
  { to: '/help', icon: 'help', key: 'nav.help' },
];

/** Mobile bottom navigation with active state and 48px touch targets. */
export function BottomNav() {
  const { t } = useLanguage();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface/95 backdrop-blur">
      <ul className="flex items-center justify-around px-1 pb-[env(safe-area-inset-bottom)]">
        {tabs.map((tab) => (
          <li key={tab.to}>
            <NavLink
              to={tab.to}
              end={tab.to === '/'}
              className={({ isActive }) =>
                [
                  'flex min-h-12 min-w-12 flex-col items-center justify-center gap-0.5 px-2 py-1 text-[11px] font-semibold transition-colors',
                  isActive ? 'text-primary' : 'text-muted hover:text-primary-dark',
                ].join(' ')
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className="material-symbols-outlined text-[24px]"
                    aria-hidden="true"
                    style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  >
                    {tab.icon}
                  </span>
                  <span>{t(tab.key)}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
