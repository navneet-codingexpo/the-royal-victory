import seed from '../data/defaultBlogPosts.json' with { type: 'json' };

let database;

export function bindBlogDatabase(mongoDatabase) {
  database = mongoDatabase;
}

function posts() {
  return database.collection('blogPosts');
}

function categories() {
  return database.collection('blogCategories');
}

export function blogDatabaseReady() {
  return Boolean(database);
}

function formatDate(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function categoryView(doc) {
  if (!doc) return null;
  return { id: doc._id, name: doc.name };
}

function postView(doc, categoryName, { includeBody = false } = {}) {
  if (!doc) return null;
  const view = {
    slug: doc._id,
    title: doc.title,
    category: doc.categoryId,
    categoryLabel: categoryName || 'Story',
    date: formatDate(doc.publishedAt),
    publishedAt: doc.publishedAt,
    image: doc.image,
    imageAlt: doc.imageAlt || doc.title,
    excerpt: doc.excerpt || '',
    status: doc.status === 'disabled' ? 'disabled' : 'published',
  };
  if (includeBody) view.body = doc.body || '';
  return view;
}

async function categoryName(id) {
  const category = await categories().findOne({ _id: id });
  return category?.name || 'Story';
}

export async function prepareBlogCollections() {
  await categories().createIndex({ name: 1 }, { unique: true });
  await posts().createIndex({ publishedAt: -1 });
  if ((await categories().countDocuments()) > 0) return;

  const now = new Date();
  await categories().insertMany(
    seed.categories.map((category) => ({
      _id: category.id,
      name: category.name,
      createdAt: now,
    })),
  );
}

export async function listCategories() {
  const rows = await categories().find({}).sort({ name: 1 }).toArray();
  return rows.map(categoryView);
}

function cleanCategoryName(name) {
  const clean = String(name || '').trim().replace(/\s+/g, ' ');
  const id = clean
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  return { clean, id };
}

export async function createCategory(name) {
  const { clean, id } = cleanCategoryName(name);
  if (clean.length < 2 || !id) {
    const error = new Error('Enter a category name.');
    error.status = 400;
    throw error;
  }
  const existing = await categories().findOne({
    $or: [{ _id: id }, { name: { $regex: `^${clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' } }],
  });
  if (existing) return categoryView(existing);
  await categories().insertOne({ _id: id, name: clean, createdAt: new Date() });
  return categoryView(await categories().findOne({ _id: id }));
}

export async function updateCategory(id, name) {
  const current = await categories().findOne({ _id: id });
  if (!current) return null;
  const { clean } = cleanCategoryName(name);
  if (clean.length < 2) {
    const error = new Error('Enter a category name.');
    error.status = 400;
    throw error;
  }
  const taken = await categories().findOne({
    _id: { $ne: id },
    name: {
      $regex: `^${clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
      $options: 'i',
    },
  });
  if (taken) {
    const error = new Error('That category already exists.');
    error.status = 409;
    throw error;
  }
  await categories().updateOne({ _id: id }, { $set: { name: clean } });
  return categoryView(await categories().findOne({ _id: id }));
}

export async function deleteCategory(id) {
  const current = await categories().findOne({ _id: id });
  if (!current) return false;
  const used = await posts().countDocuments({ categoryId: id });
  if (used) {
    const error = new Error('Move or delete the stories in this category first.');
    error.status = 400;
    throw error;
  }
  const result = await categories().deleteOne({ _id: id });
  return result.deletedCount > 0;
}

async function uniqueSlug(title, currentSlug = '') {
  const base =
    String(title || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 80) || 'story';
  let slug = base;
  let n = 2;
  while (slug !== currentSlug && (await posts().findOne({ _id: slug }))) {
    slug = `${base}-${n}`;
    n += 1;
  }
  return slug;
}

export async function listPosts({ includeBody = false, publicOnly = false } = {}) {
  const query = publicOnly ? { status: { $ne: 'disabled' } } : {};
  const rows = await posts().find(query).sort({ publishedAt: -1, title: 1 }).toArray();
  const names = new Map((await categories().find({}).toArray()).map((row) => [row._id, row.name]));
  return rows.map((row) => postView(row, names.get(row.categoryId), { includeBody }));
}

export async function findPost(slug, { includeBody = true, publicOnly = false } = {}) {
  const row = await posts().findOne({ _id: slug });
  if (!row || (publicOnly && row.status === 'disabled')) return null;
  return postView(row, await categoryName(row.categoryId), { includeBody });
}

export async function createPost(doc) {
  const category = await categories().findOne({ _id: doc.categoryId });
  if (!category) {
    const error = new Error('Choose a category.');
    error.status = 400;
    throw error;
  }
  const now = new Date();
  const slug = await uniqueSlug(doc.title);
  await posts().insertOne({
    _id: slug,
    title: doc.title,
    categoryId: doc.categoryId,
    excerpt: doc.excerpt,
    body: doc.body,
    image: doc.image,
    imageAlt: doc.imageAlt || doc.title,
    publishedAt: now,
    status: 'published',
    createdAt: now,
    updatedAt: now,
  });
  return findPost(slug);
}

export async function updatePost(slug, doc) {
  const current = await posts().findOne({ _id: slug });
  if (!current) return null;
  const category = await categories().findOne({ _id: doc.categoryId });
  if (!category) {
    const error = new Error('Choose a category.');
    error.status = 400;
    throw error;
  }
  const nextSlug = await uniqueSlug(doc.title, slug);
  const next = {
    _id: nextSlug,
    title: doc.title,
    categoryId: doc.categoryId,
    excerpt: doc.excerpt,
    body: doc.body,
    image: doc.image || current.image,
    imageAlt: doc.imageAlt || doc.title,
    publishedAt: current.publishedAt,
    status: current.status === 'disabled' ? 'disabled' : 'published',
    createdAt: current.createdAt,
    updatedAt: new Date(),
  };
  if (nextSlug !== slug) {
    await posts().insertOne(next);
    await posts().deleteOne({ _id: slug });
  } else {
    await posts().replaceOne({ _id: slug }, next);
  }
  return findPost(nextSlug);
}

export async function setPostStatus(slug, status) {
  if (!['published', 'disabled'].includes(status)) {
    const error = new Error('Choose publish or disable.');
    error.status = 400;
    throw error;
  }
  const result = await posts().updateOne(
    { _id: slug },
    { $set: { status, updatedAt: new Date() } },
  );
  if (!result.matchedCount) return null;
  return findPost(slug);
}

export async function deletePost(slug) {
  const result = await posts().deleteOne({ _id: slug });
  return result.deletedCount > 0;
}

export async function countPostPhotos() {
  return posts().countDocuments({ image: { $type: 'string', $ne: '' } });
}

export async function countPosts() {
  return posts().countDocuments({});
}
