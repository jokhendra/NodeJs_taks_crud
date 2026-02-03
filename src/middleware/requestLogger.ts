import { Request, Response, NextFunction } from 'express';
import { logger } from '../config/logger.js';

export function requestLoggerMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const start = Date.now();
  const requestId = req.requestId;
  const userId = req.user?.sub;

  logger.info(
    {
      requestId,
      method: req.method,
      path: req.path,
      url: req.originalUrl,
      ...(userId ? { userId } : {}),
    },
    'Request started'
  );

  res.on('finish', () => {
    const durationMs = Date.now() - start;
    logger.info(
      {
        requestId,
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        durationMs,
      },
      'Request completed'
    );
  });

  next();
}
