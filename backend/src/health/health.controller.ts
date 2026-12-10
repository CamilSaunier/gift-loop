import { Controller, Get } from '@nestjs/common';
import { HealthService } from './health.service.js';
import { Public } from '../auth/decorators/public.decorator.js';

// Public : le health check doit répondre sans être connecté
// (Docker, le reverse proxy ou un outil de monitoring l'appelleront).
@Public()
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  checkHealth() {
    return this.healthService.checkHealth();
  }
}
