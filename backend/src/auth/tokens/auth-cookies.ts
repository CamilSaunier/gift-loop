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

// Le navigateur n'efface un cookie que si nom ET options (path surtout)
// correspondent à ceux utilisés pour le créer : d'où les mêmes options.
export function clearAuthCookies(res: Response): void {
  const { accessToken, refreshToken } = authConfig;

  res.clearCookie(accessToken.cookieName, {
    ...baseCookieOptions,
    path: accessToken.cookiePath,
  });

  res.clearCookie(refreshToken.cookieName, {
    ...baseCookieOptions,
    path: refreshToken.cookiePath,
  });
}

// Lecture des jetons envoyés par le navigateur
// (rangés dans req.cookies par cookie-parser).
export function readAccessToken(req: Request): string | undefined {
  return readCookie(req, authConfig.accessToken.cookieName);
}

export function readRefreshToken(req: Request): string | undefined {
  return readCookie(req, authConfig.refreshToken.cookieName);
}

// Ce qui vient du navigateur n'est pas fiable : on vérifie que c'est bien un texte.
function readCookie(req: Request, name: string): string | undefined {
  const value: unknown = req.cookies?.[name];
  return typeof value === 'string' ? value : undefined;
}
