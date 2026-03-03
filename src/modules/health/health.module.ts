import { Module } from '@nestjs/common';
import { HealthController } from '@modules/health/health.controller';
import { TerminusModule } from '@nestjs/terminus';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios'; // Rule 2

@Module({
  imports: [
    TerminusModule,
    TypeOrmModule.forFeature([]), // Required for TypeOrmHealthIndicator, even if no entities are passed
    HttpModule, // Rule 2
  ],
  controllers: [HealthController],
})
export class HealthModule {}
