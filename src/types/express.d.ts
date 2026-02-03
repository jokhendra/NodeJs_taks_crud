declare global {
  namespace Express {
    interface Request {
      requestId?: string;
      user?: {
        sub?: string;
        realm_access?: { roles?: string[] };
        [key: string]: unknown;
      };
    }
  }
}

export {};
