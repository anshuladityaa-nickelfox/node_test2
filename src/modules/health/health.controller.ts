import { Controller, Get } from '@nestjs/common';
import { HealthCheckService, HttpHealthIndicator, HealthCheck } from '@nestjs/terminus'; // Rule 2
import { Public } from '@common/decorators/public.decorator';

@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private http: HttpHealthIndicator, // Rule 2
  ) {}

  @Public()
  @Get()
  @HealthCheck()
  check() {
    return this.health.check([
      // Rule 2: Use HttpHealthIndicator.pingCheck()
      () => this.http.pingCheck('nestjs-app', 'http://localhost:3000/api/v1/health'),
    ]);
  }
}
