import { ConflictException } from '@nestjs/common';
import type { Mock } from 'vitest';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { AuthService } from './auth.service.js';
import { UsersService } from '../users/users.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('AuthService', () => {
  // Déclarées ici pour être visibles dans tous les tests,
  // mais recréées avant chaque test par beforeEach.
  let usersServiceMock: { findByEmail: Mock; create: Mock };
  let jwtServiceMock: { signAsync: Mock };
  let prismaMock: { refreshToken: { create: Mock } };
  let service: AuthService;

  const dto = {
    email: 'john@example.com',
    password: 'mySuperPassword123',
    firstName: 'John',
    lastName: 'Doe',
  };

  beforeEach(() => {
    // Par défaut : l'email est libre, et create renvoie ce qu'on lui donne
    usersServiceMock = {
      findByEmail: vi.fn().mockResolvedValue(null),
      create: vi.fn().mockImplementation(async (data) => ({
        id: '123',
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      })),
    };

    jwtServiceMock = { signAsync: vi.fn().mockResolvedValue('fake-token') };

    prismaMock = { refreshToken: { create: vi.fn().mockResolvedValue({}) } };

    service = new AuthService(
      usersServiceMock as unknown as UsersService,
      jwtServiceMock as unknown as JwtService,
      prismaMock as unknown as PrismaService,
    );
  });

  it('should throw ConflictException when email already exists', async () => {
    // Arrange : on remplace le comportement par défaut pour CE test seulement
    usersServiceMock.findByEmail.mockResolvedValue({
      id: '123',
      email: dto.email,
    });

    // Act + Assert
    await expect(service.register(dto)).rejects.toThrow(ConflictException);
    expect(usersServiceMock.create).not.toHaveBeenCalled();
  });

  it('should hash the password before creating the user', async () => {
    // Act
    await service.register(dto);

    // Assert : on inspecte ce qui a été transmis à create
    const savedData = usersServiceMock.create.mock.calls[0][0];
    expect(savedData.passwordHash).not.toBe(dto.password);
    expect(await argon2.verify(savedData.passwordHash, dto.password)).toBe(
      true,
    );
  });

  it('should not return passwordHash', async () => {
    // Act
    const result = await service.register(dto);

    // Assert
    expect(result).not.toHaveProperty('passwordHash');
  });
});
