import { Router } from 'express';
import crypto from 'crypto';
import { validateJoin } from '../middleware/validateJoin.js';

export function createJoinRouter(db) {
  const router = Router();

  const insertStmt = db.prepare(`
    INSERT INTO join_registrations (
      full_name, mobile, email, city, state, education, occupation,
      experience, company_name, awpl_awareness, interest, consent, fingerprint
    ) VALUES (
      @full_name, @mobile, @email, @city, @state, @education, @occupation,
      @experience, @company_name, @awpl_awareness, @interest, @consent, @fingerprint
    )
  `);

  const recentDuplicateStmt = db.prepare(`
    SELECT id FROM join_registrations
    WHERE fingerprint = ?
      AND created_at >= datetime('now', '-10 minutes')
    LIMIT 1
  `);

  router.post('/', validateJoin, (req, res) => {
    const data = req.validatedJoin;
    const fingerprint = crypto
      .createHash('sha256')
      .update([data.email.toLowerCase(), data.mobile].join('|'))
      .digest('hex');

    const duplicate = recentDuplicateStmt.get(fingerprint);
    if (duplicate) {
      return res.status(409).json({
        ok: false,
        message:
          'We already received a registration with these details recently. Please wait a few minutes before sending again.',
      });
    }

    try {
      const info = insertStmt.run({
        full_name: data.fullName,
        mobile: data.mobile,
        email: data.email.toLowerCase(),
        city: data.city,
        state: data.state,
        education: data.education,
        occupation: data.occupation,
        experience: data.experience,
        company_name: data.companyName,
        awpl_awareness: data.awplAwareness,
        interest: data.interest,
        consent: 1,
        fingerprint,
      });

      return res.status(201).json({
        ok: true,
        message:
          'Thank you. Your registration has been received. Our team will contact you about the next step.',
        id: info.lastInsertRowid,
      });
    } catch (error) {
      console.error('Failed to save join registration:', error);
      return res.status(500).json({
        ok: false,
        message:
          'Something went wrong while saving your registration. Please try again shortly.',
      });
    }
  });

  return router;
}
