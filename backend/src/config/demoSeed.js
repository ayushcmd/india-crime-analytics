const { randomUUID } = require('node:crypto');

const DEMO_URI = 'mongodb://127.0.0.1:27017/crime-data-demo';

function assertDemoTarget(env, uri) {
  if (env === 'production' || uri !== DEMO_URI) throw new Error('Demo seed requires local crime-data-demo database and non-production environment');
}

async function replaceDemoRecords(db, collectionName, rows) {
  if (db.databaseName !== 'crime-data-demo' || collectionName !== 'crimes') throw new Error('Unsafe demo target');
  if (!Array.isArray(rows) || rows.length === 0) throw new Error('Empty demo dataset');
  const keys = new Set();
  for (const row of rows) {
    const key = JSON.stringify([row.state,row.year,row.category]);
    if (keys.has(key) || !row.state || !row.category || !Number.isInteger(row.year) || !Number.isSafeInteger(row.count) || row.count < 0 || !Number.isFinite(row.population) || row.population <= 0 || !Number.isFinite(row.crimeRate)) throw new Error('Invalid or duplicate demo record');
    keys.add(key);
  }
  const name = 'demo_stage_' + randomUUID().replace(/-/g, '');
  const stage = await db.createCollection(name);
  try {
    await stage.createIndex({state:1,year:1,category:1}, {unique:true});
    await stage.createIndex({year:1});
    await stage.createIndex({category:1});
    await stage.insertMany(rows.map(row => ({...row, dataKind:'synthetic-demo'})));
    if (await stage.countDocuments() !== rows.length) throw new Error('Staging count mismatch');
    // Same-database rename is atomic. Only the isolated demo collection can be replaced.
    await stage.rename(collectionName, {dropTarget:true});
  } catch (error) {
    // Never touch the previous destination on failed staging.
    await db.collection(name).drop().catch(() => {});
    throw error;
  }
}
module.exports = { DEMO_URI, assertDemoTarget, replaceDemoRecords };
