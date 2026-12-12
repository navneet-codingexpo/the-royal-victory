import { Router } from 'express';
import { z } from 'zod';
import { createAdminToken, requireAdmin, requireStaff } from '../middleware/requireAdmin.js';
import { mongoReady, updateAdminPassword, verifyAdmin } from '../db/mongo.js';
import { blogDatabaseReady, countPosts } from '../db/blogStore.js';
import { countPhotos, galleryDatabaseReady } from '../db/galleryStore.js';
import {
  createLeadUser,
  deleteLeadUser,
  leadDatabaseReady,
  listLeadUsers,
  updateLeadPassword,
  updateLeadUser,
  verifyLeadUser,
} from '../db/leadStore.js';
import {
  createSeminar,
  deleteRegistration,
  deleteSeminar,
  findRegistration,
  findSeminar,
  listRegistrations,
  listSeminars,
  seminarDatabaseReady,
  seminarSummary,
  setSeminarStatus,
  updateRegistration,
  updateSeminar,
} from '../db/seminarStore.js';

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

const eventSchema = z.object({
  title: z.string().trim().min(2, 'Enter an event title.').max(160),
  date: z.string().trim().regex(datePattern, 'Enter a valid date.'),
  place: z.string().trim().min(2, 'Enter a venue.').max(120),
});

const registrationSchema = z.object({
  eventId: z.string().trim().max(40).optional().or(z.literal('')),
  fullName: z.string().trim().min(2).max(100),
  mobile: z.string().trim().regex(/^\d{10}$/, 'Enter a 10-digit mobile number.'),
  email: z.string().trim().email().max(254),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  occupation: z.string().trim().min(1).max(40),
  experience: z.string().trim().min(1).max(40),
  focusArea: z.string().trim().min(1).max(40),
  expectation: z.string().trim().min(10).max(1000),
});

