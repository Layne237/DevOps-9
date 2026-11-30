import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AuthService, RegisterResult, ResendResult, VerifyResult } from './auth.service';
import { ResendOtpDto, VerifyOtpDto } from './dto/otp.dto';
import { RegisterDto } from './dto/register.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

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
}
