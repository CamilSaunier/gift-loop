import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

// Ce que le guard sait de l'utilisateur après avoir vérifié son jeton.
export interface AuthenticatedUser {
  id: string;
}

// Une requête Express sur laquelle le guard a pu ranger l'utilisateur.
export type RequestWithUser = Request & { user?: AuthenticatedUser };

// @CurrentUser() dans les paramètres d'une méthode de contrôleur
// renvoie l'utilisateur rangé dans req.user par AccessTokenGuard.
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthenticatedUser => {
    const request = context.switchToHttp().getRequest<RequestWithUser>();

    // N'arrive que si on utilise @CurrentUser() sur une route @Public() :
    // c'est une erreur de développement, pas une erreur de l'utilisateur.
    if (!request.user) {
      throw new Error('@CurrentUser() used on a route without authentication');
    }

    return request.user;
  },
);
