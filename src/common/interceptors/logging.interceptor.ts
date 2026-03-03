import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Inject, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger as WinstonLogger } from 'winston'; // Rule 23

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly nestLogger = new Logger(LoggingInterceptor.name); // Rule 20, 29

  constructor(@Inject(WINSTON_MODULE_PROVIDER) private readonly logger: WinstonLogger) {} // Rule 23

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const { method, url, body, query } = req;
    const now = Date.now();

    this.logger.info(`Request: ${method} ${url}`, {
      method,
      url,
      body: Object.keys(body).length > 0 ? body : undefined,
      query: Object.keys(query).length > 0 ? query : undefined,
      context: context.getClass().name,
      handler: context.getHandler().name,
    }); // Rule 29

    return next.handle().pipe(
      tap(
        (data) => {
          const res = context.switchToHttp().getResponse();
          const { statusCode } = res;
          this.logger.info(`Response: ${method} ${url} - ${statusCode} - ${Date.now() - now}ms`, {
            method,
            url,
            statusCode,
            duration: `${Date.now() - now}ms`,
            response: data,
            context: context.getClass().name,
            handler: context.getHandler().name,
          }); // Rule 29
        },
        (error) => {
          const res = context.switchToHttp().getResponse();
          const statusCode = error.status || res.statusCode || 500;
          this.logger.error(`Error: ${method} ${url} - ${statusCode} - ${Date.now() - now}ms`, {
            method,
            url,
            statusCode,
            duration: `${Date.now() - now}ms`,
            error: error.message,
            stack: (error as Error).stack, // Rule 3
            context: context.getClass().name,
            handler: context.getHandler().name,
          }); // Rule 29
        },
      ),
    );
  }
}
