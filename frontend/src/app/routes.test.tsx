import { fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { LanguageProvider } from '../i18n/LanguageContext';
import { routes } from './routes';

function renderAt(path: string) {
  render(
    <LanguageProvider initialLanguage="en">
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />
    </LanguageProvider>,
  );
}

beforeEach(() => {
  localStorage.clear();
});

describe('routes', () => {
  it.each([
    ['/', 'Marketplace'],
    ['/login', 'Log in'],
    ['/orders', 'My orders'],
    ['/admin', 'Admin dashboard'],
    ['/sell/scan', 'Scan my notebook'],
  ])('%s renders %s', (path, title) => {
    renderAt(path);
    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
  });

  it('shows the bottom navigation inside the app shell', () => {
    renderAt('/');
    expect(screen.getByRole('link', { name: 'Orders' })).toBeInTheDocument();
  });

  it('switches the shell to French from the header toggle', () => {
    renderAt('/');
    expect(screen.getByRole('link', { name: 'Orders' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'FR' }));

    expect(screen.getByRole('link', { name: 'Commandes' })).toBeInTheDocument();
  });
});
