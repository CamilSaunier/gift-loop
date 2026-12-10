import {
  Controller,
  Get,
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
import {
  clearAuthCookies,
  readRefreshToken,
  setAuthCookies,
} from './tokens/auth-cookies.js';
import { Public } from './decorators/public.decorator.js';
import {
  CurrentUser,
  type AuthenticatedUser,
} from './decorators/current-user.decorator.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  // POST renvoie 201 (Created) par défaut ; un login ne crée rien → 200
  @Public()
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

  // Public : l'access token est justement expiré quand on appelle refresh.
  // C'est le refresh token (vérifié par le service) qui sert de preuve.
  // Rien à renvoyer dans le body : tout passe par les cookies → 204 No Content
  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.NO_CONTENT)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const tokens = await this.authService.refresh(readRefreshToken(req));
    setAuthCookies(res, tokens);
  }

  // Public : on doit pouvoir se déconnecter même avec un access token expiré
  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.authService.logout(readRefreshToken(req));
    clearAuthCookies(res);
  }

  // Protégée par le guard global : pas de @Public()
  @Get('me')
  getMe(@CurrentUser() user: AuthenticatedUser) {
    return this.authService.getMe(user.id);
  }
}
