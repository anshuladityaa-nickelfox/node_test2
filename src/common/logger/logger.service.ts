import { Injectable, LoggerService as NestLoggerService, Logger } from '@nestjs/common'; // Rule 29
import { WINSTON_MODULE_NEST_PROVIDER, WINSTON_MODULE_PROVIDER } from 'nest-winston'; // Added WINSTON_MODULE_PROVIDER
import { Inject } from '@nestjs/common';
import { Logger as WinstonLogger } from 'winston';

@Injectable()
export class LoggerService implements NestLoggerService {
  private readonly nestLogger = new Logger(LoggerService.name); // Fallback to NestJS built-in logger

  // Corrected: Inject WINSTON_MODULE_PROVIDER to get the raw Winston Logger instance
  constructor(@Inject(WINSTON_MODULE_PROVIDER) private readonly winstonLogger: WinstonLogger) {} // Rule 23

  log(message: string, context?: string) {
    this.winstonLogger.info(message, { context }); // Rule 29
  }

  error(message: string, trace?: string, context?: string) {
    this.winstonLogger.error(message, { trace, context }); // Rule 29
  }

  warn(message: string, context?: string) {
    this.winstonLogger.warn(message, { context }); // Rule 29
  }

  debug(message: string, context?: string) {
    this.winstonLogger.debug(message, { context }); // Rule 29
  }

  verbose(message: string, context?: string) {
    this.winstonLogger.verbose(message, { context }); // Rule 29
  }
}
