import axios from 'axios';
import { config } from '../config/index.js';
import { UnauthorizedError } from '../errors/index.js';

export interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
}

export async function exchangeRefreshToken(
  refreshToken: string
): Promise<TokenResponse> {
  const { tokenUrl, clientId, clientSecret } = config.keycloak;
  if (!tokenUrl || !clientId || !clientSecret) {
    throw new UnauthorizedError('Auth configuration incomplete');
  }

  const params = new URLSearchParams({
    grant_type: 'refresh_token',
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
  });

  try {
    const { data } = await axios.post<{
      access_token: string;
      refresh_token?: string;
      expires_in: number;
    }>(tokenUrl, params, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      timeout: 10000,
    });
    return {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_in: data.expires_in,
    };
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 400) {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }
    throw err;
  }
}
