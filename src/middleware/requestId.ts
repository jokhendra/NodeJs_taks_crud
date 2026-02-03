import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'node:crypto';

const HEADER_REQUEST_ID = 'x-request-id';

export function requestIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const id = (req.headers[HEADER_REQUEST_ID] as string) || randomUUID();
  req.requestId = id;
  res.setHeader(HEADER_REQUEST_ID, id);
  next();
}
