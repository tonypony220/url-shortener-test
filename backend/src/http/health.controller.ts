import { Controller, Get } from '@nestjs/common';

// liveness only: says the process is up, the database has its own healthcheck
@Controller('health')
export class HealthController {
  @Get()
  check() {
    return { status: 'ok' };
  }
}
