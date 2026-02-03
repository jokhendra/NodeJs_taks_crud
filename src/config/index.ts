import { config as loadEnv } from 'dotenv';

loadEnv();

export const config = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: parseInt(process.env.PORT ?? '3000', 10),
  databaseUrl: process.env.DATABASE_URL ?? '',
  keycloak: {
    issuerUrl: process.env.KEYCLOAK_ISSUER_URL ?? '',
    tokenUrl: process.env.KEYCLOAK_TOKEN_URL ?? '',
    clientId: process.env.KEYCLOAK_CLIENT_ID ?? '',
    clientSecret: process.env.KEYCLOAK_CLIENT_SECRET ?? '',
    audience: process.env.KEYCLOAK_AUDIENCE ?? 'account',
  },
  exposeStackInError: process.env.EXPOSE_STACK_IN_ERROR === 'true',
} as const;
