import { Router } from 'express';
import crypto from 'crypto';
import { validateSeminar } from '../middleware/validateSeminar.js';
import {
  createRegistration,
  findSeminar,
  listPublishedSeminars,
  recentDuplicate,
  seminarDatabaseReady,
} from '../db/seminarStore.js';

export function createSeminarRouter(_db, limiter) {
  const router = Router();

  router.get('/events', async (_req, res) => {
    if (!seminarDatabaseReady()) {
      return res.json({ ok: true, events: [] });
    }
    try {
      const events = await listPublishedSeminars();
      return res.json({ ok: true, events });
    } catch (error) {
      console.error('Failed to list seminars:', error);
      return res.status(500).json({ ok: false, message: 'Unable to load seminars.' });
    }
  });

  router.post('/', limiter, validateSeminar, async (req, res) => {
    if (!seminarDatabaseReady()) {
      return res.status(503).json({
        ok: false,
        message: 'Registration is unavailable right now. Please try again shortly.',
      });
    }

    const data = req.validatedSeminar;

    try {
      if (data.eventId) {
        const event = await findSeminar(data.eventId);
        if (!event || event.status !== 'published') {
          return res.status(400).json({
            ok: false,
            message: 'This seminar is not open for registration.',
          });
        }
        data.eventTitle = event.title;
        data.eventDate = event.date;
        data.eventPlace = event.place;
      }

      const fingerprint = crypto
        .createHash('sha256')
        .update([data.email.toLowerCase(), data.mobile, data.eventId || 'general'].join('|'))
        .digest('hex');

      if (await recentDuplicate(fingerprint)) {
        return res.status(409).json({
          ok: false,
          message:
            'We already received a registration with these details recently. Please wait a few minutes before sending again.',
        });
      }

      const saved = await createRegistration({
        eventId: data.eventId || '',
        eventTitle: data.eventTitle || '',
        eventDate: data.eventDate || '',
        eventPlace: data.eventPlace || '',
        fullName: data.fullName,
        mobile: data.mobile,
        email: data.email.toLowerCase(),
        city: data.city,
        state: data.state,
        occupation: data.occupation,
        experience: data.experience,
        focusArea: data.focusArea,
        expectation: data.expectation,
        consent: true,
        fingerprint,
      });

      return res.status(201).json({
        ok: true,
        message:
          'Thank you. Your seminar registration has been received. Our team will contact you with the next details.',
        id: saved.id,
      });
    } catch (error) {
      console.error('Failed to save seminar registration:', error);
      return res.status(500).json({
        ok: false,
        message: 'Something went wrong while saving your registration. Please try again shortly.',
      });
    }
  });

  return router;
}
