import { NavLink, Outlet } from 'react-router-dom';

const tabs = [
  { to: '/', label: 'Market' },
  { to: '/orders', label: 'Orders' },
  { to: '/sell/dashboard', label: 'Sell' },
  { to: '/notifications', label: 'Alerts' },
  { to: '/help', label: 'Help' },
];

/** Mobile shell: header + content + bottom navigation (owner: KEGNE). */
export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b border-line bg-surface px-4 py-3">
        <span className="font-display text-xl font-bold text-primary">AgroLink</span>
        <span className="rounded-full border border-line px-3 py-1 text-sm">EN | FR</span>
      </header>
      <main className="flex-1 pb-20">
        <Outlet />
      </main>
      <nav className="fixed inset-x-0 bottom-0 flex justify-around border-t border-line bg-surface">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.to === '/'}
            className={({ isActive }) =>
              `flex min-h-12 min-w-12 items-center px-2 text-sm ${isActive ? 'font-semibold text-primary' : 'text-muted'}`
            }
          >
            {t.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
