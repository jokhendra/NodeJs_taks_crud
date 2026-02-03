import Joi from 'joi';

const bearerTokenSchema = Joi.string()
  .pattern(/^Bearer\s+.+$/)
  .required()
  .messages({
    'string.pattern.base': 'Authorization header must be "Bearer <token>"',
  });

export function validateAuthorizationHeader(value: string | undefined): void {
  const { error } = Joi.string().required().validate(value);
  if (error) throw error;
  const { error: bearerError } = bearerTokenSchema.validate(value);
  if (bearerError) throw bearerError;
  const token = value!.replace(/^Bearer\s+/i, '').trim();
  if (!token) {
    throw new Error('Token is required');
  }
}

export const refreshTokenBodySchema = Joi.object({
  refresh_token: Joi.string().min(1).trim().required().messages({
    'string.empty': 'refresh_token is required',
  }),
})
  .required()
  .unknown(false);
