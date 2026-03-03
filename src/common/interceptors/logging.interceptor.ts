import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Inject } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request, Response } from 'express';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston'; // Rule 23
import { Logger } from 'winston'; // Rule 23

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(@Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger) {} // Rule 23

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest<Request>();
    const { method, url, body, query } = req;
    const now = Date.now();

    return next.handle().pipe(
      tap((data) => {
        const res = context.switchToHttp().getResponse<Response>();
        const { statusCode } = res;
        const responseTime = Date.now() - now;

        this.logger.info( // Rule 29
          `[HTTP] ${method} ${url} - Status: ${statusCode} - Duration: ${responseTime}ms`,
          {
            method,
            url,
            query,
            body,
            statusCode,
            responseTime,
            response: data,
          },
        );
      }),
    );
  }
}
