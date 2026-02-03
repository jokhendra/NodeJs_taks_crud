import request from 'supertest';
import app from '../src/app';

describe('Error handler', () => {
  it('returns consistent error shape for validation errors', async () => {
    const res = await request(app).post('/auth/refresh').send({});
    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      success: false,
      error: expect.objectContaining({
        code: 'VALIDATION_ERROR',
        message: expect.any(String),
      }),
      requestId: expect.any(String),
    });
    if (res.body.error.details) {
      expect(Array.isArray(res.body.error.details)).toBe(true);
    }
  });

  it('returns JSON content-type for errors', async () => {
    const res = await request(app).post('/auth/refresh').send({});
    expect(res.headers['content-type']).toMatch(/application\/json/);
  });
});
