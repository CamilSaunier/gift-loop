import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';

import { UsersService } from '../users/users.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { authConfig } from '../config/auth.config.js';
import {
  generateRefreshToken,
  hashRefreshToken,
} from './tokens/refresh-token.js';
import { User } from '../generated/prisma/client.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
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

    // 3. Délivrer les deux jetons
    const tokens = await this.issueTokens(user.id);

    return { tokens, user: this.toPublicUser(user) };
  }

  // Fabrique un couple de jetons pour un utilisateur.
  // Réutilisée par le login et, à l'étape suivante, par le refresh.
  private async issueTokens(userId: string) {
    // Jeton d'accès : JWT signé, "sub" (subject) = à qui appartient le jeton
    const accessToken = await this.jwtService.signAsync({ sub: userId });

    // Jeton de rafraîchissement : aléatoire, seule son empreinte va en base
    const refreshToken = generateRefreshToken();
    await this.prisma.refreshToken.create({
      data: {
        tokenHash: hashRefreshToken(refreshToken),
        userId,
        expiresAt: new Date(
          Date.now() + authConfig.refreshToken.ttlSeconds * 1000,
        ),
      },
    });

    return { accessToken, refreshToken };
  }

  // Ne jamais renvoyer le hash du mot de passe au client
  private toPublicUser(user: User) {
    const { passwordHash: _, ...publicUser } = user;
    return publicUser;
  }
}
