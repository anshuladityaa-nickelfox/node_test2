import { Module } from '@nestjs/common';
import { HealthController } from '@modules/health/health.controller';
import { TerminusModule } from '@nestjs/terminus';
import { HttpModule } from '@nestjs/axios'; // Rule 2

@Module({
  imports: [
    TerminusModule,
    HttpModule, // Rule 2
  ],
  controllers: [HealthController],
})
export class HealthModule {}
