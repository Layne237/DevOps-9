export const SERVICE_NAME = process.env.SERVICE_NAME ?? 'auth-service';
export const SERVICE_VERSION = process.env.SERVICE_VERSION ?? '0.1.0';
export const PORT = Number(process.env.PORT ?? 3001);

// FR-A01 registration / OTP
export const OTP_TTL_SECONDS = Number(process.env.OTP_TTL_SECONDS ?? 300);
export const OTP_MAX_ATTEMPTS = Number(process.env.OTP_MAX_ATTEMPTS ?? 5);
export const OTP_RESEND_COOLDOWN_SECONDS = Number(process.env.OTP_RESEND_COOLDOWN_SECONDS ?? 60);
export const BCRYPT_ROUNDS = Number(process.env.BCRYPT_ROUNDS ?? 10);

// FR-A02 login / JWT
const DEV_JWT_SECRET = 'dev-only-insecure-secret';
export const JWT_SECRET = process.env.JWT_SECRET || DEV_JWT_SECRET;
export const JWT_ACCESS_TTL_SECONDS = Number(process.env.JWT_ACCESS_TTL_SECONDS ?? 900);
export const REFRESH_TOKEN_TTL_DAYS = Number(process.env.REFRESH_TOKEN_TTL_DAYS ?? 30);

/**
 * Production checks for the JWT secret: refuse to start without one, and warn loudly when it is a
 * placeholder or too short (the local docker compose stack still uses the placeholder).
 * Returns the warning, if any, so main.ts can log it.
 */
export function checkProductionSecrets(env: NodeJS.ProcessEnv = process.env): string | null {
  if (env.NODE_ENV !== 'production') return null;
  const secret = env.JWT_SECRET ?? '';
  if (!secret) throw new Error('JWT_SECRET is required in production');
  if (secret.length < 32 || secret.startsWith('change-me') || secret === DEV_JWT_SECRET) {
    return 'JWT_SECRET is a placeholder or shorter than 32 characters: set a random value';
  }
  return null;
}
