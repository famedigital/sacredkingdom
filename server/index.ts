import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import fs from 'node:fs';
import { env } from './lib/env.js';
import { authRouter } from './routes/auth.js';
import { publicRouter } from './routes/public.js';
import { adminCmsRouter } from './routes/admin-cms.js';
import { adminCrmOpsRouter } from './routes/admin-crm-ops.js';

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 240,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

// API Routes
app.use('/api/auth', authRouter);
app.use('/api', publicRouter);
app.use('/api', adminCmsRouter);
app.use('/api', adminCrmOpsRouter);

// Production SPA serving (non-Vercel standalone Node mode)
if (env.NODE_ENV === 'production' && !process.env.VERCEL) {
  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }
}

if (!process.env.VERCEL) {
  app.listen(env.PORT, () => {
    console.log(`[Sacred Kingdom 2027 API] running on http://localhost:${env.PORT}`);
  });
}

export default app;
