import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { jwtConfig } from '../config/jwt.config.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  // POST renvoie 201 (Created) par défaut ; un login ne crée rien → 200
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    // passthrough : on touche à la réponse (cookie), mais Nest continue
    // d'envoyer lui-même ce que la méthode retourne
    @Res({ passthrough: true }) res: Response,
  ) {
    const { accessToken, user } = await this.authService.login(dto);

    res.cookie(jwtConfig.cookieName, accessToken, {
      httpOnly: true, // illisible par le JavaScript de la page (protection XSS)
      secure: jwtConfig.secureCookie, // HTTPS uniquement en production
      sameSite: 'lax', // pas envoyé par les formulaires d'autres sites (protection CSRF)
      maxAge: jwtConfig.expiresInSeconds * 1000, // en millisecondes
    });

    return user;
  }
}
