import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

/** What the owner sees about themselves. Never includes passwordHash. */
export interface OwnProfile {
  id: string;
  phone: string;
  fullName: string;
  role: string;
  town: string;
  language: string;
  verified: boolean;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

/** What any signed-in user may see about another user (no phone number). */
export interface PublicProfile {
  id: string;
  fullName: string;
  role: string;
  town: string;
  memberSince: Date;
}

const OWN_FIELDS = {
  id: true,
  phone: true,
  fullName: true,
  role: true,
  town: true,
  language: true,
  verified: true,
  status: true,
  createdAt: true,
  updatedAt: true,
} as const;

const USER_NOT_FOUND = { code: 'USER_NOT_FOUND', message: 'User not found' };

/** FR-A03: read and update profiles. */
@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getOwnProfile(userId: string): Promise<OwnProfile> {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: OWN_FIELDS });
    if (!user) throw new NotFoundException(USER_NOT_FOUND);
    return pick(user);
  }

  async updateOwnProfile(userId: string, dto: UpdateProfileDto): Promise<OwnProfile> {
    const data: UpdateProfileDto = {};
    if (dto.fullName !== undefined) data.fullName = dto.fullName;
    if (dto.town !== undefined) data.town = dto.town;
    if (dto.language !== undefined) data.language = dto.language;
    if (Object.keys(data).length === 0) {
      throw new BadRequestException({
        code: 'NOTHING_TO_UPDATE',
        message: 'Send at least one of: fullName, town, language',
      });
    }
    // TODO: publish a `user.updated` event if another service needs profile changes (not in docs/events.md yet).
    const user = await this.prisma.user.update({ where: { id: userId }, data, select: OWN_FIELDS });
    return pick(user);
  }

  async getPublicProfile(id: string): Promise<PublicProfile> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, fullName: true, role: true, town: true, createdAt: true },
    });
    if (!user) throw new NotFoundException(USER_NOT_FOUND);
    return {
      id: user.id,
      fullName: user.fullName,
      role: user.role,
      town: user.town,
      memberSince: user.createdAt,
    };
  }
}

/** Copies only the own-profile fields (the in-memory test double ignores `select`). */
function pick(user: OwnProfile): OwnProfile {
  return {
    id: user.id,
    phone: user.phone,
    fullName: user.fullName,
    role: user.role,
    town: user.town,
    language: user.language,
    verified: user.verified,
    status: user.status,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}
