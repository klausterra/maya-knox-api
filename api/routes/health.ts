import { Router } from 'express';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'maya-knox-api',
    version: '0.1.0',
    frigateConfigured: Boolean(process.env.FRIGATE_BASE_URL),
  });
});

export default router;
