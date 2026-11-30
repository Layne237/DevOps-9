export const SERVICE_NAME = process.env.SERVICE_NAME ?? 'auth-service';
export const SERVICE_VERSION = process.env.SERVICE_VERSION ?? '0.1.0';
export const PORT = Number(process.env.PORT ?? 3001);

// FR-A01 registration / OTP
export const OTP_TTL_SECONDS = Number(process.env.OTP_TTL_SECONDS ?? 300);
export const OTP_MAX_ATTEMPTS = Number(process.env.OTP_MAX_ATTEMPTS ?? 5);
export const OTP_RESEND_COOLDOWN_SECONDS = Number(process.env.OTP_RESEND_COOLDOWN_SECONDS ?? 60);
export const BCRYPT_ROUNDS = Number(process.env.BCRYPT_ROUNDS ?? 10);