function isRealDate(value) {
  const parsed = new Date(`${value}T12:00:00`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function validationError(res, result) {
  const issues = result.error.issues || result.error.errors || [];
  return res.status(400).json({
    ok: false,
    message: issues[0]?.message || 'Please check the details and try again.',
  });
}

function newEventId() {
  return `sm-${Date.now().toString(36)}${Math.floor(Math.random() * 36).toString(36)}`;
}

export function createAdminRouter(db) {
  const router = Router();

  router.get('/me', requireStaff(), async (req, res) => {
    try {
      const token = createAdminToken(req.adminId, req.staffRole);
      return res.json({
        ok: true,
        memberId: req.adminId,
        role: req.staffRole,
        name: req.staff?.name || '',
        token,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ ok: false, message: 'Unable to refresh the session.' });
    }
  });

  router.post('/login', async (req, res) => {
    const memberId = String(req.body?.memberId || '').trim();
    const password = String(req.body?.password || '');

    if (!mongoReady()) {
      return res.status(503).json({
        ok: false,
        message: 'The sign-in database is unavailable. Please try again shortly.',
      });
    }

    try {
      const ok = await verifyAdmin(memberId, password);
      if (ok) {
        return res.json({
          ok: true,
          memberId,
          role: 'admin',
          name: 'Admin',
          token: createAdminToken(memberId, 'admin'),
        });
      }

      if (leadDatabaseReady()) {
        const lead = await verifyLeadUser(memberId, password);
        if (lead) {
          return res.json({
            ok: true,
            memberId: lead.email,
            role: lead.role,
            name: lead.name,
            token: createAdminToken(lead.email, lead.role),
          });
        }
      }

      return res.status(401).json({
        ok: false,
        message: 'Email or password is incorrect.',
      });
    } catch (error) {
      console.error('Admin login failed:', error);
      return res.status(500).json({
        ok: false,
        message: 'Unable to check the sign-in database.',
      });
    }
  });

  router.post('/password', requireStaff(), async (req, res) => {
    const currentPassword = String(req.body?.currentPassword || '');
    const newPassword = String(req.body?.newPassword || '');

    if (newPassword.length < 8 || newPassword.length > 128) {
      return res.status(400).json({
        ok: false,
        message: 'Use a new password of at least 8 characters.',
      });
    }
    if (newPassword === currentPassword) {
      return res.status(400).json({
        ok: false,
        message: 'Choose a new password that is different from the current one.',
      });
    }
    if (!mongoReady()) {
      return res.status(503).json({
        ok: false,
        message: 'The sign-in database is unavailable. Please try again shortly.',
      });
    }

    try {
      const result =
        req.staffRole === 'admin'
          ? await updateAdminPassword(req.adminId, currentPassword, newPassword)
          : await updateLeadPassword(req.adminId, currentPassword, newPassword);
      if (!result.ok) {
        return res.status(result.reason === 'current' ? 401 : 503).json({
          ok: false,
          message:
            result.reason === 'current'
              ? 'The current password is incorrect.'
              : 'The sign-in database is unavailable. Please try again shortly.',
        });
      }
      return res.json({ ok: true, message: 'Password updated.' });
    } catch (error) {
      console.error('Admin password update failed:', error);
      return res.status(500).json({
        ok: false,
        message: 'Unable to update the password.',
      });
    }
  });

  router.get('/leads', requireAdmin, async (_req, res) => {
    if (!leadDatabaseReady()) {
      return res.status(503).json({ ok: false, message: 'Lead management is unavailable.' });
    }
    try {
      return res.json({ ok: true, leads: await listLeadUsers() });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ ok: false, message: 'Unable to load lead users.' });
    }
  });

  router.post('/leads', requireAdmin, async (req, res) => {
    if (!leadDatabaseReady()) {
      return res.status(503).json({ ok: false, message: 'Lead management is unavailable.' });
    }
    try {
      const lead = await createLeadUser({
        name: req.body?.name,
        email: req.body?.email,
        password: req.body?.password,
        role: req.body?.role,
      });
      return res.status(201).json({ ok: true, lead });
    } catch (error) {
      return res.status(error.status || 500).json({
        ok: false,
        message: error.message || 'Unable to add this lead user.',
      });
    }
  });

  router.patch('/leads/:id', requireAdmin, async (req, res) => {
    if (!leadDatabaseReady()) {
      return res.status(503).json({ ok: false, message: 'Lead management is unavailable.' });
    }
    try {
      const lead = await updateLeadUser(req.params.id, {
        name: req.body?.name,
        email: req.body?.email,
        password: req.body?.password,
        role: req.body?.role,
      });
      if (!lead) {
        return res.status(404).json({ ok: false, message: 'Lead user not found.' });
      }
      return res.json({ ok: true, lead });
    } catch (error) {
      return res.status(error.status || 500).json({
        ok: false,
        message: error.message || 'Unable to update this lead user.',
      });
    }
  });

  router.delete('/leads/:id', requireAdmin, async (req, res) => {
    if (!leadDatabaseReady()) {
      return res.status(503).json({ ok: false, message: 'Lead management is unavailable.' });
    }
    try {
      const removed = await deleteLeadUser(req.params.id);
      if (!removed) {
        return res.status(404).json({ ok: false, message: 'Lead user not found.' });
      }
      return res.json({ ok: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ ok: false, message: 'Unable to remove this lead user.' });
    }
  });

  router.get('/inquiries', requireStaff('inquiry'), (_req, res) => {
    return res.json({ ok: true, inquiries: listInquiries(db) });
  });

  router.patch('/inquiries/:id', requireStaff('inquiry'), (req, res) => {
    const target = parseInquiryId(req.params.id);
    if (!target) {
      return res.status(404).json({ ok: false, message: 'Inquiry not found.' });
    }

    const leadStatus = req.body?.leadStatus;
    const hasStatus = leadStatus !== undefined;
    const hasRemark = req.body?.remark !== undefined;
    if (hasStatus && !['new', 'lead'].includes(leadStatus)) {
      return res.status(400).json({ ok: false, message: 'Choose New or Lead.' });
    }
    const remark = hasRemark ? String(req.body.remark).trim().slice(0, 2000) : null;
    if (!hasStatus && !hasRemark) {
      return res.status(400).json({ ok: false, message: 'Nothing to update.' });
    }

    const table = target.source === 'join' ? 'join_registrations' : 'contact_submissions';
    const assignments = [];
    const values = [];
    if (hasStatus) {
      assignments.push('lead_status = ?');
      values.push(leadStatus);
    }
    if (hasRemark) {
      assignments.push('remark = ?');
      values.push(remark);
    }
    values.push(target.recordId);
    const result = db.prepare(`UPDATE ${table} SET ${assignments.join(', ')} WHERE id = ?`).run(...values);
    if (!result.changes) {
      return res.status(404).json({ ok: false, message: 'Inquiry not found.' });
    }

    const inquiry = listInquiries(db).find((item) => item.id === req.params.id);
    return res.json({ ok: true, inquiry });
  });

  router.use('/seminar', createSeminarAdminRouter(db));
  return router;
}

