import { ObjectId } from 'mongodb';

let database;

export function bindSeminarDatabase(mongoDatabase) {
  database = mongoDatabase;
}

function getDatabase() {
  return database;
}

function seminarView(doc) {
  if (!doc) return null;
  return {
    id: doc._id,
    title: doc.title,
    date: doc.date,
    place: doc.place,
    status: doc.status,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function registrationView(doc) {
  if (!doc) return null;
  return {
    id: String(doc._id),
    eventId: doc.eventId || '',
    eventTitle: doc.eventTitle || '',
    eventDate: doc.eventDate || '',
    eventPlace: doc.eventPlace || '',
    fullName: doc.fullName,
    mobile: doc.mobile,
    email: doc.email,
    city: doc.city,
    state: doc.state,
    occupation: doc.occupation,
    experience: doc.experience,
    focusArea: doc.focusArea,
    expectation: doc.expectation,
    consent: Boolean(doc.consent),
    remark: doc.remark || '',
    status: doc.status || 'active',
    createdAt: doc.createdAt,
  };
}

function seminars() {
  return getDatabase().collection('seminars');
}

function registrations() {
  return getDatabase().collection('seminarRegistrations');
}

export async function prepareSeminarCollections() {
  await seminars().createIndex({ status: 1, date: 1 });
  await registrations().createIndex({ fingerprint: 1, createdAt: -1 });
}

export async function listPublishedSeminars() {
  const rows = await seminars()
    .find({ status: 'published' })
    .sort({ date: 1, title: 1 })
    .toArray();
  return rows.map((row) => {
    const view = seminarView(row);
    return { id: view.id, title: view.title, date: view.date, place: view.place };
  });
}

export async function listSeminars() {
  const rows = await seminars().find({}).sort({ date: 1, title: 1 }).toArray();
  return rows.map(seminarView);
}

export async function findSeminar(id) {
  return seminarView(await seminars().findOne({ _id: id }));
}

export async function createSeminar({ id, title, date, place, status = 'published' }) {
  const now = new Date();
  await seminars().insertOne({
    _id: id,
    title,
    date,
    place,
    status,
    createdAt: now,
    updatedAt: now,
  });
  return findSeminar(id);
}

export async function updateSeminar(id, { title, date, place }) {
  await seminars().updateOne(
    { _id: id },
    { $set: { title, date, place, updatedAt: new Date() } },
  );
  return findSeminar(id);
}

export async function setSeminarStatus(id, status) {
  const result = await seminars().updateOne(
    { _id: id },
    { $set: { status, updatedAt: new Date() } },
  );
  if (!result.matchedCount) return null;
  return findSeminar(id);
}

export async function deleteSeminar(id) {
  const result = await seminars().deleteOne({ _id: id });
  return result.deletedCount > 0;
}

export async function listRegistrations() {
  const rows = await registrations().find({}).sort({ createdAt: -1 }).toArray();
  return rows.map(registrationView);
}

export async function findRegistration(id) {
  if (!ObjectId.isValid(id)) return null;
  return registrationView(await registrations().findOne({ _id: new ObjectId(id) }));
}

export async function recentDuplicate(fingerprint) {
  const since = new Date(Date.now() - 10 * 60 * 1000);
  return registrations().findOne({ fingerprint, createdAt: { $gte: since } });
}

export async function createRegistration(doc) {
  const result = await registrations().insertOne({
    ...doc,
    status: 'active',
    createdAt: new Date(),
  });
  return findRegistration(result.insertedId);
}

export async function updateRegistration(id, fields) {
  if (!ObjectId.isValid(id)) return null;
  const result = await registrations().updateOne(
    { _id: new ObjectId(id) },
    { $set: fields },
  );
  if (!result.matchedCount) return null;
  return findRegistration(id);
}

export async function deleteRegistration(id) {
  if (!ObjectId.isValid(id)) return false;
  const result = await registrations().deleteOne({ _id: new ObjectId(id) });
  return result.deletedCount > 0;
}

export async function seminarSummary() {
  const [registrationsCount, active, published] = await Promise.all([
    registrations().countDocuments(),
    registrations().countDocuments({ status: 'active' }),
    seminars().countDocuments({ status: 'published' }),
  ]);
  return { registrations: registrationsCount, active, published };
}

export function seminarDatabaseReady() {
  return Boolean(getDatabase());
}
