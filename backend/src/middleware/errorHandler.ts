import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors.js';
import { sendError } from '../utils/apiResponse.js';
import { logger } from '../utils/logger.js';
import { ZodError } from 'zod';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  logger.error('Unhandled or application error:', err);

  if (err instanceof AppError) {
    return sendError(res, err.message, err.statusCode, err.errors);
  }

  if (err instanceof ZodError) {
    const formatted = err.issues.map((i) => ({
      field: i.path.join('.'),
      message: i.message,
    }));
    return sendError(res, 'Validation failed', 400, formatted);
  }

  // Prisma unique constraint violation or known error
  if ((err as any).code === 'P2002') {
    return sendError(
      res,
      'A unique constraint was violated. A record with this value already exists.',
      409,
      (err as any).meta
    );
  }

  const isProduction = process.env.NODE_ENV === 'production';
  return sendError(
    res,
    isProduction ? 'Internal Server Error' : err.message,
    500,
    isProduction ? undefined : { stack: err.stack }
  );
}
