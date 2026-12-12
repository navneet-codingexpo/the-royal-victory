import crypto from 'crypto';

const LEAD_ROLES = new Set(['seminar', 'inquiry', 'both']);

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

function leads() {
  return database.collection('leadUsers');
}

function leadView(doc) {
  if (!doc) return null;
  return {
    id: String(doc._id),
    name: doc.name,
    email: doc.email,
    role: doc.role,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt || null,
  };
}

export function bindLeadDatabase(db) {
  database = db;
}

export function leadDatabaseReady() {
  return Boolean(database);
}

export function isLeadRole(role) {
  return LEAD_ROLES.has(role);
}

export function leadAccessRoles(role) {
  if (role === 'both') return ['seminar', 'inquiry'];
  if (LEAD_ROLES.has(role)) return [role];
  return [];
}

export async function prepareLeadCollections() {
  await leads().createIndex({ email: 1 }, { unique: true });
}

export async function listLeadUsers() {
  const rows = await leads().find({}).sort({ createdAt: -1 }).toArray();
  return rows.map(leadView);
}

export async function findLeadByEmail(email) {
  const normalized = String(email || '').trim().toLowerCase();
  if (!normalized) return null;
  return leadView(await leads().findOne({ email: normalized }));
}

export async function verifyLeadUser(email, password) {
  const normalized = String(email || '').trim().toLowerCase();
  const doc = await leads().findOne({ email: normalized });
  if (!doc || !passwordsMatch(password, doc.passwordHash)) return null;
  return leadView(doc);
}

export async function createLeadUser({ name, email, password, role }) {
  const cleanName = String(name || '').trim().replace(/\s+/g, ' ');
  const normalized = String(email || '').trim().toLowerCase();
  const cleanRole = String(role || '').trim();
  if (cleanName.length < 2) {
    const error = new Error('Enter the person’s name.');
    error.status = 400;
    throw error;
  }
  if (!normalized || !normalized.includes('@')) {
    const error = new Error('Enter a valid email.');
    error.status = 400;
    throw error;
  }
  if (String(password || '').length < 8) {
    const error = new Error('Use a password of at least 8 characters.');
    error.status = 400;
    throw error;
  }
  if (!isLeadRole(cleanRole)) {
    const error = new Error('Choose Seminar lead, Website Inquiry lead, or both.');
    error.status = 400;
    throw error;
  }

  const existing = await leads().findOne({ email: normalized });
  if (existing) {
    const error = new Error('A lead with this email already exists.');
    error.status = 409;
    throw error;
  }

  const now = new Date();
  const id = `lead-${Date.now().toString(36)}${Math.floor(Math.random() * 36).toString(36)}`;
  await leads().insertOne({
    _id: id,
    name: cleanName,
    email: normalized,
    passwordHash: hashPassword(password),
    role: cleanRole,
    createdAt: now,
    updatedAt: now,
  });
  return leadView(await leads().findOne({ _id: id }));
}

export async function updateLeadUser(id, { name, email, password, role }) {
  const current = await leads().findOne({ _id: id });
  if (!current) return null;

  const patch = { updatedAt: new Date() };
  if (name !== undefined) {
    const cleanName = String(name || '').trim().replace(/\s+/g, ' ');
    if (cleanName.length < 2) {
      const error = new Error('Enter the person’s name.');
      error.status = 400;
      throw error;
    }
    patch.name = cleanName;
  }
  if (email !== undefined) {
    const normalized = String(email || '').trim().toLowerCase();
    if (!normalized || !normalized.includes('@')) {
      const error = new Error('Enter a valid email.');
      error.status = 400;
      throw error;
    }
    const clash = await leads().findOne({ email: normalized, _id: { $ne: id } });
    if (clash) {
      const error = new Error('A lead with this email already exists.');
      error.status = 409;
      throw error;
    }
    patch.email = normalized;
  }
  if (role !== undefined) {
    const cleanRole = String(role || '').trim();
    if (!isLeadRole(cleanRole)) {
      const error = new Error('Choose Seminar lead, Website Inquiry lead, or both.');
      error.status = 400;
      throw error;
    }
    patch.role = cleanRole;
  }
  if (password) {
    if (String(password).length < 8) {
      const error = new Error('Use a password of at least 8 characters.');
      error.status = 400;
      throw error;
    }
    patch.passwordHash = hashPassword(password);
  }

  await leads().updateOne({ _id: id }, { $set: patch });
  return leadView(await leads().findOne({ _id: id }));
}

export async function deleteLeadUser(id) {
  const result = await leads().deleteOne({ _id: id });
  return result.deletedCount > 0;
}

export async function updateLeadPassword(email, currentPassword, nextPassword) {
  const normalized = String(email || '').trim().toLowerCase();
  const doc = await leads().findOne({ email: normalized });
  if (!doc || !passwordsMatch(currentPassword, doc.passwordHash)) {
    return { ok: false, reason: 'current' };
  }
  await leads().updateOne(
    { email: normalized },
    {
      $set: {
        passwordHash: hashPassword(nextPassword),
        updatedAt: new Date(),
      },
    },
  );
  return { ok: true };
}
