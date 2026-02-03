import { Request, Response, NextFunction } from 'express';
import { logger } from '../config/logger.js';
import { config } from '../config/index.js';
import {
  AppError,
  isAppError,
  ErrorCodes,
  ErrorDetail,
} from '../errors/index.js';

export interface ErrorResponseBody {
  success: false;
  error: {
    code: string;
    message: string;
    details?: ErrorDetail[];
    stack?: string;
  };
  requestId?: string;
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const requestId = req.requestId;
  const statusCode = isAppError(err) ? err.statusCode : 500;
  const code = isAppError(err) ? err.code : ErrorCodes.INTERNAL_ERROR;
  const message = isAppError(err) ? err.message : 'An unexpected error occurred';
  const details = isAppError(err) ? err.details : undefined;

  const logPayload: Record<string, unknown> = {
    requestId,
    statusCode,
    errorCode: code,
    message,
  };
  if (config.exposeStackInError && err instanceof Error && err.stack) {
    logPayload.stack = err.stack;
  }

  if (statusCode >= 500) {
    logger.error({ ...logPayload, err }, 'Server error');
  } else {
    logger.warn(logPayload, 'Client error');
  }

  const body: ErrorResponseBody = {
    success: false,
    error: { code, message, ...(details?.length ? { details } : {}) },
    ...(requestId ? { requestId } : {}),
  };

  if (config.exposeStackInError && err instanceof Error && err.stack) {
    body.error.stack = err.stack;
  }

  if (!res.headersSent) {
    res.status(statusCode).json(body);
  }
}
