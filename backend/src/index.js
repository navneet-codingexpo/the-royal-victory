import 'dotenv/config';
import path from 'path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createDatabase } from './db/database.js';
import { connectMongo } from './db/mongo.js';
import { createContactRouter } from './routes/contact.js';
import { createJoinRouter } from './routes/join.js';
import { createSeminarRouter } from './routes/seminar.js';
import { createAdminRouter } from './routes/adminSeminar.js';
import { createSocialRouter } from './routes/social.js';
import { createBlogAdminRouter, createBlogRouter } from './routes/blog.js';
import { createGalleryAdminRouter, createGalleryRouter } from './routes/gallery.js';
import { createAchieverAdminRouter, createAchieverRouter } from './routes/achievers.js';

const PORT = Number(process.env.PORT) || 4000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const DATABASE_PATH = process.env.DATABASE_PATH || './data/contact_submissions.db';

const db = createDatabase(DATABASE_PATH);
const app = express();

app.use(helmet());
app.use(
  cors({
    origin: CLIENT_ORIGIN,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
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
app.use('/api/seminar', createSeminarRouter(db, contactLimiter));
app.use('/api/admin', createAdminRouter(db));
app.use('/api/admin/blog', createBlogAdminRouter());
app.use(
  '/api/blog/media',
  express.static(path.resolve('uploads/blog'), {
    index: false,
    fallthrough: false,
    dotfiles: 'deny',
  }),
);
app.use('/api/blog', createBlogRouter());
app.use('/api/admin/gallery', createGalleryAdminRouter());
app.use(
  '/api/gallery/media',
  express.static(path.resolve('uploads/gallery'), {
    index: false,
    fallthrough: false,
    dotfiles: 'deny',
  }),
);
app.use('/api/gallery', createGalleryRouter());
app.use('/api/admin/achievers', createAchieverAdminRouter());
app.use(
  '/api/achievers/media',
  express.static(path.resolve('uploads/achievers'), {
    index: false,
    fallthrough: false,
    dotfiles: 'deny',
  }),
);
app.use('/api/achievers', createAchieverRouter());
app.use('/api/social', createSocialRouter());

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({
    ok: false,
    message: 'Unexpected server error.',
  });
});

connectMongo()
  .then(() => {
    console.log('MongoDB: connected');
  })
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
  })
  .finally(() => {
    app.listen(PORT, () => {
      console.log(`API listening on http://localhost:${PORT}`);
      console.log(`CORS origin: ${CLIENT_ORIGIN}`);
      console.log(`SQLite: ${DATABASE_PATH}`);
    });
  });
