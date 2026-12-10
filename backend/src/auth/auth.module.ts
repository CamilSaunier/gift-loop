import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { UsersModule } from '../users/users.module.js';
import { JwtModule } from '@nestjs/jwt';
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
  providers: [AuthService],
})
export class AuthModule {}
