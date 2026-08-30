import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import app from '../../app.js';

describe('GET /api/health', () => {
  it('returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('maya-knox-api');
  });
});

describe('GET /api/frigate/stats', () => {
  beforeEach(() => {
    process.env.KNOX_INTERNAL_API_KEY = 'test-key';
    process.env.FRIGATE_BASE_URL = 'http://frigate.test';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('requires internal key', async () => {
    const res = await request(app).get('/api/frigate/stats');
    expect(res.status).toBe(401);
  });

  it('proxies stats when frigate responds', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          cameras: { front: { camera_fps: 5, process_fps: 5 } },
          service: { uptime: 100, version: '0.14.0' },
        }),
      }),
    );

    const res = await request(app)
      .get('/api/frigate/stats')
      .set('x-knox-internal-key', 'test-key');

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.summary.cameraCount).toBe(1);
  });
});
