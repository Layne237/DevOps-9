import { Outlet } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { LanguageToggle } from './LanguageToggle';

/** Mobile shell: header (brand + language) + content + bottom navigation (owner: KEGNE). */
export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-line bg-surface/90 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex h-16 max-w-md items-center justify-between px-4">
          <span className="font-display text-xl font-bold tracking-tight text-primary">
            AgroLink
          </span>
          <LanguageToggle />
        </div>
      </header>
      <main className="mx-auto w-full max-w-md flex-1 px-4 pb-24 pt-20">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}
