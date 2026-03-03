import { Injectable, LoggerService as NestLoggerService, ConsoleLogger } from '@nestjs/common';
import { Logger as WinstonLogger } from 'winston';
import { Inject } from '@nestjs/common';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston'; // Rule 23

@Injectable()
export class LoggerService extends ConsoleLogger implements NestLoggerService {
  constructor(@Inject(WINSTON_MODULE_PROVIDER) private readonly winstonLogger: WinstonLogger) { // Rule 23
    super(); // Call super for ConsoleLogger initialization
  }

  log(message: any, context?: string) {
    this.winstonLogger.info(message, { context }); // Rule 29
    super.log(message, context);
  }

  error(message: any, trace?: string, context?: string) {
    this.winstonLogger.error(message, { trace, context }); // Rule 29
    super.error(message, trace, context);
  }

  warn(message: any, context?: string) {
    this.winstonLogger.warn(message, { context }); // Rule 29
    super.warn(message, context);
  }

  debug(message: any, context?: string) {
    this.winstonLogger.debug(message, { context }); // Rule 29
    super.debug(message, context);
  }

  verbose(message: any, context?: string) {
    this.winstonLogger.verbose(message, { context }); // Rule 29
    super.verbose(message, context);
  }
}
