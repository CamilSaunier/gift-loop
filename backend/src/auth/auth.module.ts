import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { AccessTokenGuard } from './guards/access-token.guard.js';
import { UsersModule } from '../users/users.module.js';
import { authConfig } from '../config/auth.config.js';

@Module({
  imports: [
    UsersModule,
    JwtModule.register({
      secret: authConfig.accessToken.secret,
      signOptions: { expiresIn: authConfig.accessToken.ttlSeconds },
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    // APP_GUARD : ce guard s'applique à TOUTES les routes de l'application.
    // Déclaré ici (et non dans AppModule) car il a besoin de JwtService,
    // qui n'est disponible que dans ce module.
    { provide: APP_GUARD, useClass: AccessTokenGuard },
  ],
})
export class AuthModule {}
