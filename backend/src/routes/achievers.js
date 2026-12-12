import { Router } from 'express';
import { requireAdmin } from '../middleware/requireAdmin.js';
import {
  achieverDatabaseReady,
  createPerson,
  deletePerson,
  listPeople,
  setPersonStatus,
} from '../db/achieverStore.js';
import { createImageUpload, storeUploadedImage } from '../utils/storeImage.js';

const { upload } = createImageUpload('achievers');

function unavailable(res) {
  return res.status(503).json({
    ok: false,
    message: 'The achievers database is unavailable. Please try again shortly.',
  });
}

function handleError(res, error) {
  if (error.status) {
    return res.status(error.status).json({ ok: false, message: error.message });
  }
  console.error(error);
  return res.status(500).json({ ok: false, message: 'Unable to save this achiever.' });
}

export function createAchieverRouter() {
  const router = Router();

  router.get('/people', async (_req, res) => {
    if (!achieverDatabaseReady()) return res.json({ ok: true, people: [] });
    try {
      return res.json({ ok: true, people: await listPeople({ publicOnly: true }) });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ ok: false, message: 'Unable to load achievers.' });
    }
  });

  return router;
}

export function createAchieverAdminRouter() {
  const router = Router();
  router.use(requireAdmin);

  router.get('/people', async (_req, res) => {
    if (!achieverDatabaseReady()) return unavailable(res);
    try {
      return res.json({ ok: true, people: await listPeople() });
    } catch (error) {
      return handleError(res, error);
    }
  });

  router.post('/people', (req, res) => {
    upload.single('image')(req, res, async (uploadError) => {
      if (uploadError) {
        return res.status(uploadError.status || 400).json({
          ok: false,
          message: uploadError.message || 'The photo could not be uploaded.',
        });
      }
      if (!achieverDatabaseReady()) return unavailable(res);
      if (!req.file) {
        return res.status(400).json({ ok: false, message: 'Choose a photo.' });
      }
      try {
        const image = await storeUploadedImage(req.file, {
          cloudFolder: 'team-royal-victory/achievers',
          localUrl: `/api/achievers/media/${req.file.filename}`,
        });
        const person = await createPerson({
          categoryId: String(req.body?.categoryId || '').trim(),
          name: req.body?.name,
          designation: req.body?.designation,
          image,
        });
        return res.status(201).json({ ok: true, person });
      } catch (error) {
        return handleError(res, error);
      }
    });
  });

  router.patch('/people/:id/status', async (req, res) => {
    if (!achieverDatabaseReady()) return unavailable(res);
    try {
      const person = await setPersonStatus(req.params.id, String(req.body?.status || ''));
      if (!person) return res.status(404).json({ ok: false, message: 'Achiever not found.' });
      return res.json({ ok: true, person });
    } catch (error) {
      return handleError(res, error);
    }
  });

  router.delete('/people/:id', async (req, res) => {
    if (!achieverDatabaseReady()) return unavailable(res);
    try {
      const removed = await deletePerson(req.params.id);
      if (!removed) return res.status(404).json({ ok: false, message: 'Achiever not found.' });
      return res.json({ ok: true });
    } catch (error) {
      return handleError(res, error);
    }
  });

  return router;
}
