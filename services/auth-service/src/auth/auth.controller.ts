import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { AuthService, RegisterResult, ResendResult, VerifyResult } from './auth.service';
import { LoginDto, RefreshTokenDto } from './dto/login.dto';
import { ResendOtpDto, VerifyOtpDto } from './dto/otp.dto';
import { RegisterDto } from './dto/register.dto';
import { AuthenticatedRequest, JwtAuthGuard } from './guards/jwt-auth.guard';
import { LoginResult, SessionService } from './session.service';
import { AuthUser, TokenPair } from './tokens/token.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly sessions: SessionService,
  ) {}

  /** FR-A01 — sign up as SELLER or BUYER; an OTP is sent by SMS. */
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  register(@Body() dto: RegisterDto): Promise<RegisterResult> {
    return this.auth.register(dto);
  }

  /** FR-A01 — confirm the phone number with the 6-digit code. */
  @Post('otp/verify')
  @HttpCode(HttpStatus.OK)
  verifyOtp(@Body() dto: VerifyOtpDto): Promise<VerifyResult> {
    return this.auth.verifyOtp(dto);
  }

  /** FR-A01 — send a new code (once every 60 s at most). */
  @Post('otp/resend')
  @HttpCode(HttpStatus.OK)
  resendOtp(@Body() dto: ResendOtpDto): Promise<ResendResult> {
    return this.auth.resendOtp(dto);
  }

  /** FR-A02 — phone + password → access JWT + refresh token. */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto): Promise<LoginResult> {
    return this.sessions.login(dto);
  }

  /** FR-A02 — new token pair; the refresh token is rotated. */
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  refresh(@Body() dto: RefreshTokenDto): Promise<TokenPair> {
    return this.sessions.refresh(dto.refreshToken);
  }

  /** FR-A02 — revoke a refresh token (log out this device). */
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  logout(@Body() dto: RefreshTokenDto): Promise<void> {
    return this.sessions.logout(dto.refreshToken);
  }

  /**
   * FR-A02 — checks the access token. Used by the gateway (`auth_request`): 200 + `X-User-*`
   * headers when valid, 401 otherwise.
   */
  @Get('verify')
  @UseGuards(JwtAuthGuard)
  verify(@Req() req: AuthenticatedRequest, @Res({ passthrough: true }) res: Response): AuthUser {
    res.setHeader('X-User-Id', req.user.userId);
    res.setHeader('X-User-Role', req.user.role);
    res.setHeader('X-User-Phone', req.user.phone);
    return req.user;
  }
}
