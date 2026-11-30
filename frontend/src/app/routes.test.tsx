import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { routes } from './routes';

function renderAt(path: string) {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />);
}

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
});
