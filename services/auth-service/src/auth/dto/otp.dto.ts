import { Transform } from 'class-transformer';
import { Matches } from 'class-validator';
import { CAMEROON_PHONE, PHONE_MESSAGE } from './register.dto';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class VerifyOtpDto {
  @Transform(trim)
  @Matches(CAMEROON_PHONE, { message: PHONE_MESSAGE })
  phone!: string;

  @Transform(trim)
  @Matches(/^\d{6}$/, { message: 'code must be 6 digits' })
  code!: string;
}

export class ResendOtpDto {
  @Transform(trim)
  @Matches(CAMEROON_PHONE, { message: PHONE_MESSAGE })
  phone!: string;
}
