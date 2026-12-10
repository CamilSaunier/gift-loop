import { IsEmail, IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class LoginDto {
  @IsEmail()
  email: string;

  // Pas de MinLength(12) ici : on ne revalide pas les règles de création,
  // on vérifie seulement que quelque chose a été envoyé.
  // MaxLength évite qu'on nous envoie un "mot de passe" géant à hacher.
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  password: string;
}
