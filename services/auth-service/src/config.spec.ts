import { checkProductionSecrets } from './config';

describe('checkProductionSecrets', () => {
  it('does nothing outside production', () => {
    expect(checkProductionSecrets({ NODE_ENV: 'development' })).toBeNull();
  });

  it('refuses to start in production without JWT_SECRET', () => {
    expect(() => checkProductionSecrets({ NODE_ENV: 'production' })).toThrow(
      'JWT_SECRET is required',
    );
  });

  it('warns on a placeholder or short secret', () => {
    expect(
      checkProductionSecrets({
        NODE_ENV: 'production',
        JWT_SECRET: 'change-me-in-staging-and-production',
      }),
    ).toContain('placeholder');
    expect(checkProductionSecrets({ NODE_ENV: 'production', JWT_SECRET: 'short' })).toContain(
      'placeholder',
    );
  });

  it('accepts a long random secret', () => {
    expect(
      checkProductionSecrets({ NODE_ENV: 'production', JWT_SECRET: 'x7'.repeat(24) }),
    ).toBeNull();
  });
});
