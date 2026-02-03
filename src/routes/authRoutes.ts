import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { refreshTokenBodySchema } from '../validators/auth.js';
import * as authController from '../controllers/authController.js';

const router = Router();

router.post(
  '/refresh',
  validate(refreshTokenBodySchema, 'body'),
  asyncHandler(authController.refresh)
);

export const authRoutes = router;
