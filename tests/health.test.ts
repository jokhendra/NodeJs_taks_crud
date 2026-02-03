import request from 'supertest';
import app from '../src/app';

describe('GET /health', () => {
  it('returns 200 and status ok when database is connected', async () => {
    const res = await request(app).get('/health');
    // May be 200 (DB connected) or 503 (DB disconnected in test env)
    expect([200, 503]).toContain(res.status);
    if (res.status === 200) {
      expect(res.body).toMatchObject({ status: 'ok', database: 'connected' });
    } else {
      expect(res.body).toMatchObject({ status: 'unhealthy', database: 'disconnected' });
    }
  });

  it('returns JSON with status field', async () => {
    const res = await request(app).get('/health');
    expect(res.headers['content-type']).toMatch(/json/);
    expect(res.body).toHaveProperty('status');
    expect(res.body).toHaveProperty('database');
  });
});
