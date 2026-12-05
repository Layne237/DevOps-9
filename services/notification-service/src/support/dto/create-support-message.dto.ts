import { Transform } from 'class-transformer';
import { IsString, Length } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateSupportMessageDto {
  @Transform(trim)
  @IsString()
  @Length(3, 100)
  subject!: string;

  @Transform(trim)
  @IsString()
  @Length(10, 1000)
  message!: string;
}
