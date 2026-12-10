import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';
import type { RequestWithUser } from '../decorators/current-user.decorator.js';
import { readAccessToken } from '../tokens/auth-cookies.js';

// Contenu de nos JWT (voir AuthService.issueTokens)
interface AccessTokenPayload {
  sub: string;
}

// Le vigile, branché sur TOUTES les routes (voir APP_GUARD dans AuthModule).
@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    // Outil qui lit les étiquettes comme @Public par ex
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // 1. Route marquée @Public() ? On cherche l'étiquette sur la méthode,
    //    puis sur la classe du contrôleur (pour un contrôleur entier public).
    // AndOverride pour dire que si l'étiquette est au deux endroits celle de la méthode gagne.
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      // recherche de l'étiquette sur la méthode ex : login
      context.getHandler(),
      // recherche de l'étiquette sur le controller ex : HealthController
      context.getClass(),
    ]);
    // Si aucune étiquette est trouvée IsPublic vaux undefined donc le if est faux donc on continue.
    if (isPublic) {
      return true;
    }

    // 2. Lire le jeton dans le cookie
    // switchToHttp() pour préciser qu'on est en HTTP et pas en websocket par exemple.
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const token = readAccessToken(request);
    if (!token) {
      throw new UnauthorizedException('Missing access token');
    }

    // 3. Vérifier la signature et l'expiration.
    // verifyAsync lève une erreur si le jeton est faux, modifié ou expiré.
    try {
      const payload =
        await this.jwtService.verifyAsync<AccessTokenPayload>(token);

      // 4. Transmettre l'identité au contrôleur (lue par @CurrentUser())
      request.user = { id: payload.sub };
    } catch {
      throw new UnauthorizedException('Invalid access token');
    }

    return true;
  }
}
