import { Injectable, ConflictException } from '@nestjs/common';
import * as argon2 from 'argon2';

import { UsersService } from '../users/users.service.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService) {}

  async register(dto: RegisterDto) {
    // 1. Vérifier si l'email existe déjà
    const existingUser = await this.usersService.findByEmail(dto.email);

    if (existingUser) {
      throw new ConflictException('Email already in use');
    }

    // 2. Hasher le mot de passe
    const passwordHash = await argon2.hash(dto.password);

    // 3. Créer l'utilisateur
    const user = await this.usersService.create({
      email: dto.email,
      passwordHash,
      firstName: dto.firstName,
      lastName: dto.lastName,
    });

    // 4. Retirer le passwordHash de la réponse
    const { passwordHash: _, ...rest } = user;

    return rest;
  }
}
