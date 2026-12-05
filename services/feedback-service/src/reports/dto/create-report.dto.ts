import { Transform } from 'class-transformer';
import { IsIn, IsString, Length } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export const REPORT_TARGETS = ['LISTING', 'REVIEW', 'USER'] as const;

export class CreateReportDto {
  @IsIn(REPORT_TARGETS)
  targetType!: (typeof REPORT_TARGETS)[number];

  @Transform(trim)
  @IsString()
  @Length(1, 64)
  targetId!: string;

  @Transform(trim)
  @IsString()
  @Length(3, 500)
  reason!: string;
}
