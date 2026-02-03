import { TaskStatus } from '@prisma/client';
import { prisma } from '../config/db.js';
import { NotFoundError } from '../errors/index.js';

export interface CreateTaskInput {
  title: string;
  description?: string | null;
  status?: TaskStatus;
}

export interface UpdateTaskInput {
  title?: string;
  status?: TaskStatus;
}

export interface ListTasksResult {
  data: Awaited<ReturnType<typeof prisma.task.findMany>>;
  total: number;
  page: number;
  limit: number;
}

export async function createTask(input: CreateTaskInput) {
  return prisma.task.create({
    data: {
      title: input.title,
      description: input.description ?? undefined,
      status: input.status ?? 'pending',
    },
  });
}

export async function listTasks(page: number, limit: number): Promise<ListTasksResult> {
  const [data, total] = await Promise.all([
    prisma.task.findMany({
      orderBy: { created_at: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.task.count(),
  ]);
  return { data, total, page, limit };
}

export async function getTaskById(id: string) {
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task) throw new NotFoundError('Task not found');
  return task;
}

export async function updateTask(id: string, input: UpdateTaskInput) {
  await getTaskById(id);
  return prisma.task.update({
    where: { id },
    data: input,
  });
}

export async function deleteTask(id: string): Promise<void> {
  await getTaskById(id);
  await prisma.task.delete({ where: { id } });
}
