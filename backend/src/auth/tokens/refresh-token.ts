import { randomBytes, createHash } from 'node:crypto';

// Fonctions pures : aucune dépendance à Nest ni à Prisma.

// 32 octets aléatoires (256 bits) : impossible à deviner.
// base64url = encodage sans caractères spéciaux (+, /, =), sûr dans un cookie.
export function generateRefreshToken(): string {
  return randomBytes(32).toString('base64url');
}

// Ce qu'on stocke en base : l'empreinte SHA-256, jamais le jeton lui-même.
// Même entrée → toujours même empreinte, donc on peut retrouver le jeton en base
// à partir de ce que le navigateur envoie.
export function hashRefreshToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
