import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { SellerDashboardPage } from './pages';

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    json: async () => body,
  } as unknown as Response;
}

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('SellerDashboardPage', () => {
  it('renders the seller totals and recent orders', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        totalOrders: 4,
        activeOrders: 2,
        pendingOrders: 1,
        deliveredOrders: 2,
        cancelledOrders: 0,
        revenueFcfa: 15000,
        recentOrders: [
          {
            id: '3c2b1a09-8f7e-4d6c-b5a4-39281706f5e4',
            productName: 'Roma tomatoes',
            totalFcfa: 7500,
            status: 'DELIVERED',
            createdAt: '2026-12-04T10:00:00.000Z',
          },
        ],
      }),
    );

    render(
      <LanguageProvider initialLanguage="en">
        <MemoryRouter initialEntries={['/sell/dashboard']}>
          <Routes>
            <Route path="/sell/dashboard" element={<SellerDashboardPage />} />
          </Routes>
        </MemoryRouter>
      </LanguageProvider>,
    );

    expect(await screen.findByText('Seller dashboard')).toBeInTheDocument();
    expect(screen.getByText('15 000')).toBeInTheDocument();
    expect(screen.getByText('Roma tomatoes')).toBeInTheDocument();
    expect(screen.getByText('Delivered')).toBeInTheDocument();
  });
});
