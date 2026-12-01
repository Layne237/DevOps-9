import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, Length } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const upper = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toUpperCase() : value;

/**
 * Fields a user may change on their own profile (FR-A03).
 * phone, role, verified and status are NOT here: the global ValidationPipe
 * (forbidNonWhitelisted) answers 400 if a client sends them.
 */
export class UpdateProfileDto {
  @IsOptional()
  @Transform(trim)
  @IsString()
  @Length(2, 100)
  fullName?: string;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @Length(2, 80)
  town?: string;

  @IsOptional()
  @Transform(upper)
  @IsIn(['EN', 'FR'], { message: 'language must be EN or FR' })
  language?: 'EN' | 'FR';
}