function parseInquiryId(value) {
  const match = String(value || '').match(/^(contact|join)-(\d+)$/);
  if (!match) return null;
  return { source: match[1], recordId: Number(match[2]) };
}

function leadStatusOf(value) {
  return value === 'lead' ? 'lead' : 'new';
}

function listInquiries(db) {
  const contacts = db
    .prepare(
      `SELECT id, name, email, phone, enquiry_type, message, lead_status, remark, created_at
       FROM contact_submissions`,
    )
    .all()
    .map((row) => ({
      id: `contact-${row.id}`,
      source: 'contact',
      name: row.name,
      email: row.email,
      phone: row.phone || '',
      enquiryType: row.enquiry_type,
      message: row.message,
      createdAt: row.created_at,
      leadStatus: leadStatusOf(row.lead_status),
      remark: row.remark || '',
      details: null,
    }));

  const joins = db
    .prepare(
      `SELECT id, full_name, mobile, email, city, state, education, occupation, experience,
              company_name, awpl_awareness, interest, lead_status, remark, created_at
       FROM join_registrations`,
    )
    .all()
    .map((row) => ({
      id: `join-${row.id}`,
      source: 'join',
      name: row.full_name,
      email: row.email,
      phone: row.mobile,
      enquiryType: 'join-our-team',
      message: row.interest,
      createdAt: row.created_at,
      leadStatus: leadStatusOf(row.lead_status),
      remark: row.remark || '',
      details: {
        city: row.city,
        state: row.state,
        education: row.education,
        occupation: row.occupation,
        experience: row.experience,
        companyName: row.company_name || '',
        awplAwareness: row.awpl_awareness,
        interest: row.interest,
      },
    }));

  return [...contacts, ...joins].sort((left, right) => {
    if (left.createdAt === right.createdAt) return right.id.localeCompare(left.id);
    return right.createdAt > left.createdAt ? 1 : -1;
  });
}

function unavailable(res) {
  return res.status(503).json({
    ok: false,
    message: 'The seminar database is unavailable. Please try again shortly.',
  });
}

function countEnquiries(db) {
  const contacts = db.prepare('SELECT COUNT(*) AS total FROM contact_submissions').get().total;
  const joins = db.prepare('SELECT COUNT(*) AS total FROM join_registrations').get().total;
  return contacts + joins;
}

