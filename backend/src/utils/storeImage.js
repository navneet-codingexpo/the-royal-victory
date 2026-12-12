import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import multer from 'multer';

const IMAGE_TYPES = /^image\/(jpeg|png|webp|gif)$/;

export function createImageUpload(prefix) {
  const uploadDir = path.resolve('uploads', prefix);
  fs.mkdirSync(uploadDir, { recursive: true });
  const upload = multer({
    storage: multer.diskStorage({
      destination: uploadDir,
      filename: (_req, file, callback) => {
        const ext = path.extname(file.originalname || '').toLowerCase();
        const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext) ? ext : '.jpg';
        callback(null, `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}${safeExt}`);
      },
    }),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, callback) => {
      if (IMAGE_TYPES.test(file.mimetype)) {
        callback(null, true);
        return;
      }
      const error = new Error('Use a JPG, PNG, WEBP, or GIF image.');
      error.status = 400;
      callback(error);
    },
  });
  return { upload, uploadDir };
}

function cloudinaryAccount() {
  const fromUrl = String(process.env.CLOUDINARY_URL || '').match(
    /^cloudinary:\/\/([^:]+):([^@]+)@([^/?]+)/,
  );
  const secret = String(process.env.CLOUDINARY_API_SECRET || fromUrl?.[2] || '').trim();
  return {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || fromUrl?.[3] || '',
    apiKey: process.env.CLOUDINARY_API_KEY || fromUrl?.[1] || '',
    apiSecret: secret && !/^\*+$/.test(secret) ? secret : '',
  };
}

export async function storeUploadedImage(file, { cloudFolder, localUrl = '' }) {
  if (!file) return '';
  const { cloudName, apiKey, apiSecret } = cloudinaryAccount();
  if (!cloudName || !apiKey || !apiSecret) {
    if (localUrl) return localUrl;
    fs.rmSync(file.path, { force: true });
    const error = new Error(
      'Cloudinary is not ready. Add the API secret in the server settings, then publish the image again.',
    );
    error.status = 503;
    throw error;
  }

  const timestamp = Math.round(Date.now() / 1000);
  const signature = crypto
    .createHash('sha1')
    .update(`folder=${cloudFolder}&timestamp=${timestamp}${apiSecret}`)
    .digest('hex');
  const bytes = fs.readFileSync(file.path);
  const body = new FormData();
  body.append('file', new Blob([bytes], { type: file.mimetype || 'image/jpeg' }), file.filename);
  body.append('api_key', apiKey);
  body.append('timestamp', String(timestamp));
  body.append('signature', signature);
  body.append('folder', cloudFolder);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body,
  });
  const payload = await response.json().catch(() => ({}));
  fs.rmSync(file.path, { force: true });
  if (!response.ok || !payload.secure_url) {
    const error = new Error(payload?.error?.message || 'The image could not be saved to Cloudinary.');
    error.status = 502;
    throw error;
  }
  return payload.secure_url;
}
