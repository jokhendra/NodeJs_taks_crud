/**
 * Full CRUD integration tests. Requires PostgreSQL (DATABASE_URL).
 * Uses X-Test-Auth header so Keycloak is not needed (only when NODE_ENV=test).
 */
import request from 'supertest';
import app from '../src/app';

const TEST_AUTH_HEADER = { 'X-Test-Auth': 'true' };

describe('Task CRUD (integration)', () => {
  let createdTaskId: string;

  it('POST /tasks creates a task', async () => {
    const res = await request(app)
      .post('/tasks')
      .set(TEST_AUTH_HEADER)
      .send({
        title: 'Integration test task',
        description: 'Created by CRUD test',
        status: 'pending',
      })
      .expect(201);

    expect(res.body).toMatchObject({
      title: 'Integration test task',
      description: 'Created by CRUD test',
      status: 'pending',
    });
    expect(res.body.id).toBeDefined();
    expect(res.body.created_at).toBeDefined();
    expect(res.body.updated_at).toBeDefined();
    createdTaskId = res.body.id;
  });

  it('GET /tasks lists tasks with pagination', async () => {
    const res = await request(app)
      .get('/tasks')
      .set(TEST_AUTH_HEADER)
      .query({ page: 1, limit: 10 })
      .expect(200);

    expect(res.body).toHaveProperty('data');
    expect(res.body).toHaveProperty('total');
    expect(res.body).toHaveProperty('page', 1);
    expect(res.body).toHaveProperty('limit', 10);
    expect(Array.isArray(res.body.data)).toBe(true);
    const created = res.body.data.find((t: { id: string }) => t.id === createdTaskId);
    expect(created).toBeDefined();
    expect(created.title).toBe('Integration test task');
  });

  it('PATCH /tasks/:id updates the task', async () => {
    const res = await request(app)
      .patch(`/tasks/${createdTaskId}`)
      .set(TEST_AUTH_HEADER)
      .send({ title: 'Updated title', status: 'in_progress' })
      .expect(200);

    expect(res.body).toMatchObject({
      id: createdTaskId,
      title: 'Updated title',
      status: 'in_progress',
    });
  });

  it('GET /tasks shows updated task', async () => {
    const res = await request(app)
      .get('/tasks')
      .set(TEST_AUTH_HEADER)
      .query({ limit: 100 })
      .expect(200);

    const task = res.body.data.find((t: { id: string }) => t.id === createdTaskId);
    expect(task).toBeDefined();
    expect(task.title).toBe('Updated title');
    expect(task.status).toBe('in_progress');
  });

  it('DELETE /tasks/:id removes the task', async () => {
    await request(app)
      .delete(`/tasks/${createdTaskId}`)
      .set(TEST_AUTH_HEADER)
      .expect(204);
  });

  it('PATCH /tasks/:id returns 404 after delete', async () => {
    const res = await request(app)
      .patch(`/tasks/${createdTaskId}`)
      .set(TEST_AUTH_HEADER)
      .send({ title: 'Gone' })
      .expect(404);

    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
