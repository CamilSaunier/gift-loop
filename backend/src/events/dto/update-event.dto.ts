import { OmitType, PartialType } from '@nestjs/mapped-types';
import { IsNotEmpty, IsString, MaxLength, ValidateIf } from 'class-validator';
import { CreateEventDto } from './create-event.dto.js';

/**
 * Tous les champs sont facultatifs : un champ absent n'est pas modifié.
 * `null` efface un champ facultatif (description, eventDate, budgetCents).
 */
export class UpdateEventDto extends PartialType(
  OmitType(CreateEventDto, ['name'] as const),
) {
  // Absent : accepté. null : refusé, un événement a toujours un nom.
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name?: string;
}
