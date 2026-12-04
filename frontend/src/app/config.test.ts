import { API_BASE_URL, apiUrl, DEFAULT_API_BASE_URL, normalizeApiBaseUrl } from './config';

describe('API base URL', () => {
  it('defaults to /api when VITE_API_BASE_URL is not set', () => {
    expect(DEFAULT_API_BASE_URL).toBe('/api');
    expect(API_BASE_URL).toBe('/api');
    expect(normalizeApiBaseUrl(undefined)).toBe('/api');
    expect(normalizeApiBaseUrl('   ')).toBe('/api');
  });

  it('accepts an absolute URL and drops trailing slashes', () => {
    expect(normalizeApiBaseUrl(' https://api.example.test/api/ ')).toBe(
      'https://api.example.test/api',
    );
  });

  it('joins the base and the path with exactly one slash', () => {
    expect(apiUrl('/orders')).toBe('/api/orders');
    expect(apiUrl('orders/42', 'https://api.example.test/api')).toBe(
      'https://api.example.test/api/orders/42',
    );
  });
});
