import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthenticatedRequest, JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { OwnProfile, PublicProfile, UsersService } from './users.service';

const uuidPipe = new ParseUUIDPipe({
  exceptionFactory: () =>
    new BadRequestException({ code: 'VALIDATION_ERROR', message: 'id must be a UUID' }),
});

/**
 * FR-A03 — profiles. Every route needs a valid token of an active, verified user
 * (also enforced at the gateway: /api/users/* is protected).
 */
@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('me')
  me(@Req() req: AuthenticatedRequest): Promise<OwnProfile> {
    return this.users.getOwnProfile(req.user.userId);
  }

  @Patch('me')
  updateMe(@Req() req: AuthenticatedRequest, @Body() dto: UpdateProfileDto): Promise<OwnProfile> {
    return this.users.updateOwnProfile(req.user.userId, dto);
  }

  @Get(':id')
  publicProfile(@Param('id', uuidPipe) id: string): Promise<PublicProfile> {
    return this.users.getPublicProfile(id);
  }
}
