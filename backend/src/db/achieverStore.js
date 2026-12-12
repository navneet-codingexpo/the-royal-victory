const CATEGORY_IDS = ['month', 'quarter', 'year', 'raftaar', 'bonanza', 'momentum'];

let database;

export function bindAchieverDatabase(mongoDatabase) {
  database = mongoDatabase;
}

function people() {
  return database.collection('achievers');
}

export function achieverDatabaseReady() {
  return Boolean(database);
}

export async function prepareAchieverCollections() {
  await people().createIndex({ categoryId: 1, createdAt: 1 });
}

function personView(doc) {
  if (!doc) return null;
  return {
    id: doc._id,
    categoryId: doc.categoryId,
    name: doc.name,
    designation: doc.designation,
    image: doc.image,
    status: doc.status === 'disabled' ? 'disabled' : 'published',
  };
}

export async function listPeople({ publicOnly = false, categoryId = '' } = {}) {
  const query = {};
  if (publicOnly) query.status = { $ne: 'disabled' };
  if (categoryId) query.categoryId = categoryId;
  const rows = await people().find(query).sort({ createdAt: 1 }).toArray();
  return rows.map(personView);
}

export async function createPerson({ categoryId, name, designation, image }) {
  if (!CATEGORY_IDS.includes(categoryId)) {
    const error = new Error('Choose a recognition.');
    error.status = 400;
    throw error;
  }
  const cleanName = String(name || '').trim().replace(/\s+/g, ' ');
  const cleanDesignation = String(designation || '').trim().replace(/\s+/g, ' ');
  if (cleanName.length < 2) {
    const error = new Error('Enter the person’s name.');
    error.status = 400;
    throw error;
  }
  if (cleanDesignation.length < 2) {
    const error = new Error('Enter the designation.');
    error.status = 400;
    throw error;
  }
  if (!image) {
    const error = new Error('Choose a photo.');
    error.status = 400;
    throw error;
  }
  const id = `ach-${Date.now().toString(36)}`;
  await people().insertOne({
    _id: id,
    categoryId,
    name: cleanName.slice(0, 80),
    designation: cleanDesignation.slice(0, 80),
    image,
    status: 'published',
    createdAt: new Date(),
  });
  return personView(await people().findOne({ _id: id }));
}

export async function setPersonStatus(id, status) {
  if (!['published', 'disabled'].includes(status)) {
    const error = new Error('Choose publish or hide.');
    error.status = 400;
    throw error;
  }
  const result = await people().updateOne({ _id: id }, { $set: { status } });
  if (!result.matchedCount) return null;
  return personView(await people().findOne({ _id: id }));
}

export async function deletePerson(id) {
  const result = await people().deleteOne({ _id: id });
  return result.deletedCount > 0;
}
