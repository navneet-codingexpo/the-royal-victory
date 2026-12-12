import { Router } from 'express';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { createImageUpload, storeUploadedImage } from '../utils/storeImage.js';
import {
  blogDatabaseReady,
  createCategory,
  createPost,
  deleteCategory,
  deletePost,
  findPost,
  listCategories,
  listPosts,
  updateCategory,
  setPostStatus,
  updatePost,
} from '../db/blogStore.js';
import { excerptFrom, plainText, sanitizeBlogHtml } from '../utils/sanitizeBlogHtml.js';

const { upload } = createImageUpload('blog');

async function publishImage(file) {
  if (!file) return '';
  return storeUploadedImage(file, {
    cloudFolder: 'team-royal-victory/blogs',
    localUrl: `/api/blog/media/${file.filename}`,
  });
}

function unavailable(res) {
  return res.status(503).json({
    ok: false,
    message: 'The blog database is unavailable. Please try again shortly.',
  });
}

function readStory(req, { imageRequired }) {
  const title = String(req.body?.title || '').trim();
  const categoryId = String(req.body?.categoryId || '').trim();
  const body = sanitizeBlogHtml(req.body?.body || '');
  const text = plainText(body);
  if (title.length < 2) {
    return { error: 'Enter a title.' };
  }
  if (!categoryId) {
    return { error: 'Choose a category.' };
  }
  if (text.length < 20) {
    return { error: 'Write the story. At least a short paragraph is needed.' };
  }
  if (imageRequired && !req.file) {
    return { error: 'Add a cover image.' };
  }
  return {
    title,
    categoryId,
    body,
    excerpt: excerptFrom(body),
    image: '',
    imageAlt: title,
  };
}

function handleStoreError(res, error) {
  if (error.status) {
    return res.status(error.status).json({ ok: false, message: error.message });
  }
  console.error(error);
  return res.status(500).json({ ok: false, message: 'Unable to save this story.' });
}

export function createBlogRouter() {
  const router = Router();

  router.get('/categories', async (_req, res) => {
    if (!blogDatabaseReady()) return res.json({ ok: true, categories: [] });
    try {
      return res.json({ ok: true, categories: await listCategories() });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ ok: false, message: 'Unable to load categories.' });
    }
  });

  router.get('/posts', async (_req, res) => {
    if (!blogDatabaseReady()) return res.json({ ok: true, posts: [] });
    try {
      return res.json({ ok: true, posts: await listPosts({ publicOnly: true }) });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ ok: false, message: 'Unable to load stories.' });
    }
  });

  router.get('/posts/:slug', async (req, res) => {
    if (!blogDatabaseReady()) return unavailable(res);
    try {
      const post = await findPost(req.params.slug, { publicOnly: true });
      if (!post) return res.status(404).json({ ok: false, message: 'Story not found.' });
      return res.json({ ok: true, post });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ ok: false, message: 'Unable to load this story.' });
    }
  });

  return router;
}

export function createBlogAdminRouter() {
  const router = Router();
  router.use(requireAdmin);

  router.get('/categories', async (_req, res) => {
    if (!blogDatabaseReady()) return unavailable(res);
    try {
      return res.json({ ok: true, categories: await listCategories() });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ ok: false, message: 'Unable to load categories.' });
    }
  });

  router.post('/categories', async (req, res) => {
    if (!blogDatabaseReady()) return unavailable(res);
    try {
      const category = await createCategory(req.body?.name);
      return res.status(201).json({ ok: true, category });
    } catch (error) {
      return handleStoreError(res, error);
    }
  });

  router.patch('/categories/:id', async (req, res) => {
    if (!blogDatabaseReady()) return unavailable(res);
    try {
      const category = await updateCategory(req.params.id, req.body?.name);
      if (!category) return res.status(404).json({ ok: false, message: 'Category not found.' });
      return res.json({ ok: true, category });
    } catch (error) {
      return handleStoreError(res, error);
    }
  });

  router.delete('/categories/:id', async (req, res) => {
    if (!blogDatabaseReady()) return unavailable(res);
    try {
      const removed = await deleteCategory(req.params.id);
      if (!removed) return res.status(404).json({ ok: false, message: 'Category not found.' });
      return res.json({ ok: true });
    } catch (error) {
      return handleStoreError(res, error);
    }
  });

  router.get('/posts', async (_req, res) => {
    if (!blogDatabaseReady()) return unavailable(res);
    try {
      return res.json({ ok: true, posts: await listPosts({ includeBody: true }) });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ ok: false, message: 'Unable to load stories.' });
    }
  });

  router.post('/posts', (req, res) => {
    upload.single('image')(req, res, async (uploadError) => {
      if (uploadError) {
        return res.status(uploadError.status || 400).json({
          ok: false,
          message: uploadError.message || 'The image could not be uploaded.',
        });
      }
      if (!blogDatabaseReady()) return unavailable(res);
      const story = readStory(req, { imageRequired: true });
      if (story.error) return res.status(400).json({ ok: false, message: story.error });
      try {
        story.image = await publishImage(req.file);
        const post = await createPost(story);
        return res.status(201).json({ ok: true, post });
      } catch (error) {
        return handleStoreError(res, error);
      }
    });
  });

  router.patch('/posts/:slug', (req, res) => {
    upload.single('image')(req, res, async (uploadError) => {
      if (uploadError) {
        return res.status(uploadError.status || 400).json({
          ok: false,
          message: uploadError.message || 'The image could not be uploaded.',
        });
      }
      if (!blogDatabaseReady()) return unavailable(res);
      const story = readStory(req, { imageRequired: false });
      if (story.error) return res.status(400).json({ ok: false, message: story.error });
      try {
        if (req.file) story.image = await publishImage(req.file);
        const post = await updatePost(req.params.slug, story);
        if (!post) return res.status(404).json({ ok: false, message: 'Story not found.' });
        return res.json({ ok: true, post });
      } catch (error) {
        return handleStoreError(res, error);
      }
    });
  });

  router.patch('/posts/:slug/status', async (req, res) => {
    if (!blogDatabaseReady()) return unavailable(res);
    try {
      const post = await setPostStatus(req.params.slug, String(req.body?.status || ''));
      if (!post) return res.status(404).json({ ok: false, message: 'Story not found.' });
      return res.json({ ok: true, post });
    } catch (error) {
      return handleStoreError(res, error);
    }
  });

  router.delete('/posts/:slug', async (req, res) => {
    if (!blogDatabaseReady()) return unavailable(res);
    try {
      const removed = await deletePost(req.params.slug);
      if (!removed) return res.status(404).json({ ok: false, message: 'Story not found.' });
      return res.json({ ok: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ ok: false, message: 'Unable to delete this story.' });
    }
  });

  return router;
}
