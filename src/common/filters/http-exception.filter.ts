import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import { isObject } from 'lodash'; // Rule 30

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();

    const res = exception.getResponse();
    const errorObj = isObject(res) ? (res as Record<string, any>) : { message: res }; // Rule 30

    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      ...errorObj,
    };

    this.logger.error(
      `HTTP Status: ${status} Error: ${JSON.stringify(errorResponse)}`,
      (exception as Error).stack, // Rule 3
    );

    response.status(status).json(errorResponse);
  }
}
