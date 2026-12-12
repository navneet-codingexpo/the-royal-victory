import crypto from 'crypto';
import { findLeadByEmail, leadAccessRoles, leadDatabaseReady } from '../db/leadStore.js';

const ADMIN_ID = process.env.ADMIN_MEMBER_ID || 'teamroyalvictory@gmail.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'DataCET@12';
const ADMIN_SECRET = process.env.ADMIN_SECRET || 'trv-seminar-admin-local';
const STAFF_ROLES = new Set(['admin', 'seminar', 'inquiry', 'both']);

function signature(payload) {
  return crypto.createHmac('sha256', ADMIN_SECRET).update(payload).digest('hex');
}

export function adminCredentials() {
  return { memberId: ADMIN_ID, password: ADMIN_PASSWORD };
}

export function createAdminToken(memberId, role = 'admin') {
  const email = String(memberId || '').trim().toLowerCase();
  const cleanRole = STAFF_ROLES.has(role) ? role : 'admin';
  const payload = `${email}.${cleanRole}`;
  return `${payload}.${signature(payload)}`;
}

export function readAdminToken(header) {
  const raw = String(header || '').replace(/^Bearer\s+/i, '').trim();
  const sigAt = raw.lastIndexOf('.');
  if (sigAt <= 0) return null;
  const roleAt = raw.lastIndexOf('.', sigAt - 1);
  if (roleAt <= 0) return null;

  const email = raw.slice(0, roleAt);
  const role = raw.slice(roleAt + 1, sigAt);
  const sig = raw.slice(sigAt + 1);
  if (!email || !STAFF_ROLES.has(role)) return null;

  const expected = signature(`${email}.${role}`);
  const given = Buffer.from(sig);
  const wanted = Buffer.from(expected);
  if (given.length !== wanted.length || !crypto.timingSafeEqual(given, wanted)) {
    return null;
  }

  return { email, role };
}

function attachStaff(req, staff) {
  req.adminId = staff.email;
  req.staffRole = staff.role;
  req.staff = staff;
}

async function resolveLiveStaff(staff) {
  if (!staff) return null;
  if (staff.role === 'admin' || staff.email === String(ADMIN_ID).trim().toLowerCase()) {
    return { email: staff.email, role: 'admin', name: 'Admin' };
  }
  if (!leadDatabaseReady()) {
    return { email: staff.email, role: staff.role, name: '' };
  }
  const lead = await findLeadByEmail(staff.email);
  if (!lead) return null;
  return { email: lead.email, role: lead.role, name: lead.name || '' };
}

function roleAllows(staffRole, requiredRoles) {
  if (staffRole === 'admin') return true;
  if (!requiredRoles.length) return STAFF_ROLES.has(staffRole);
  const access = new Set(leadAccessRoles(staffRole));
  return requiredRoles.some((role) => access.has(role));
}

export function requireAdmin(req, res, next) {
  Promise.resolve()
    .then(async () => {
      const staff = readAdminToken(req.get('authorization'));
      const live = await resolveLiveStaff(staff);
      if (!live || live.role !== 'admin') {
        return res.status(401).json({
          ok: false,
          message: 'Sign in again to manage this section.',
        });
      }
      attachStaff(req, live);
      return next();
    })
    .catch((error) => {
      console.error(error);
      return res.status(500).json({
        ok: false,
        message: 'Unable to verify access.',
      });
    });
}

export function requireStaff(...roles) {
  const required = roles.filter(Boolean);
  return (req, res, next) => {
    Promise.resolve()
      .then(async () => {
        const staff = readAdminToken(req.get('authorization'));
        if (!staff) {
          return res.status(401).json({
            ok: false,
            message: 'Sign in again to manage this section.',
          });
        }
        const live = await resolveLiveStaff(staff);
        if (!live) {
          return res.status(401).json({
            ok: false,
            message: 'Sign in again to manage this section.',
          });
        }
        if (!roleAllows(live.role, required)) {
          return res.status(403).json({
            ok: false,
            message: 'You do not have access to this section.',
          });
        }
        attachStaff(req, live);
        return next();
      })
      .catch((error) => {
        console.error(error);
        return res.status(500).json({
          ok: false,
          message: 'Unable to verify access.',
        });
      });
  };
}
