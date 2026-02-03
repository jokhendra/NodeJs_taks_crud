import { Request, Response, NextFunction } from 'express';
import { ForbiddenError } from '../errors/index.js';

const TASK_VIEWER_ROLES = ['task_viewer', 'task_editor', 'admin'];
const TASK_EDITOR_ROLES = ['task_editor', 'admin'];

export function requireTaskViewer(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const roles = req.user?.realm_access?.roles ?? [];
  const hasRole = TASK_VIEWER_ROLES.some((r) => roles.includes(r));
  if (!hasRole) {
    next(new ForbiddenError('Insufficient permissions to view tasks'));
    return;
  }
  next();
}

export function requireTaskEditor(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const roles = req.user?.realm_access?.roles ?? [];
  const hasRole = TASK_EDITOR_ROLES.some((r) => roles.includes(r));
  if (!hasRole) {
    next(new ForbiddenError('Insufficient permissions to modify tasks'));
    return;
  }
  next();
}
