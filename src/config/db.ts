// PrismaClient is generated into .prisma/client; @prisma/client re-exports it. With NodeNext moduleResolution, TS can miss the re-export.
import { PrismaClient } from '@prisma/client';
import { logger } from './logger.js';

const prisma = new PrismaClient({
  log: [
    { emit: 'event', level: 'query' },
    { emit: 'stdout', level: 'error' },
    { emit: 'stdout', level: 'warn' },
  ],
});


if (process.env.NODE_ENV !== 'production') {
  (prisma as unknown as { $on: (event: string, cb: (e: { query: string }) => void) => void }).$on(
    'query',
    (e: { query: string }) => logger.debug({ query: e.query }, 'prisma query')
  );
}

export { prisma };
