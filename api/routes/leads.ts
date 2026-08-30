import { Router } from 'express';
import { z } from 'zod';
import { getFirestore } from '../services/firestore.js';

const leadSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(200),
  phone: z.string().max(40).optional(),
  message: z.string().min(5).max(2000),
  source: z.string().max(80).optional(),
});

const router = Router();

router.post('/', async (req, res) => {
  const parsed = leadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, error: 'Invalid payload', details: parsed.error.flatten() });
    return;
  }

  const payload = {
    ...parsed.data,
    createdAt: new Date().toISOString(),
    status: 'new',
  };

  try {
    const db = getFirestore();
    const doc = await db.collection('leads').add(payload);
    res.status(201).json({ ok: true, id: doc.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to save lead';
    res.status(503).json({ ok: false, error: message });
  }
});

export default router;
