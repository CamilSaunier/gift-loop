import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Mock } from 'vitest';
import { AccessTokenGuard } from './access-token.guard.js';
import type { RequestWithUser } from '../decorators/current-user.decorator.js';

describe('AccessTokenGuard', () => {
  let reflectorMock: { getAllAndOverride: Mock };
  let jwtServiceMock: { verifyAsync: Mock };
  let guard: AccessTokenGuard;

  // Fabrique un faux ExecutionContext autour d'une fausse requête.
  // On n'imite QUE ce que le guard utilise : getHandler, getClass,
  // et switchToHttp().getRequest().
  const createContext = (request: Partial<RequestWithUser>) =>
    ({
      getHandler: () => 'handler',
      getClass: () => 'controller',
      switchToHttp: () => ({ getRequest: () => request }),
    }) as unknown as ExecutionContext;

  beforeEach(() => {
    // Par défaut : route NON publique, et jeton valide pour l'utilisateur "user-1"
    reflectorMock = { getAllAndOverride: vi.fn().mockReturnValue(undefined) };
    jwtServiceMock = {
      verifyAsync: vi.fn().mockResolvedValue({ sub: 'user-1' }),
    };

    guard = new AccessTokenGuard(
      reflectorMock as unknown as Reflector,
      jwtServiceMock as unknown as JwtService,
    );
  });

  it('should allow a @Public() route without checking any token', async () => {
    reflectorMock.getAllAndOverride.mockReturnValue(true);
    const request = { cookies: {} };

    await expect(guard.canActivate(createContext(request))).resolves.toBe(true);
    expect(jwtServiceMock.verifyAsync).not.toHaveBeenCalled();
  });

  it('should reject a request without access token cookie', async () => {
    const request = { cookies: {} };

    await expect(guard.canActivate(createContext(request))).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should reject an invalid or expired token', async () => {
    // verifyAsync lève une erreur pour un jeton faux, modifié ou expiré
    jwtServiceMock.verifyAsync.mockRejectedValue(new Error('jwt expired'));
    const request = { cookies: { access_token: 'bad-token' } };

    await expect(guard.canActivate(createContext(request))).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should allow a valid token and attach the user to the request', async () => {
    const request: Partial<RequestWithUser> = {
      cookies: { access_token: 'good-token' },
    };

    await expect(guard.canActivate(createContext(request))).resolves.toBe(true);
    expect(jwtServiceMock.verifyAsync).toHaveBeenCalledWith('good-token');
    // C'est ce que @CurrentUser() lira ensuite dans le contrôleur
    expect(request.user).toEqual({ id: 'user-1' });
  });
});
