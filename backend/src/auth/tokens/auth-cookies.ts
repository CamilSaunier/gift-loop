import type { CookieOptions, Request, Response } from 'express';
import { authConfig } from '../../config/auth.config.js';

// Tout ce qui concerne le transport des jetons dans des cookies HTTP.
// Utilisé uniquement par le contrôleur : le service ne connaît pas les cookies.

const baseCookieOptions: CookieOptions = {
  httpOnly: true, // illisible par le JavaScript de la page (protection XSS)
  secure: authConfig.secureCookies, // HTTPS uniquement en production
  sameSite: 'lax', // pas envoyé par les formulaires d'autres sites (protection CSRF)
};

export function setAuthCookies(
  res: Response,
  tokens: { accessToken: string; refreshToken: string },
): void {
  const { accessToken, refreshToken } = authConfig;

  res.cookie(accessToken.cookieName, tokens.accessToken, {
    ...baseCookieOptions,
    path: accessToken.cookiePath,
    maxAge: accessToken.ttlSeconds * 1000, // Express attend des millisecondes
  });

  res.cookie(refreshToken.cookieName, tokens.refreshToken, {
    ...baseCookieOptions,
    path: refreshToken.cookiePath,
    maxAge: refreshToken.ttlSeconds * 1000,
  });
}

// Lit le refresh token envoyé par le navigateur (rangé dans req.cookies par cookie-parser).
export function readRefreshToken(req: Request): string | undefined {
  const token: unknown = req.cookies?.[authConfig.refreshToken.cookieName];
  return typeof token === 'string' ? token : undefined;
}
