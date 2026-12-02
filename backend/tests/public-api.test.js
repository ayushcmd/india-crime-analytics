const { test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { validateCrimeFilters, allowedOrigins } = require('../src/middleware/publicApi');
const crimes = require('../src/routes/crimes');

test('rejects operator objects, duplicate and invalid filters', () => {
  for (const query of [{year:'2025abc'}, {year:['2023','2024']}, {state:{$ne:'all'}}, {category:['Theft']}, {'state[$ne]':'x'}, {state:''}]) {
    let code;
    validateCrimeFilters({query}, {status(n){code=n;return this},json(){}}, () => assert.fail('accepted invalid filter'));
    assert.equal(code, 400);
  }
  let accepted = false;
  validateCrimeFilters({query:{year:'2024',state:'Bihar',category:'all'}}, {}, () => {accepted=true});
  assert.ok(accepted);
});
test('public POST cannot write to the database', async () => {
  const app = express();
  app.use(express.json());
  app.use('/api/crimes', crimes);
  const server = app.listen(0, '127.0.0.1');
  try {
    await new Promise(resolve => server.once('listening', resolve));
    const res = await fetch('http://127.0.0.1:'+server.address().port+'/api/crimes', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({state:'Bihar',count:3})});
    assert.equal(res.status,405);
    assert.equal(res.headers.get('allow'),'GET');
  } finally { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
});
test('CORS is allowlisted', () => {
  assert.ok(allowedOrigins('').has('https://india-crime-analytics.vercel.app'));
  assert.ok(!allowedOrigins('').has('https://unknown.example'));
  assert.deepEqual([...allowedOrigins('https://example.com, https://other.example')], ['https://example.com','https://other.example']);
});
