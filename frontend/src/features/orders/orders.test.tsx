import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { MyOrdersPage, OrderConfirmationPage, PlaceOrderPage } from './pages';
import { RatingSheet } from './RatingSheet';

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    json: async () => body,
  } as unknown as Response;
}

const sellerId = '8b7c6d5e-4f3a-2b1c-0d9e-8f7a6b5c4d3e';
const productId = '0f8a9d4e-1c2b-4a6f-9e3d-7b5c1a2d3e4f';

function makeOrder(overrides: Record<string, unknown> = {}) {
  return {
    id: '3c2b1a09-8f7e-4d6c-b5a4-39281706f5e4',
    buyerId: '6f1c2b3a-4d5e-6f70-8192-a3b4c5d6e7f8',
    sellerId,
    productId,
    productName: 'Roma tomatoes',
    unit: 'bag',
    quantity: 3,
    unitPriceFcfa: 2500,
    totalFcfa: 7500,
    status: 'PENDING',
    fulfillment: 'PICKUP',
    pickupTown: 'Foumbot',
    createdAt: '2026-12-04T10:00:00.000Z',
    updatedAt: '2026-12-04T10:00:00.000Z',
    ...overrides,
  };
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

describe('MyOrdersPage', () => {
  it('lists active orders and moves one to the next status', async () => {
    const confirmed = makeOrder({ status: 'CONFIRMED' });
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ items: [makeOrder()], page: 1, limit: 100, total: 1 }))
      .mockResolvedValueOnce(jsonResponse(confirmed));

    render(
      <LanguageProvider initialLanguage="en">
        <MemoryRouter initialEntries={['/orders']}>
          <Routes>
            <Route path="/orders" element={<MyOrdersPage />} />
          </Routes>
        </MemoryRouter>
      </LanguageProvider>,
    );

    expect(await screen.findByText('Roma tomatoes')).toBeInTheDocument();
    expect(screen.getByText('Pending')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

    expect(await screen.findByText('Confirmed')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenLastCalledWith(
      '/api/orders/3c2b1a09-8f7e-4d6c-b5a4-39281706f5e4/status',
      expect.objectContaining({ method: 'PATCH' }),
    );
  });

  it('shows an empty state when there are no orders', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ items: [], page: 1, limit: 100, total: 0 }));

    render(
      <LanguageProvider initialLanguage="en">
        <MemoryRouter initialEntries={['/orders']}>
          <Routes>
            <Route path="/orders" element={<MyOrdersPage />} />
          </Routes>
        </MemoryRouter>
      </LanguageProvider>,
    );

    expect(await screen.findByText('No orders yet')).toBeInTheDocument();
  });
});

describe('PlaceOrderPage', () => {
  it('sends an order from a product snapshot and shows the confirmation', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(makeOrder({ quantity: 2, totalFcfa: 5000 }), 201));

    render(
      <LanguageProvider initialLanguage="en">
        <MemoryRouter
          initialEntries={[
            {
              pathname: `/orders/new/${productId}`,
              state: {
                product: {
                  id: productId,
                  sellerId,
                  crop: 'Roma tomatoes',
                  unit: 'bag',
                  priceFcfa: 2500,
                  town: 'Foumbot',
                },
              },
            },
          ]}
        >
          <Routes>
            <Route path="/orders/new/:productId" element={<PlaceOrderPage />} />
            <Route path="/orders/:id/confirmation" element={<OrderConfirmationPage />} />
          </Routes>
        </MemoryRouter>
      </LanguageProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity' }));
    expect(screen.getByText('5 000')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Send order' }));

    expect(await screen.findByText('Order sent')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/orders',
      expect.objectContaining({ method: 'POST' }),
    );
  });
});

describe('RatingSheet', () => {
  it('submits a star rating and comment', async () => {
    const onSubmit = vi.fn().mockResolvedValue({ id: 'review-1' });
    const onClose = vi.fn();

    render(
      <LanguageProvider initialLanguage="en">
        <RatingSheet orderId="order-1" onClose={onClose} onSubmit={onSubmit} />
      </LanguageProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: '4 / 5' }));
    fireEvent.change(screen.getByLabelText('Comment (optional)'), {
      target: { value: 'Great produce' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send rating' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(4, 'Great produce'));
    expect(await screen.findByText('Thanks for your rating!')).toBeInTheDocument();
  });

  it('posts the rating to the feedback service by default', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ id: 'review-2' }, 201));

    render(
      <LanguageProvider initialLanguage="en">
        <RatingSheet orderId="order-1" onClose={vi.fn()} />
      </LanguageProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: '5 / 5' }));
    fireEvent.click(screen.getByRole('button', { name: 'Send rating' }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/feedback/ratings');
    expect(JSON.parse((init as RequestInit).body as string)).toMatchObject({
      orderId: 'order-1',
      stars: 5,
    });
  });
});
