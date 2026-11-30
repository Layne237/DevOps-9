import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, Length, Matches, MaxLength, MinLength } from 'class-validator';

/** Cameroon numbers in E.164: +237 followed by 9 digits starting with 2 or 6. */
export const CAMEROON_PHONE = /^\+237[26]\d{8}$/;
export const PHONE_MESSAGE = 'phone must be a Cameroon number in E.164 format (+2376XXXXXXXX)';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const upper = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toUpperCase() : value;

/** Roles a user can pick at sign-up. ADMIN accounts are never self-registered. */
export const SELF_REGISTER_ROLES = ['SELLER', 'BUYER'] as const;
export type SelfRegisterRole = (typeof SELF_REGISTER_ROLES)[number];

export class RegisterDto {
  @Transform(trim)
  @Matches(CAMEROON_PHONE, { message: PHONE_MESSAGE })
  phone!: string;

  @Transform(trim)
  @IsString()
  @Length(2, 100)
  fullName!: string;

  @Transform(upper)
  @IsIn(SELF_REGISTER_ROLES, { message: 'role must be SELLER or BUYER' })
  role!: SelfRegisterRole;

  @Transform(trim)
  @IsString()
  @Length(2, 80)
  town!: string;

  @IsString()
  @MinLength(8)
  // bcrypt only uses the first 72 bytes
  @MaxLength(72)
  password!: string;

  @IsOptional()
  @Transform(upper)
  @IsIn(['EN', 'FR'], { message: 'language must be EN or FR' })
  language?: 'EN' | 'FR';
}
