// Configuration de l'authentification : le seul endroit qui lit JWT_SECRET.
const jwtSecret = process.env.JWT_SECRET;

// Sans secret, on refuse de démarrer plutôt que de planter au premier login.
if (!jwtSecret) {
  throw new Error('JWT_SECRET is not defined');
}

const FIFTEEN_MINUTES_IN_SECONDS = 15 * 60;
const THIRTY_DAYS_IN_SECONDS = 30 * 24 * 60 * 60;

export const authConfig = {
  // Jeton d'accès (JWT) : courte durée, vérifié sans requête en base
  accessToken: {
    secret: jwtSecret,
    ttlSeconds: FIFTEEN_MINUTES_IN_SECONDS,
    cookieName: 'access_token',
    cookiePath: '/api', // envoyé avec toutes les requêtes vers l'API
  },
  // Jeton de rafraîchissement : longue durée, stocké (haché) en base
  refreshToken: {
    ttlSeconds: THIRTY_DAYS_IN_SECONDS,
    cookieName: 'refresh_token',
    cookiePath: '/api/auth', // envoyé uniquement aux routes /api/auth/*
  },
  // En production (HTTPS), les cookies ne partent que sur une connexion chiffrée.
  // En local on est en HTTP, donc on le désactive.
  secureCookies: process.env.NODE_ENV === 'production',
} as const;
