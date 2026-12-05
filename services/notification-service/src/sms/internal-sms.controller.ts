import { BadGatewayException, Body, Controller, HttpCode, Post } from '@nestjs/common';
import { IsString, Length, Matches } from 'class-validator';
import { SmsService } from './sms.service';

/** Cameroon numbers in E.164: +237 followed by 9 digits starting with 2 or 6. */
export const CAMEROON_PHONE = /^\+237[26]\d{8}$/;

export class SendSmsDto {
  @Matches(CAMEROON_PHONE, {
    message: 'phone must be a Cameroon number in E.164 format (+2376XXXXXXXX)',
  })
  phone!: string;

  @IsString()
  @Length(1, 480)
  message!: string;
}

/**
 * Called by other services (auth-service for OTP codes). NOT routed by the gateway,
 * so it is only reachable inside the Docker network.
 */
@Controller('internal')
export class InternalSmsController {
  constructor(private readonly sms: SmsService) {}

  @Post('sms')
  @HttpCode(202)
  async send(@Body() dto: SendSmsDto): Promise<{ status: 'SENT' }> {
    const status = await this.sms.deliver(dto.phone, dto.message);
    if (status === 'FAILED') {
      throw new BadGatewayException({ code: 'SMS_FAILED', message: 'The SMS provider failed' });
    }
    return { status };
  }
}
