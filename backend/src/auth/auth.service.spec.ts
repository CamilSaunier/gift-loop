import { ConflictException, UnauthorizedException } from '@nestjs/common';
import type { Mock } from 'vitest';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { AuthService } from './auth.service.js';
import { UsersService } from '../users/users.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { hashRefreshToken } from './tokens/refresh-token.js';

describe('AuthService', () => {
  // Déclarées ici pour être visibles dans tous les tests,
  // mais recréées avant chaque test par beforeEach.
  let usersServiceMock: { findByEmail: Mock; findById: Mock; create: Mock };
  let jwtServiceMock: { signAsync: Mock };
  let prismaMock: {
    refreshToken: {
      create: Mock;
      findUnique: Mock;
      updateMany: Mock;
      deleteMany: Mock;
    };
  };
  let service: AuthService;

  const password = 'mySuperPassword123';

  const registerDto = {
    email: 'john@example.com',
    password,
    firstName: 'John',
    lastName: 'Doe',
  };

  // Un utilisateur "en base", avec un VRAI hash argon2 du mot de passe,
  // pour que argon2.verify fonctionne réellement dans les tests de login.
  let existingUser: {
    id: string;
    email: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
    createdAt: Date;
    updatedAt: Date;
  };

  // beforeAll : exécuté UNE seule fois pour tout le fichier.
  // Hacher avec argon2 est volontairement lent : inutile de le refaire à chaque test.
  beforeAll(async () => {
    existingUser = {
      id: 'user-1',
      email: 'john@example.com',
      passwordHash: await argon2.hash(password),
      firstName: 'John',
      lastName: 'Doe',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  });

  beforeEach(() => {
    // Par défaut : l'email est libre, et create renvoie ce qu'on lui donne
    usersServiceMock = {
      findByEmail: vi.fn().mockResolvedValue(null),
      findById: vi.fn().mockResolvedValue(null),
      create: vi.fn().mockImplementation(async (data) => ({
        id: '123',
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      })),
    };

    jwtServiceMock = { signAsync: vi.fn().mockResolvedValue('fake-jwt') };

    prismaMock = {
      refreshToken: {
        create: vi.fn().mockResolvedValue({}),
        findUnique: vi.fn().mockResolvedValue(null),
        updateMany: vi.fn().mockResolvedValue({ count: 1 }),
        deleteMany: vi.fn().mockResolvedValue({ count: 1 }),
      },
    };

    service = new AuthService(
      usersServiceMock as unknown as UsersService,
      jwtServiceMock as unknown as JwtService,
      prismaMock as unknown as PrismaService,
    );
  });

  describe('register', () => {
    it('should throw ConflictException when email already exists', async () => {
      // Arrange : on remplace le comportement par défaut pour CE test seulement
      usersServiceMock.findByEmail.mockResolvedValue(existingUser);

      // Act + Assert
      await expect(service.register(registerDto)).rejects.toThrow(
        ConflictException,
      );
      expect(usersServiceMock.create).not.toHaveBeenCalled();
    });

    it('should hash the password before creating the user', async () => {
      // Act
      await service.register(registerDto);

      // Assert : on inspecte ce qui a été transmis à create
      const savedData = usersServiceMock.create.mock.calls[0][0];
      expect(savedData.passwordHash).not.toBe(password);
      expect(await argon2.verify(savedData.passwordHash, password)).toBe(true);
    });

    it('should not return passwordHash', async () => {
      const result = await service.register(registerDto);

      expect(result).not.toHaveProperty('passwordHash');
    });
  });

  describe('login', () => {
    const loginDto = { email: 'john@example.com', password };

    it('should throw UnauthorizedException when email is unknown', async () => {
      // findByEmail renvoie null par défaut

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(jwtServiceMock.signAsync).not.toHaveBeenCalled();
    });

    it('should throw UnauthorizedException when password is wrong', async () => {
      usersServiceMock.findByEmail.mockResolvedValue(existingUser);

      await expect(
        service.login({ ...loginDto, password: 'wrong-password' }),
      ).rejects.toThrow(UnauthorizedException);
      expect(jwtServiceMock.signAsync).not.toHaveBeenCalled();
    });

    it('should use the same message for unknown email and wrong password', async () => {
      // Sinon un attaquant pourrait savoir quels emails ont un compte.
      // toThrow('texte') vérifie aussi le message de l'erreur.
      await expect(service.login(loginDto)).rejects.toThrow(
        'Invalid credentials',
      );

      usersServiceMock.findByEmail.mockResolvedValue(existingUser);
      await expect(
        service.login({ ...loginDto, password: 'wrong-password' }),
      ).rejects.toThrow('Invalid credentials');
    });

    it('should return tokens and the user without passwordHash', async () => {
      usersServiceMock.findByEmail.mockResolvedValue(existingUser);

      const result = await service.login(loginDto);

      expect(result.tokens.accessToken).toBe('fake-jwt');
      expect(result.tokens.refreshToken).toEqual(expect.any(String));
      expect(result.user).not.toHaveProperty('passwordHash');
      expect(result.user.id).toBe(existingUser.id);
    });

    it('should put the user id in the JWT "sub" claim', async () => {
      usersServiceMock.findByEmail.mockResolvedValue(existingUser);

      await service.login(loginDto);

      expect(jwtServiceMock.signAsync).toHaveBeenCalledWith({
        sub: existingUser.id,
      });
    });

    it('should store only the hash of the refresh token', async () => {
      usersServiceMock.findByEmail.mockResolvedValue(existingUser);

      const { tokens } = await service.login(loginDto);

      const stored = prismaMock.refreshToken.create.mock.calls[0][0].data;
      expect(stored.tokenHash).toBe(hashRefreshToken(tokens.refreshToken));
      expect(stored.tokenHash).not.toBe(tokens.refreshToken);
      expect(stored.userId).toBe(existingUser.id);
    });
  });

  describe('refresh', () => {
    // Un refresh token "en base", valide par défaut
    const validStoredToken = () => ({
      id: 'token-1',
      userId: 'user-1',
      tokenHash: hashRefreshToken('the-refresh-token'),
      expiresAt: new Date(Date.now() + 60_000), // expire dans 1 minute
      revokedAt: null,
      createdAt: new Date(),
    });

    it('should throw UnauthorizedException when no token is sent', async () => {
      await expect(service.refresh(undefined)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(prismaMock.refreshToken.findUnique).not.toHaveBeenCalled();
    });

    it('should look up the token by its hash', async () => {
      prismaMock.refreshToken.findUnique.mockResolvedValue(validStoredToken());

      await service.refresh('the-refresh-token');

      expect(prismaMock.refreshToken.findUnique).toHaveBeenCalledWith({
        where: { tokenHash: hashRefreshToken('the-refresh-token') },
      });
    });

    it('should throw UnauthorizedException when the token is unknown', async () => {
      // findUnique renvoie null par défaut

      await expect(service.refresh('unknown-token')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException when the token is expired', async () => {
      prismaMock.refreshToken.findUnique.mockResolvedValue({
        ...validStoredToken(),
        expiresAt: new Date(Date.now() - 1000), // expiré il y a 1 seconde
      });

      await expect(service.refresh('the-refresh-token')).rejects.toThrow(
        UnauthorizedException,
      );
      expect(prismaMock.refreshToken.updateMany).not.toHaveBeenCalled();
    });

    it('should revoke the used token and issue new tokens', async () => {
      prismaMock.refreshToken.findUnique.mockResolvedValue(validStoredToken());

      const tokens = await service.refresh('the-refresh-token');

      // L'ancien jeton est révoqué...
      expect(prismaMock.refreshToken.updateMany).toHaveBeenCalledWith({
        where: { id: 'token-1', revokedAt: null },
        data: { revokedAt: expect.any(Date) },
      });
      // ...et un nouveau couple est délivré
      expect(tokens.accessToken).toBe('fake-jwt');
      expect(tokens.refreshToken).not.toBe('the-refresh-token');
      expect(prismaMock.refreshToken.create).toHaveBeenCalledTimes(1);
    });

    it('should revoke all user sessions when a revoked token is reused', async () => {
      prismaMock.refreshToken.findUnique.mockResolvedValue(validStoredToken());
      // count = 0 : le jeton était déjà révoqué → réutilisation
      prismaMock.refreshToken.updateMany.mockResolvedValueOnce({ count: 0 });

      await expect(service.refresh('the-refresh-token')).rejects.toThrow(
        UnauthorizedException,
      );

      // 2e appel à updateMany : la révocation de TOUS les jetons de l'utilisateur
      expect(prismaMock.refreshToken.updateMany).toHaveBeenLastCalledWith({
        where: { userId: 'user-1', revokedAt: null },
        data: { revokedAt: expect.any(Date) },
      });
      // Et surtout : aucun nouveau jeton délivré
      expect(prismaMock.refreshToken.create).not.toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('should do nothing when no token is sent', async () => {
      await service.logout(undefined);

      expect(prismaMock.refreshToken.deleteMany).not.toHaveBeenCalled();
    });

    it('should delete the token by its hash', async () => {
      await service.logout('the-refresh-token');

      expect(prismaMock.refreshToken.deleteMany).toHaveBeenCalledWith({
        where: { tokenHash: hashRefreshToken('the-refresh-token') },
      });
    });

    it('should not throw when the token is unknown', async () => {
      prismaMock.refreshToken.deleteMany.mockResolvedValue({ count: 0 });

      await expect(service.logout('unknown-token')).resolves.toBeUndefined();
    });
  });

  describe('getMe', () => {
    it('should return the user without passwordHash', async () => {
      usersServiceMock.findById.mockResolvedValue(existingUser);

      const result = await service.getMe('user-1');

      expect(result.id).toBe('user-1');
      expect(result).not.toHaveProperty('passwordHash');
    });

    it('should throw UnauthorizedException when the user no longer exists', async () => {
      // findById renvoie null par défaut

      await expect(service.getMe('deleted-user')).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});
