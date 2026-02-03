import request from 'supertest';
import app from '../src/app';

describe('Task routes (require auth)', () => {
  it('POST /tasks returns 401 without Authorization header', async () => {
    const res = await request(app)
      .post('/tasks')
      .send({ title: 'Test' })
      .expect(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('GET /tasks returns 401 without Authorization header', async () => {
    const res = await request(app).get('/tasks').expect(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('PATCH /tasks/:id returns 401 without Authorization header', async () => {
    const res = await request(app)
      .patch('/tasks/550e8400-e29b-41d4-a716-446655440000')
      .send({ title: 'Updated' })
      .expect(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('DELETE /tasks/:id returns 401 without Authorization header', async () => {
    const res = await request(app)
      .delete('/tasks/550e8400-e29b-41d4-a716-446655440000')
      .expect(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('POST /tasks returns 401 with malformed Authorization header', async () => {
    const res = await request(app)
      .post('/tasks')
      .set('Authorization', 'InvalidFormat')
      .send({ title: 'Test' })
      .expect(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });
});

describe('Error response shape', () => {
  it('includes requestId in error response', async () => {
    const res = await request(app).get('/tasks');
    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('requestId');
    expect(res.body.requestId).toBeDefined();
  });
});
