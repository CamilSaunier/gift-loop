import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateEventDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  /** Date seule, au format "YYYY-MM-DD" (ex : "2026-12-24"). */
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'eventDate must be in YYYY-MM-DD format',
  })
  @IsDateString({ strict: true })
  eventDate?: string;

  /** Budget en centimes d'euro (ex : 3000 = 30,00 €). */
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1_000_000)
  budgetCents?: number;
}
