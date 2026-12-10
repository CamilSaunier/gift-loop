// Configuration du jeton d'accès (JWT) : le seul endroit qui lit JWT_SECRET.
const secret = process.env.JWT_SECRET;

// Sans secret, on refuse de démarrer plutôt que de planter au premier login.
if (!secret) {
  throw new Error('JWT_SECRET is not defined');
}

// Durée de vie unique, utilisée par le jeton ET par le cookie qui le transporte.
const ONE_DAY_IN_SECONDS = 60 * 60 * 24;

export const jwtConfig = {
  secret,
  expiresInSeconds: ONE_DAY_IN_SECONDS,
  cookieName: 'access_token',
  // En production (HTTPS), le cookie n'est envoyé que sur une connexion chiffrée.
  // En local on est en HTTP, donc on le désactive.
  secureCookie: process.env.NODE_ENV === 'production',
} as const;
