import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';

import { UsersService } from '../users/users.service.js';
import { User } from '../generated/prisma/client.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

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
    return this.toPublicUser(user);
  }

  async login(dto: LoginDto) {
    // 1. Chercher l'utilisateur
    const user = await this.usersService.findByEmail(dto.email);

    // 2. Vérifier le mot de passe.
    // Email inconnu ou mauvais mot de passe : même erreur,
    // pour ne pas révéler quels emails ont un compte.
    const isPasswordValid =
      user !== null && (await argon2.verify(user.passwordHash, dto.password));

    if (!user || !isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // 3. Fabriquer le jeton : "sub" (subject) = à qui appartient le jeton
    const accessToken = await this.jwtService.signAsync({ sub: user.id });

    return { accessToken, user: this.toPublicUser(user) };
  }

  // Ne jamais renvoyer le hash du mot de passe au client
  private toPublicUser(user: User) {
    const { passwordHash: _, ...publicUser } = user;
    return publicUser;
  }
}
