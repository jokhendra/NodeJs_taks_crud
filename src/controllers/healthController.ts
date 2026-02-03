import { Request, Response } from 'express';
import { prisma } from '../config/db.js';

export async function getHealth(_req: Request, res: Response): Promise<void> {
  let dbStatus: 'connected' | 'disconnected' = 'disconnected';
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbStatus = 'connected';
  } catch {
    // leave as disconnected
  }

  if (dbStatus === 'disconnected') {
    res.status(503).json({
      status: 'unhealthy',
      database: 'disconnected',
    });
    return;
  }

  res.status(200).json({
    status: 'ok',
    database: 'connected',
  });
}
