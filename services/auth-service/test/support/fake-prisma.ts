import { randomUUID } from 'node:crypto';

/**
 * In-memory stand-in for PrismaService used by e2e tests (no real database in CI).
 * Implements only the queries the auth-service uses; extend it when the service needs more.
 */
export interface FakeUser {
  id: string;
  phone: string;
  fullName: string;
  role: string;
  town: string;
  language: string;
  passwordHash: string;
  verified: boolean;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface FakeOtp {
  id: string;
  userId: string;
  codeHash: string;
  expiresAt: Date;
  attempts: number;
  consumedAt: Date | null;
  createdAt: Date;
}

export interface FakeRefreshToken {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
}

type Where = Record<string, unknown>;
type Data = Record<string, unknown>;

function matches(row: object, where: Where = {}): boolean {
  return Object.entries(where).every(([k, v]) => {
    const value = (row as Record<string, unknown>)[k];
    if (v && typeof v === 'object' && 'lt' in v)
      return (value as number) < (v as { lt: number }).lt;
    return value === v;
  });
}

function apply<T extends object>(row: T, data: Data): T {
  for (const [k, v] of Object.entries(data)) {
    const target = row as Record<string, unknown>;
    if (v && typeof v === 'object' && 'increment' in v) {
      target[k] = (target[k] as number) + (v as { increment: number }).increment;
    } else {
      target[k] = v;
    }
  }
  return row;
}

export class FakePrismaService {
  users: FakeUser[] = [];
  otps: FakeOtp[] = [];
  refreshTokens: FakeRefreshToken[] = [];

  async $connect(): Promise<void> {}
  async $disconnect(): Promise<void> {}
  async $transaction<T>(ops: Promise<T>[]): Promise<T[]> {
    return Promise.all(ops);
  }

  reset(): void {
    this.users = [];
    this.otps = [];
    this.refreshTokens = [];
  }

  user = {
    findUnique: async ({ where }: { where: Where }): Promise<FakeUser | null> =>
      this.users.find((u) => matches(u, where)) ?? null,
    create: async ({ data }: { data: Data }): Promise<FakeUser> => {
      if (this.users.some((u) => u.phone === data.phone)) {
        throw Object.assign(new Error('Unique constraint failed'), { code: 'P2002' });
      }
      const now = new Date();
      const user: FakeUser = {
        id: randomUUID(),
        language: 'FR',
        verified: false,
        status: 'ACTIVE',
        createdAt: now,
        updatedAt: now,
        ...(data as Partial<FakeUser>),
      } as FakeUser;
      this.users.push(user);
      return user;
    },
    update: async ({ where, data }: { where: Where; data: Data }): Promise<FakeUser> => {
      const user = this.users.find((u) => matches(u, where));
      if (!user) throw Object.assign(new Error('Record not found'), { code: 'P2025' });
      return apply(user, { ...data, updatedAt: new Date() });
    },
  };

  otpCode = {
    create: async ({ data }: { data: Data }): Promise<FakeOtp> => {
      const otp: FakeOtp = {
        id: randomUUID(),
        attempts: 0,
        consumedAt: null,
        createdAt: new Date(),
        ...(data as Partial<FakeOtp>),
      } as FakeOtp;
      this.otps.push(otp);
      return otp;
    },
    findFirst: async ({ where }: { where: Where }): Promise<FakeOtp | null> => {
      const rows = this.otps.filter((o) => matches(o, where));
      rows.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      return rows[0] ?? null;
    },
    update: async ({ where, data }: { where: Where; data: Data }): Promise<FakeOtp> => {
      const otp = this.otps.find((o) => matches(o, where));
      if (!otp) throw Object.assign(new Error('Record not found'), { code: 'P2025' });
      return apply(otp, data);
    },
    updateMany: async ({ where, data }: { where: Where; data: Data }) => {
      const rows = this.otps.filter((o) => matches(o, where));
      rows.forEach((o) => apply(o, data));
      return { count: rows.length };
    },
  };

  refreshToken = {
    create: async ({ data }: { data: Data }): Promise<FakeRefreshToken> => {
      const row: FakeRefreshToken = {
        id: randomUUID(),
        revokedAt: null,
        createdAt: new Date(),
        ...(data as Partial<FakeRefreshToken>),
      } as FakeRefreshToken;
      this.refreshTokens.push(row);
      return row;
    },
    findUnique: async ({ where, include }: { where: Where; include?: { user?: boolean } }) => {
      const row = this.refreshTokens.find((r) => matches(r, where));
      if (!row) return null;
      return include?.user ? { ...row, user: this.users.find((u) => u.id === row.userId)! } : row;
    },
    updateMany: async ({ where, data }: { where: Where; data: Data }) => {
      const rows = this.refreshTokens.filter((r) => matches(r, where));
      rows.forEach((r) => apply(r, data));
      return { count: rows.length };
    },
  };
}
