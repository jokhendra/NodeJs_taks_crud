import { Request, Response } from 'express';
import * as taskService from '../services/taskService.js';

export async function createTask(req: Request, res: Response): Promise<void> {
  const { title, description, status } = req.body;
  const task = await taskService.createTask({ title, description, status });
  res.status(201).json(task);
}

export async function listTasks(req: Request, res: Response): Promise<void> {
  const { page, limit } = req.query as { page: string; limit: string };
  const pageNum = parseInt(page, 10) || 1;
  const limitNum = parseInt(limit, 10) || 10;
  const result = await taskService.listTasks(pageNum, limitNum);
  res.status(200).json(result);
}

export async function updateTask(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const { title, status } = req.body;
  const task = await taskService.updateTask(id, { title, status });
  res.status(200).json(task);
}

export async function deleteTask(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  await taskService.deleteTask(id);
  res.status(204).send();
}
