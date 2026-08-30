import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import * as dotenv from 'dotenv';
import healthRoutes from './routes/health.js';
import frigateRoutes from './routes/frigate.js';
import leadsRoutes from './routes/leads.js';
import { requireInternalKey } from './middlewares/internalAuth.js';

dotenv.config();

const app = express();

app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);

const corsOrigins = (process.env.CORS_ORIGINS ?? '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: corsOrigins.length > 0 ? corsOrigins : true,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-Knox-Internal-Key', 'X-Internal-Api-Key'],
  }),
);

app.use(express.json({ limit: '32kb' }));

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);

app.use('/api', healthRoutes);
app.use('/api/frigate', requireInternalKey, frigateRoutes);
app.use('/api/leads', leadsRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

export default app;
