import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

/** Error body shared by every AgroLink service (docs/api/README.md). */
export interface ErrorBody {
  error: { code: string; message: string; details?: string[] };
}

const DEFAULT_CODES: Record<number, string> = {
  [HttpStatus.BAD_REQUEST]: 'VALIDATION_ERROR',
  [HttpStatus.UNAUTHORIZED]: 'UNAUTHORIZED',
  [HttpStatus.FORBIDDEN]: 'FORBIDDEN',
  [HttpStatus.NOT_FOUND]: 'NOT_FOUND',
  [HttpStatus.CONFLICT]: 'CONFLICT',
  [HttpStatus.TOO_MANY_REQUESTS]: 'TOO_MANY_REQUESTS',
};

/**
 * Turns every exception into `{ "error": { "code", "message" } }`.
 * - Our own errors: `throw new ConflictException({ code: 'PHONE_ALREADY_REGISTERED', message })`.
 * - ValidationPipe errors (message is an array) become VALIDATION_ERROR with `details`.
 * - Anything else is a 500 INTERNAL_ERROR (logged, never leaked to the client).
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<Response>();
    const { status, body } = this.toBody(exception);
    // Also as a header: the gateway's auth_request drops the body but can read headers.
    res.setHeader('X-Error-Code', body.error.code);
    res.status(status).json(body);
  }

  toBody(exception: unknown): { status: number; body: ErrorBody } {
    if (!(exception instanceof HttpException)) {
      this.logger.error(exception instanceof Error ? exception.stack : String(exception));
      return {
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        body: { error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
      };
    }

    const status = exception.getStatus();
    const response = exception.getResponse();
    const fallbackCode = DEFAULT_CODES[status] ?? 'ERROR';

    if (typeof response === 'string') {
      return { status, body: { error: { code: fallbackCode, message: response } } };
    }

    const r = response as { code?: unknown; message?: unknown };
    if (Array.isArray(r.message)) {
      const details = r.message.map(String);
      return {
        status,
        body: { error: { code: 'VALIDATION_ERROR', message: details.join('; '), details } },
      };
    }

    return {
      status,
      body: {
        error: {
          code: typeof r.code === 'string' ? r.code : fallbackCode,
          message: typeof r.message === 'string' ? r.message : exception.message,
        },
      },
    };
  }
}
