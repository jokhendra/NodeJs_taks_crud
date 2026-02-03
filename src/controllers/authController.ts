import { Request, Response } from 'express';
import { exchangeRefreshToken } from '../services/authService.js';

export async function refresh(req: Request, res: Response): Promise<void> {
  const { refresh_token } = req.body as { refresh_token: string };
  const tokens = await exchangeRefreshToken(refresh_token);
  res.status(200).json({
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token,
    expires_in: tokens.expires_in,
  });
}
