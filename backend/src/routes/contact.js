import { Router } from 'express';
import crypto from 'crypto';
import { validateContact } from '../middleware/validateContact.js';

export function createContactRouter(db) {
  const router = Router();

  const insertStmt = db.prepare(`
    INSERT INTO contact_submissions
      (name, email, phone, enquiry_type, message, fingerprint)
    VALUES
      (@name, @email, @phone, @enquiry_type, @message, @fingerprint)
  `);

  const recentDuplicateStmt = db.prepare(`
    SELECT id FROM contact_submissions
    WHERE fingerprint = ?
      AND created_at >= datetime('now', '-10 minutes')
    LIMIT 1
  `);

  router.post('/', validateContact, (req, res) => {
    const { name, email, phone, enquiryType, message } = req.validatedContact;

    const fingerprint = crypto
      .createHash('sha256')
      .update(
        [
          email.toLowerCase(),
          enquiryType,
          message.trim().toLowerCase(),
        ].join('|'),
      )
      .digest('hex');

    const duplicate = recentDuplicateStmt.get(fingerprint);
    if (duplicate) {
      return res.status(409).json({
        ok: false,
        message:
          'We already received a similar message from you recently. Please wait a few minutes before sending again.',
      });
    }

    try {
      const info = insertStmt.run({
        name,
        email: email.toLowerCase(),
        phone,
        enquiry_type: enquiryType,
        message,
        fingerprint,
      });

      return res.status(201).json({
        ok: true,
        message:
          'Thank you. Your message has been received. Our team will respond as soon as possible.',
        id: info.lastInsertRowid,
      });
    } catch (error) {
      console.error('Failed to save contact submission:', error);
      return res.status(500).json({
        ok: false,
        message:
          'Something went wrong while saving your message. Please try again shortly.',
      });
    }
  });

  router.get('/health', (_req, res) => {
    res.json({ ok: true, service: 'contact' });
  });

  return router;
}
