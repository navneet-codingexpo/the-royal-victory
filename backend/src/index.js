import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createDatabase } from './db/database.js';
import { createContactRouter } from './routes/contact.js';
import { createJoinRouter } from './routes/join.js';
import { createSeminarRouter } from './routes/seminar.js';
import { createSocialRouter } from './routes/social.js';

const PORT = Number(process.env.PORT) || 4000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const DATABASE_PATH = process.env.DATABASE_PATH || './data/contact_submissions.db';

const db = createDatabase(DATABASE_PATH);
const app = express();

app.use(helmet());
app.use(
  cors({
    origin: CLIENT_ORIGIN,
    methods: ['GET', 'POST', 'OPTIONS'],
  }),
);
app.use(express.json({ limit: '32kb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'the-royal-victory-api',
    phase: 1,
  });
});

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    message: 'Too many requests. Please try again later.',
  },
});

app.use('/api/contact', contactLimiter, createContactRouter(db));
app.use('/api/join', contactLimiter, createJoinRouter(db));
app.use('/api/seminar', contactLimiter, createSeminarRouter(db));
app.use('/api/social', createSocialRouter());

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({
    ok: false,
    message: 'Unexpected server error.',
  });
});

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
  console.log(`CORS origin: ${CLIENT_ORIGIN}`);
  console.log(`SQLite: ${DATABASE_PATH}`);
});
