import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { readRefreshToken, setAuthCookies } from './tokens/auth-cookies.js';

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
    // passthrough : on touche à la réponse (cookies), mais Nest continue
    // d'envoyer lui-même ce que la méthode retourne
    @Res({ passthrough: true }) res: Response,
  ) {
    const { tokens, user } = await this.authService.login(dto);
    setAuthCookies(res, tokens);
    return user;
  }

  // Échange un refresh token valide contre un nouveau couple de jetons.
  // Rien à renvoyer dans le body : tout passe par les cookies → 204 No Content
  @Post('refresh')
  @HttpCode(HttpStatus.NO_CONTENT)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const tokens = await this.authService.refresh(readRefreshToken(req));
    setAuthCookies(res, tokens);
  }
}
