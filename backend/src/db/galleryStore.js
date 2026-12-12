const starter = [
  {
    id: 'leadership-conference',
    name: 'Leadership conference',
    image: '/gallery/01.jpg',
    alt: 'Health awareness programme in a packed banquet hall',
  },
  {
    id: 'health-seminar',
    name: 'Health Seminar',
    image: '/gallery/02.jpg',
    alt: 'Health awareness seminar with leaders on stage',
  },
  {
    id: 'recognition-evening',
    name: 'Recognition evening',
    image: '/gallery/03.jpg',
    alt: 'Stage recognition ceremony with bouquet and honour',
  },
  {
    id: 'member-seminar',
    name: 'Member seminar',
    image: '/gallery/04.jpg',
    alt: 'Fighter Success System health awareness seminar audience',
  },
  {
    id: 'learning-circle',
    name: 'Learning circle',
    image: '/gallery/05.jpg',
    alt: 'Team members together in an office learning session',
  },
  {
    id: 'community-gathering',
    name: 'Community gathering',
    image: '/gallery/06.jpg',
    alt: 'Large community gathering with certificates held high',
  },
];

let database;

export function bindGalleryDatabase(mongoDatabase) {
  database = mongoDatabase;
}

function photos() {
  return database.collection('galleryPhotos');
}

function categories() {
  return database.collection('galleryCategories');
}

export function galleryDatabaseReady() {
  return Boolean(database);
}

function categoryView(doc) {
  if (!doc) return null;
  return { id: doc._id, name: doc.name };
}

function photoView(doc, categoryName) {
  if (!doc) return null;
  const name = categoryName || 'Gallery';
  return {
    id: doc._id,
    src: doc.image,
    alt: doc.alt || name,
    caption: doc.caption || name,
    category: doc.categoryId,
    categoryLabel: name,
    status: doc.status === 'disabled' ? 'disabled' : 'published',
  };
}

export async function prepareGalleryCollections() {
  await categories().createIndex({ name: 1 }, { unique: true });
  await photos().createIndex({ createdAt: -1 });
  if ((await photos().countDocuments()) > 0 || (await categories().countDocuments()) > 0) return;

  const now = new Date();
  await categories().insertMany(
    starter.map((item) => ({ _id: item.id, name: item.name, createdAt: now })),
  );
  await photos().insertMany(
    starter.map((item, index) => ({
      _id: `gal-${item.id}`,
      image: item.image,
      alt: item.alt,
      caption: item.name,
      categoryId: item.id,
      status: 'published',
      createdAt: new Date(now.getTime() - index * 1000),
    })),
  );
}

export async function listCategories() {
  const rows = await categories().find({}).sort({ name: 1 }).toArray();
  return rows.map(categoryView);
}

export async function createCategory(name) {
  const clean = String(name || '').trim().replace(/\s+/g, ' ');
  const id = clean
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  if (clean.length < 2 || !id) {
    const error = new Error('Enter a category name.');
    error.status = 400;
    throw error;
  }
  const existing = await categories().findOne({
    $or: [
      { _id: id },
      {
        name: {
          $regex: `^${clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
          $options: 'i',
        },
      },
    ],
  });
  if (existing) return categoryView(existing);
  await categories().insertOne({ _id: id, name: clean, createdAt: new Date() });
  return categoryView(await categories().findOne({ _id: id }));
}

async function namesById() {
  const rows = await categories().find({}).toArray();
  return new Map(rows.map((row) => [row._id, row.name]));
}

export async function listPhotos({ publicOnly = false } = {}) {
  const query = publicOnly ? { status: { $ne: 'disabled' } } : {};
  const rows = await photos().find(query).sort({ createdAt: -1 }).toArray();
  const names = await namesById();
  return rows.map((row) => photoView(row, names.get(row.categoryId)));
}

export async function createPhotos({ categoryId, files }) {
  const category = await categories().findOne({ _id: categoryId });
  if (!category) {
    const error = new Error('Choose a category.');
    error.status = 400;
    throw error;
  }
  const now = Date.now();
  const docs = files.map((file, index) => ({
    _id: `gal-${now.toString(36)}-${index}`,
    image: file.url,
    alt: category.name,
    caption: category.name,
    categoryId: category._id,
    status: 'published',
    createdAt: new Date(now - index),
  }));
  if (docs.length) await photos().insertMany(docs);
  return listPhotos();
}

export async function setPhotoStatus(id, status) {
  if (!['published', 'disabled'].includes(status)) {
    const error = new Error('Choose publish or disable.');
    error.status = 400;
    throw error;
  }
  const result = await photos().updateOne({ _id: id }, { $set: { status } });
  if (!result.matchedCount) return null;
  const row = await photos().findOne({ _id: id });
  const category = await categories().findOne({ _id: row.categoryId });
  return photoView(row, category?.name);
}

export async function deletePhoto(id) {
  const result = await photos().deleteOne({ _id: id });
  return result.deletedCount > 0;
}

export async function countPhotos() {
  return photos().countDocuments();
}
