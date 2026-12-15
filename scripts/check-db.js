'use strict';
// Run:  npm run check-db   -> tests the MongoDB connection using your .env and lists collections.
const { MongoClient } = require('mongodb');
const CFG = require('../config');
(async () => {
  const c = new MongoClient(CFG.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  try {
    await c.connect();
    const db = c.db(CFG.MONGO_DB); await db.command({ ping: 1 });
    console.log(`[OK] Connected. Database: ${CFG.MONGO_DB}`);
    const names = (await db.listCollections().toArray()).map(x => x.name).sort();
    console.log(names.length ? 'Collections in this database:' : 'Database is empty (collections are created on first start).');
    for (const n of names) console.log(`  - ${n}  (${await db.collection(n).countDocuments()} docs)`);
    const mine = ['users', 'operating_rooms', 'room_availability', 'patients', 'surgical_cases', 'surgical_schedules', 'audit_logs', 'roles'].map(n => CFG.PREFIX + n);
    console.log('\nThis subsystem uses:', mine.join(', '));
    const clash = mine.filter(n => names.includes(n));
    if (clash.length) console.log('Already existing (will be reused, not wiped):', clash.join(', '));
  } catch (e) { console.error('[FAILED] ' + e.message); process.exitCode = 1; }
  finally { await c.close(); }
})();
