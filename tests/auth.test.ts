import request from 'supertest';
import app from '../src/app';

describe('POST /auth/refresh', () => {
  it('returns 400 when refresh_token is missing', async () => {
    const res = await request(app).post('/auth/refresh').send({}).expect(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.message).toMatch(/validation/i);
  });

  it('returns 400 when refresh_token is empty string', async () => {
    const res = await request(app)
      .post('/auth/refresh')
      .send({ refresh_token: '' })
      .expect(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 400 when body is invalid', async () => {
    const res = await request(app)
      .post('/auth/refresh')
      .send({ token: 'x' })
      .expect(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 401 or 500 when refresh_token is invalid or Keycloak unreachable', async () => {
    const res = await request(app)
      .post('/auth/refresh')
      .send({ refresh_token: 'invalid-refresh-token' });
    expect([400, 401, 500]).toContain(res.status);
    expect(res.body.success).toBe(false);
    if (res.status === 401) {
      expect(res.body.error.code).toBe('UNAUTHORIZED');
    } else if (res.status === 500) {
      expect(res.body.error.code).toBe('INTERNAL_ERROR');
    }
  });
});
