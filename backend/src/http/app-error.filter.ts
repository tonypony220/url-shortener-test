import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';
import { AppError, type AppErrorCode } from '../domain/errors';

// the only place that knows domain codes have HTTP statuses. Spelled out as a full Record
// on purpose: a new code stops compiling here until someone decides what it means over HTTP.
const STATUS: Record<AppErrorCode, number> = {
  invalid_url: HttpStatus.BAD_REQUEST,
  invalid_slug: HttpStatus.BAD_REQUEST,
  reserved_slug: HttpStatus.BAD_REQUEST,
  slug_taken: HttpStatus.CONFLICT,
};

@Catch(AppError)
export class AppErrorFilter implements ExceptionFilter {
  catch(error: AppError, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();

    // the code is for the client's code, the message is for whoever is reading the response
    response.status(STATUS[error.code]).json({ code: error.code, message: error.message });
  }
}
