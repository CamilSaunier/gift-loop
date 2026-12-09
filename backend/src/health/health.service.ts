import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async checkHealth() {
    await this.prisma.$queryRaw`SELECT 1`;

    return { status: 'ok' };
  }
}
