import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { ValidationError as AppValidationError, ErrorDetail } from '../errors/index.js';

type ValidateSource = 'body' | 'query' | 'params';

function joiDetailsToErrorDetails(
  details: Joi.ValidationErrorItem[]
): ErrorDetail[] {
  return details.map((d) => ({
    field: d.path.join('.') || undefined,
    message: d.message,
  }));
}

export function validate(schema: Joi.Schema, source: ValidateSource = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const value = req[source];
    const { error, value: validatedValue } = schema.validate(value, {
      abortEarly: false,
      stripUnknown: source === 'body',
      convert: true,
    });
    if (error) {
      const details = joiDetailsToErrorDetails(error.details);
      next(new AppValidationError('Validation failed', details));
      return;
    }
    if (source === 'body') req.body = validatedValue as Request['body'];
  else if (source === 'query') req.query = validatedValue as Request['query'];
  else if (source === 'params') req.params = validatedValue as Request['params'];
    next();
  };
}