function createSeminarAdminRouter(db) {
  const router = Router();
  router.use(requireStaff('seminar'));

  router.get('/summary', async (_req, res) => {
    try {
      const registrations = seminarDatabaseReady() ? (await seminarSummary()).registrations : 0;
      const galleryPhotos = galleryDatabaseReady() ? await countPhotos() : 0;
      const blogPhotos = blogDatabaseReady() ? await countPosts() : 0;
      return res.json({
        ok: true,
        registrations,
        galleryPhotos,
        blogPhotos,
        enquiries: countEnquiries(db),
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ ok: false, message: 'Unable to load dashboard totals.' });
    }
  });

  router.get('/events', async (_req, res) => {
    if (!seminarDatabaseReady()) return unavailable(res);
    try {
      return res.json({ ok: true, events: await listSeminars() });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ ok: false, message: 'Unable to load seminars.' });
    }
  });

  router.post('/events', async (req, res) => {
    if (req.staffRole !== 'admin') {
      return res.status(403).json({ ok: false, message: 'You do not have access to this section.' });
    }
    if (!seminarDatabaseReady()) return unavailable(res);
    const result = eventSchema.safeParse(req.body);
    if (!result.success) return validationError(res, result);
    if (!isRealDate(result.data.date)) {
      return res.status(400).json({ ok: false, message: 'Enter a valid date.' });
    }

    try {
      const event = await createSeminar({
        id: newEventId(),
        title: result.data.title,
        date: result.data.date,
        place: result.data.place,
        status: 'published',
      });
      return res.status(201).json({ ok: true, event });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ ok: false, message: 'Unable to publish this seminar.' });
    }
  });

  router.patch('/events/:id', async (req, res) => {
    if (req.staffRole !== 'admin') {
      return res.status(403).json({ ok: false, message: 'You do not have access to this section.' });
    }
    if (!seminarDatabaseReady()) return unavailable(res);
    const current = await findSeminar(req.params.id);
    if (!current) {
      return res.status(404).json({ ok: false, message: 'Event not found.' });
    }

    try {
      if (req.body?.status) {
        const status = String(req.body.status);
        if (!['published', 'disabled'].includes(status)) {
          return res.status(400).json({ ok: false, message: 'Choose publish or disable.' });
        }
        const event = await setSeminarStatus(current.id, status);
        return res.json({ ok: true, event });
      }

      const result = eventSchema.safeParse(req.body);
      if (!result.success) return validationError(res, result);
      if (!isRealDate(result.data.date)) {
        return res.status(400).json({ ok: false, message: 'Enter a valid date.' });
      }

      const event = await updateSeminar(current.id, result.data);
      return res.json({ ok: true, event });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ ok: false, message: 'Unable to update this seminar.' });
    }
  });

  router.delete('/events/:id', async (req, res) => {
    if (req.staffRole !== 'admin') {
      return res.status(403).json({ ok: false, message: 'You do not have access to this section.' });
    }
    if (!seminarDatabaseReady()) return unavailable(res);
    try {
      const removed = await deleteSeminar(req.params.id);
      if (!removed) {
        return res.status(404).json({ ok: false, message: 'Event not found.' });
      }
      return res.json({ ok: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ ok: false, message: 'Unable to delete this seminar.' });
    }
  });

  router.get('/registrations', async (_req, res) => {
    if (!seminarDatabaseReady()) return unavailable(res);
    try {
      return res.json({ ok: true, registrations: await listRegistrations() });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ ok: false, message: 'Unable to load registrations.' });
    }
  });

  router.patch('/registrations/:id', async (req, res) => {
    if (!seminarDatabaseReady()) return unavailable(res);
    const current = await findRegistration(req.params.id);
    if (!current) {
      return res.status(404).json({ ok: false, message: 'Registration not found.' });
    }

    try {
      if (req.body && Object.prototype.hasOwnProperty.call(req.body, 'remark') && !req.body.fullName) {
        const remark = String(req.body.remark ?? '').trim().slice(0, 2000);
        const registration = await updateRegistration(current.id, { remark });
        return res.json({ ok: true, registration });
      }

      if (req.body?.status && !req.body.fullName) {
        const status = String(req.body.status);
        if (!['active', 'disabled'].includes(status)) {
          return res.status(400).json({ ok: false, message: 'Choose an active or disabled status.' });
        }
        const registration = await updateRegistration(current.id, { status });
        return res.json({ ok: true, registration });
      }

      const result = registrationSchema.safeParse(req.body);
      if (!result.success) return validationError(res, result);

      const eventId = result.data.eventId || '';
      let eventTitle = '';
      let eventDate = '';
      let eventPlace = '';
      if (eventId) {
        const event = await findSeminar(eventId);
        if (!event) {
          return res.status(400).json({ ok: false, message: 'Choose a seminar from the list.' });
        }
        eventTitle = event.title;
        eventDate = event.date;
        eventPlace = event.place;
      }

      const registration = await updateRegistration(current.id, {
        eventId,
        eventTitle,
        eventDate,
        eventPlace,
        fullName: result.data.fullName,
        mobile: result.data.mobile.replace(/\s/g, ''),
        email: result.data.email.toLowerCase(),
        city: result.data.city,
        state: result.data.state,
        occupation: result.data.occupation,
        experience: result.data.experience,
        focusArea: result.data.focusArea,
        expectation: result.data.expectation,
      });
      return res.json({ ok: true, registration });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ ok: false, message: 'Unable to update this registration.' });
    }
  });

  router.delete('/registrations/:id', async (req, res) => {
    if (!seminarDatabaseReady()) return unavailable(res);
    try {
      const removed = await deleteRegistration(req.params.id);
      if (!removed) {
        return res.status(404).json({ ok: false, message: 'Registration not found.' });
      }
      return res.json({ ok: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ ok: false, message: 'Unable to delete this registration.' });
    }
  });

  return router;
}
