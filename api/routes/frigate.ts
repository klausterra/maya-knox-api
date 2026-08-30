import { Router } from 'express';
import {
  frigateFetch,
  sanitizeCameras,
  summarizeStats,
  type FrigateConfig,
  type FrigateEvent,
  type FrigateStats,
  FrigateError,
} from '../services/frigateClient.js';

const router = Router();

router.get('/stats', async (_req, res) => {
  try {
    const stats = await frigateFetch<FrigateStats>('/api/stats');
    res.json({
      ok: true,
      summary: summarizeStats(stats),
      raw: stats,
    });
  } catch (err) {
    if (err instanceof FrigateError) {
      res.status(err.statusCode).json({ ok: false, error: err.message, code: err.code });
      return;
    }
    res.status(500).json({ ok: false, error: 'Unexpected error' });
  }
});

router.get('/cameras', async (_req, res) => {
  try {
    const config = await frigateFetch<FrigateConfig>('/api/config');
    res.json({ ok: true, cameras: sanitizeCameras(config) });
  } catch (err) {
    if (err instanceof FrigateError) {
      res.status(err.statusCode).json({ ok: false, error: err.message, code: err.code });
      return;
    }
    res.status(500).json({ ok: false, error: 'Unexpected error' });
  }
});

router.get('/events', async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 20, 100);
  try {
    const events = await frigateFetch<FrigateEvent[]>(
      `/api/events?limit=${limit}&include_cameras=1`,
    );
    const sanitized = (Array.isArray(events) ? events : []).map((e) => ({
      id: e.id,
      camera: e.camera,
      label: e.label,
      start_time: e.start_time,
      end_time: e.end_time ?? null,
      has_snapshot: e.has_snapshot ?? false,
      has_clip: e.has_clip ?? false,
      top_score: e.top_score ?? null,
    }));
    res.json({ ok: true, events: sanitized });
  } catch (err) {
    if (err instanceof FrigateError) {
      res.status(err.statusCode).json({ ok: false, error: err.message, code: err.code });
      return;
    }
    res.status(500).json({ ok: false, error: 'Unexpected error' });
  }
});

export default router;
