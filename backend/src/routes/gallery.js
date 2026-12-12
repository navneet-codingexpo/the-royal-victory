import { Router } from 'express';
import { requireAdmin } from '../middleware/requireAdmin.js';
import {
  createCategory,
  createPhotos,
  deletePhoto,
  galleryDatabaseReady,
  listCategories,
  listPhotos,
  setPhotoStatus,
} from '../db/galleryStore.js';
import { createImageUpload, storeUploadedImage } from '../utils/storeImage.js';

const { upload } = createImageUpload('gallery');

function unavailable(res) {
  return res.status(503).json({
    ok: false,
    message: 'The gallery database is unavailable. Please try again shortly.',
  });
}

function handleError(res, error) {
  if (error.status) {
    return res.status(error.status).json({ ok: false, message: error.message });
  }
  console.error(error);
  return res.status(500).json({ ok: false, message: 'Unable to save this gallery update.' });
}

export function createGalleryRouter() {
  const router = Router();

  router.get('/photos', async (_req, res) => {
    if (!galleryDatabaseReady()) return res.json({ ok: true, photos: [] });
    try {
      return res.json({ ok: true, photos: await listPhotos({ publicOnly: true }) });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ ok: false, message: 'Unable to load gallery photos.' });
    }
  });

  return router;
}

export function createGalleryAdminRouter() {
  const router = Router();
  router.use(requireAdmin);

  router.get('/categories', async (_req, res) => {
    if (!galleryDatabaseReady()) return unavailable(res);
    try {
      return res.json({ ok: true, categories: await listCategories() });
    } catch (error) {
      return handleError(res, error);
    }
  });

  router.post('/categories', async (req, res) => {
    if (!galleryDatabaseReady()) return unavailable(res);
    try {
      const category = await createCategory(req.body?.name);
      return res.status(201).json({ ok: true, category });
    } catch (error) {
      return handleError(res, error);
    }
  });

  router.get('/photos', async (_req, res) => {
    if (!galleryDatabaseReady()) return unavailable(res);
    try {
      return res.json({ ok: true, photos: await listPhotos() });
    } catch (error) {
      return handleError(res, error);
    }
  });

  router.post('/photos', (req, res) => {
    upload.array('images', 40)(req, res, async (uploadError) => {
      if (uploadError) {
        return res.status(uploadError.status || 400).json({
          ok: false,
          message: uploadError.message || 'The image could not be uploaded.',
        });
      }
      if (!galleryDatabaseReady()) return unavailable(res);
      const categoryId = String(req.body?.categoryId || '').trim();
      if (!categoryId) {
        return res.status(400).json({ ok: false, message: 'Choose a category.' });
      }
      const files = Array.isArray(req.files) ? req.files : [];
      if (!files.length) {
        return res.status(400).json({ ok: false, message: 'Choose at least one image.' });
      }
      try {
        const stored = [];
        for (const file of files) {
          const url = await storeUploadedImage(file, {
            cloudFolder: 'team-royal-victory/gallery',
            localUrl: `/api/gallery/media/${file.filename}`,
          });
          stored.push({ url });
        }
        const photos = await createPhotos({ categoryId, files: stored });
        return res.status(201).json({ ok: true, photos });
      } catch (error) {
        return handleError(res, error);
      }
    });
  });

  router.patch('/photos/:id/status', async (req, res) => {
    if (!galleryDatabaseReady()) return unavailable(res);
    try {
      const photo = await setPhotoStatus(req.params.id, String(req.body?.status || ''));
      if (!photo) return res.status(404).json({ ok: false, message: 'Photo not found.' });
      return res.json({ ok: true, photo });
    } catch (error) {
      return handleError(res, error);
    }
  });

  router.delete('/photos/:id', async (req, res) => {
    if (!galleryDatabaseReady()) return unavailable(res);
    try {
      const removed = await deletePhoto(req.params.id);
      if (!removed) return res.status(404).json({ ok: false, message: 'Photo not found.' });
      return res.json({ ok: true });
    } catch (error) {
      return handleError(res, error);
    }
  });

  return router;
}
