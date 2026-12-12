import crypto from 'crypto';

const ADMIN_ID = process.env.ADMIN_MEMBER_ID || 'teamroyalvictory@gmail.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'DataCET@12';
const ADMIN_SECRET = process.env.ADMIN_SECRET || 'trv-seminar-admin-local';

function signature(memberId) {
  return crypto.createHmac('sha256', ADMIN_SECRET).update(memberId).digest('hex');
}

export function adminCredentials() {
  return { memberId: ADMIN_ID, password: ADMIN_PASSWORD };
}

export function createAdminToken(memberId) {
  return `${memberId}.${signature(memberId)}`;
}

export function readAdminToken(header) {
  const raw = String(header || '').replace(/^Bearer\s+/i, '').trim();
  const splitAt = raw.lastIndexOf('.');
  if (splitAt <= 0) return null;

  const memberId = raw.slice(0, splitAt);
  const sig = raw.slice(splitAt + 1);
  const expected = signature(memberId);
  const given = Buffer.from(sig);
  const wanted = Buffer.from(expected);

  if (given.length !== wanted.length || !crypto.timingSafeEqual(given, wanted)) {
    return null;
  }

  if (memberId !== ADMIN_ID) return null;
  return memberId;
}

export function requireAdmin(req, res, next) {
  const memberId = readAdminToken(req.get('authorization'));
  if (!memberId) {
    return res.status(401).json({
      ok: false,
      message: 'Sign in again to manage seminars.',
    });
  }

  req.adminId = memberId;
  return next();
}
