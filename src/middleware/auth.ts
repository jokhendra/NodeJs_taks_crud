import { Request, Response, NextFunction } from 'express';
import { auth } from 'express-oauth2-jwt-bearer';
import { UnauthorizedError } from '../errors/index.js';
import { validateAuthorizationHeader } from '../validators/auth.js';
import { config } from '../config/index.js';

if (!config.keycloak.issuerUrl) {
  console.warn('KEYCLOAK_ISSUER_URL not set; JWT auth will fail.');
}

const jwtCheck = auth({
  issuerBaseURL: config.keycloak.issuerUrl || 'http://localhost:8080/realms/master',
  audience: config.keycloak.audience,
  tokenSigningAlg: 'RS256',
});

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Test-only bypass: when NODE_ENV=test and X-Test-Auth header is set, skip JWT (for integration tests without Keycloak)
  if (
    process.env.NODE_ENV === 'test' &&
    (req.headers['x-test-auth'] === 'true' || req.headers['x-test-auth'] === '1')
  ) {
    req.user = { sub: 'test-user', realm_access: { roles: ['admin'] } };
    return next();
  }

  const authHeader = req.headers.authorization;
  try {
    validateAuthorizationHeader(authHeader);
  } catch {
    next(new UnauthorizedError('Missing or invalid Authorization header'));
    return;
  }

  jwtCheck(req, res, (err: unknown) => {
    if (err) {
      next(new UnauthorizedError('Invalid or expired access token'));
      return;
    }
    // express-oauth2-jwt-bearer sets req.auth.payload; expose as req.user for RBAC
    const auth = (req as Request & { auth?: { payload?: unknown } }).auth;
    if (auth?.payload && typeof auth.payload === 'object') {
      (req as Request).user = auth.payload as Request['user'];
    }
    next();
  });
}
