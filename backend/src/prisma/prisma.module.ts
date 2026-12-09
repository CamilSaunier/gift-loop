import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

// Disponible partout sans besoin de l'importer individuellement
@Global()
@Module({
  // Instance de prisma
  providers: [PrismaService],
  // Partage avec les modules qui l'importent
  exports: [PrismaService],
})
export class PrismaModule {}
