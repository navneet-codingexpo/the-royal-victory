import { Router } from 'express';
import crypto from 'crypto';
import { validateSeminar } from '../middleware/validateSeminar.js';

export function createSeminarRouter(db) {
  const router = Router();

  const insertStmt = db.prepare(`
    INSERT INTO seminar_registrations (
      event_id, event_title, full_name, mobile, email, city, state,
      occupation, experience, focus_area, expectation, consent, fingerprint
    ) VALUES (
      @event_id, @event_title, @full_name, @mobile, @email, @city, @state,
      @occupation, @experience, @focus_area, @expectation, @consent, @fingerprint
    )
  `);

  const recentDuplicateStmt = db.prepare(`
    SELECT id FROM seminar_registrations
    WHERE fingerprint = ?
      AND created_at >= datetime('now', '-10 minutes')
    LIMIT 1
  `);

  router.post('/', validateSeminar, (req, res) => {
    const data = req.validatedSeminar;
    const fingerprint = crypto
      .createHash('sha256')
      .update(
        [data.email.toLowerCase(), data.mobile, data.eventId || 'general'].join('|'),
      )
      .digest('hex');

    if (recentDuplicateStmt.get(fingerprint)) {
      return res.status(409).json({
        ok: false,
        message:
          'We already received a registration with these details recently. Please wait a few minutes before sending again.',
      });
    }

    try {
      const info = insertStmt.run({
        event_id: data.eventId,
        event_title: data.eventTitle,
        full_name: data.fullName,
        mobile: data.mobile,
        email: data.email.toLowerCase(),
        city: data.city,
        state: data.state,
        occupation: data.occupation,
        experience: data.experience,
        focus_area: data.focusArea,
        expectation: data.expectation,
        consent: 1,
        fingerprint,
      });

      return res.status(201).json({
        ok: true,
        message:
          'Thank you. Your seminar registration has been received. Our team will contact you with the next details.',
        id: info.lastInsertRowid,
      });
    } catch (error) {
      console.error('Failed to save seminar registration:', error);
      return res.status(500).json({
        ok: false,
        message:
          'Something went wrong while saving your registration. Please try again shortly.',
      });
    }
  });

  return router;
}
