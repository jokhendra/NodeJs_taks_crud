import Joi from 'joi';

export const taskStatusSchema = Joi.string()
  .valid('pending', 'in_progress', 'completed')
  .default('pending');

export const uuidParamSchema = Joi.string().uuid({ version: 'uuidv4' }).required();

export const taskIdParamsSchema = Joi.object({
  id: uuidParamSchema,
}).required();
