import { HealthService } from './health.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('HealthService', () => {
  it('should return ok when the database responds', async () => {
    // Arrange : on prépare un faux Prisma qui répond correctement
    const prismaMock = {
      // vi outil espion de Vitest enregistrement d'apple pour vérifier combien de fois il a été appelé
      $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
    };
    const service = new HealthService(prismaMock as unknown as PrismaService);

    // Act : on appelle la méthode testée
    const result = await service.checkHealth();

    // Assert : on vérifie le résultat
    expect(result).toEqual({ status: 'ok' });
    expect(prismaMock.$queryRaw).toHaveBeenCalledTimes(1);
  });

  it('should throw when the database is unreachable', async () => {
    // Arrange : un faux Prisma qui simule une panne
    const prismaMock = {
      $queryRaw: vi.fn().mockRejectedValue(new Error('connection refused')),
    };
    const service = new HealthService(prismaMock as unknown as PrismaService);

    // Act + Assert : l'appel doit échouer avec cette erreur
    await expect(service.checkHealth()).rejects.toThrow('connection refused');
  });
});
