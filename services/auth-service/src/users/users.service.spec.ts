import { HttpException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from './users.service';

const created = new Date('2026-11-30T10:00:00Z');
const row = {
  id: 'u-1',
  phone: '+237670000401',
  fullName: 'Awa Ngono',
  role: 'SELLER',
  town: 'Bafoussam',
  language: 'FR',
  verified: true,
  status: 'ACTIVE',
  createdAt: created,
  updatedAt: created,
  passwordHash: 'must-never-leak',
};

async function errorOf(p: Promise<unknown>): Promise<[number, string]> {
  try {
    await p;
  } catch (e) {
    const err = e as HttpException;
    return [err.getStatus(), (err.getResponse() as { code: string }).code];
  }
  throw new Error('expected the promise to reject');
}

describe('UsersService', () => {
  let prisma: { user: Record<string, jest.Mock> };
  let service: UsersService;

  beforeEach(() => {
    prisma = {
      user: {
        findUnique: jest.fn().mockResolvedValue(row),
        update: jest.fn().mockImplementation(async ({ data }) => ({ ...row, ...data })),
      },
    };
    service = new UsersService(prisma as unknown as PrismaService);
  });

  it('getOwnProfile returns the profile without the password hash', async () => {
    const me = await service.getOwnProfile('u-1');
    expect(me).not.toHaveProperty('passwordHash');
    expect(me).toMatchObject({ id: 'u-1', phone: row.phone, verified: true, status: 'ACTIVE' });
    expect(prisma.user.findUnique.mock.calls[0][0].select.passwordHash).toBeUndefined();
  });

  it('getOwnProfile 404 when the user is gone', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    expect(await errorOf(service.getOwnProfile('u-1'))).toEqual([404, 'USER_NOT_FOUND']);
  });

  it('updateOwnProfile writes only the allowed fields that were sent', async () => {
    const me = await service.updateOwnProfile('u-1', { town: 'Dschang', language: 'EN' });
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'u-1' },
      data: { town: 'Dschang', language: 'EN' },
      select: expect.any(Object),
    });
    expect(me).toMatchObject({ town: 'Dschang', language: 'EN', fullName: 'Awa Ngono' });
    expect(me).not.toHaveProperty('passwordHash');
  });

  it('updateOwnProfile can change the full name', async () => {
    await service.updateOwnProfile('u-1', { fullName: 'Awa N.' });
    expect(prisma.user.update.mock.calls[0][0].data).toEqual({ fullName: 'Awa N.' });
  });

  it('updateOwnProfile 400 NOTHING_TO_UPDATE on an empty body', async () => {
    expect(await errorOf(service.updateOwnProfile('u-1', {}))).toEqual([400, 'NOTHING_TO_UPDATE']);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('getPublicProfile hides the phone number', async () => {
    const profile = await service.getPublicProfile('u-1');
    expect(profile).toEqual({
      id: 'u-1',
      fullName: 'Awa Ngono',
      role: 'SELLER',
      town: 'Bafoussam',
      memberSince: created,
    });
  });

  it('getPublicProfile 404 for an unknown id', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    expect(await errorOf(service.getPublicProfile('x'))).toEqual([404, 'USER_NOT_FOUND']);
  });
});
