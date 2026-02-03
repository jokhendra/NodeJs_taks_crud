import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { authMiddleware } from '../middleware/auth.js';
import { requireTaskViewer, requireTaskEditor } from '../middleware/rbac.js';
import {
  createTaskBodySchema,
  updateTaskBodySchema,
  listTasksQuerySchema,
} from '../validators/task.js';
import { taskIdParamsSchema } from '../validators/common.js';
import * as taskController from '../controllers/taskController.js';

const router = Router();

router.use(authMiddleware);

router.post(
  '/',
  requireTaskEditor,
  validate(createTaskBodySchema, 'body'),
  asyncHandler(taskController.createTask)
);

router.get(
  '/',
  requireTaskViewer,
  validate(listTasksQuerySchema, 'query'),
  asyncHandler(taskController.listTasks)
);

router.patch(
  '/:id',
  requireTaskEditor,
  validate(taskIdParamsSchema, 'params'),
  validate(updateTaskBodySchema, 'body'),
  asyncHandler(taskController.updateTask)
);

router.delete(
  '/:id',
  requireTaskEditor,
  validate(taskIdParamsSchema, 'params'),
  asyncHandler(taskController.deleteTask)
);

export const taskRoutes = router;
