import Joi from 'joi';
import { taskStatusSchema } from './common.js';

const titleSchema = Joi.string().max(500).trim().required();
const descriptionSchema = Joi.string().max(5000).trim().allow('', null).optional();

export const createTaskBodySchema = Joi.object({
  title: titleSchema,
  description: descriptionSchema,
  status: taskStatusSchema,
})
  .required()
  .unknown(false);

export const updateTaskBodySchema = Joi.object({
  title: Joi.string().max(500).trim().optional(),
  status: taskStatusSchema.optional(),
})
  .min(1)
  .required()
  .unknown(false);

export const listTasksQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
})
  .required()
  .unknown(true);
