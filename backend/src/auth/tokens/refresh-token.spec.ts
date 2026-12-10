import { generateRefreshToken, hashRefreshToken } from './refresh-token.js';

// Fonctions pures : on les teste directement avec des données,
// sans aucun mock.

describe('generateRefreshToken', () => {
  it('should generate a different token each time', () => {
    const first = generateRefreshToken();
    const second = generateRefreshToken();

    expect(first).not.toBe(second);
  });

  it('should only contain cookie-safe characters (base64url)', () => {
    const token = generateRefreshToken();

    // 32 octets en base64url = 43 caractères parmi A-Z a-z 0-9 - _
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });
});

describe('hashRefreshToken', () => {
  it('should always give the same hash for the same token', () => {
    expect(hashRefreshToken('abc')).toBe(hashRefreshToken('abc'));
  });

  it('should give different hashes for different tokens', () => {
    expect(hashRefreshToken('abc')).not.toBe(hashRefreshToken('abd'));
  });

  it('should return a SHA-256 hex digest, not the token itself', () => {
    const hash = hashRefreshToken('abc');

    // SHA-256 = 256 bits = 64 caractères hexadécimaux
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
    expect(hash).not.toBe('abc');
  });
});
