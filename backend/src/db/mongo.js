import crypto from 'crypto';
import { MongoClient } from 'mongodb';
import { bindSeminarDatabase, prepareSeminarCollections } from './seminarStore.js';
import { bindBlogDatabase, prepareBlogCollections } from './blogStore.js';
import { bindGalleryDatabase, prepareGalleryCollections } from './galleryStore.js';
import { bindAchieverDatabase, prepareAchieverCollections } from './achieverStore.js';
import { bindLeadDatabase, prepareLeadCollections } from './leadStore.js';

let client;
let database;

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function passwordsMatch(password, stored) {
  const [salt, hash] = String(stored || '').split(':');
  if (!salt || !hash) return false;
  const next = crypto.scryptSync(password, salt, 64);
  const current = Buffer.from(hash, 'hex');
  if (next.length !== current.length) return false;
  return crypto.timingSafeEqual(next, current);
}

async function ensureAdmin(db) {
  const email = String(process.env.ADMIN_MEMBER_ID || 'teamroyalvictory@gmail.com')
    .trim()
    .toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  const admins = db.collection('admins');
  await admins.createIndex({ email: 1 }, { unique: true });
  const existing = await admins.findOne({ email });
  if (existing) return;
  await admins.insertOne({
    email,
    passwordHash: hashPassword(password),
    createdAt: new Date(),
  });
}

export async function connectMongo() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not set');
  }
  client = new MongoClient(uri);
  await client.connect();
  database = client.db(process.env.MONGODB_DB || 'royalvictory');
  bindSeminarDatabase(database);
  bindBlogDatabase(database);
  bindGalleryDatabase(database);
  bindAchieverDatabase(database);
  bindLeadDatabase(database);
  await ensureAdmin(database);
  await prepareSeminarCollections();
  await prepareBlogCollections();
  await prepareGalleryCollections();
  await prepareAchieverCollections();
  await prepareLeadCollections();
  return database;
}

export function mongoReady() {
  return Boolean(database);
}

export async function verifyAdmin(email, password) {
  if (!database) return false;
  const admin = await database.collection('admins').findOne({
    email: String(email || '').trim().toLowerCase(),
  });
  if (!admin) return false;
  return passwordsMatch(password, admin.passwordHash);
}

export async function updateAdminPassword(email, currentPassword, nextPassword) {
  if (!database) return { ok: false, reason: 'unavailable' };
  const normalized = String(email || '').trim().toLowerCase();
  const admins = database.collection('admins');
  const admin = await admins.findOne({ email: normalized });
  if (!admin || !passwordsMatch(currentPassword, admin.passwordHash)) {
    return { ok: false, reason: 'current' };
  }
  await admins.updateOne(
    { email: normalized },
    { $set: { passwordHash: hashPassword(nextPassword), passwordUpdatedAt: new Date() } },
  );
  return { ok: true };
}
