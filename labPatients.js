'use strict';
// Read-only view of the shared MediLink patient registry (e.g. medilink_lab_dev.patients).
// It maps the registry's fields to the shape this app already uses, exposes only the fields the
// scheduler needs (no medical / insurance data), and never writes to or indexes the shared collection.
const READ_ONLY = 'Patients are managed in the MediLink patient registry; this system can only read them.';

function ageFrom(birth) {
  const d = birth ? new Date(birth) : null;
  if (!d || isNaN(d)) return null;
  const now = new Date();
  let a = now.getUTCFullYear() - d.getUTCFullYear();
  if (now.getUTCMonth() < d.getUTCMonth() || (now.getUTCMonth() === d.getUTCMonth() && now.getUTCDate() < d.getUTCDate())) a--;
  return a >= 0 ? a : null;
}

function toAppPatient(d) {
  const first = String(d.firstName || '').trim(), last = String(d.lastName || '').trim();
  return {
    _id: d._id,
    patientCode: d.patientId || null,
    firstName: first,
    lastName: last,
    fullName: [first, String(d.middleName || '').trim(), last].filter(Boolean).join(' '),
    initials: `${(first[0] || '?').toUpperCase()}.${(last[0] || '?').toUpperCase()}.`,
    age: ageFrom(d.birthDate),
    sex: d.sex || null,
    contactNumber: d.contactNo || null
  };
}

function labPatients(coll) {
  const byName = (a, b) => a.fullName.localeCompare(b.fullName);
  return {
    collectionName: coll.collectionName,
    find(q = {}) {
      const run = async () => (await coll.find(q).toArray()).map(toAppPatient);
      return { toArray: run, sort: () => ({ toArray: async () => (await run()).sort(byName) }) };
    },
    findOne: async q => { const d = await coll.findOne(q); return d ? toAppPatient(d) : null; },
    countDocuments: q => coll.countDocuments(q || {}),
    createIndex: async () => {},                 // never create indexes on the shared collection
    insertOne: async () => { throw new Error(READ_ONLY); }
  };
}

module.exports = { labPatients, toAppPatient, ageFrom, READ_ONLY };
