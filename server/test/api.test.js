import 'dotenv/config';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Always switch to a separate database BEFORE the server connects
const uri = new URL(process.env.MONGO_URI);
uri.pathname = '/assetiq_test';
process.env.MONGO_URI = uri.toString();
process.env.PORT = '5055';

const BASE = 'http://localhost:5055/api';
const tokens = {};
let assetId;

const call = async (method, path, body, token) => {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: res.status === 204 ? null : await res.json() };
};
const asset = (n, extra) => ({ assetName: 'Laptop', assetTag: `T-${n}`, category: 'Laptop', serialNumber: `S-${n}`, ...extra });
const wipe = async () => {
  assert.equal(mongoose.connection.name, 'assetiq_test'); // never delete any other database
  await mongoose.connection.dropDatabase();
};

before(async () => {
  await import('../server.js');
  await wipe();
  const { User } = await import('../models.js');
  await User.init();
  const password = await bcrypt.hash('secret123', 10);
  await User.create({ name: 'Admin', email: 'admin@test.com', password, role: 'admin' });
  await User.create({ name: 'Viewer', email: 'viewer@test.com', password, role: 'viewer' });
  await mongoose.model('Asset').init();
});

after(async () => { await wipe(); await mongoose.disconnect(); });

test('login: valid users get a token, wrong password gets 401', async () => {
  for (const who of ['admin', 'viewer']) {
    const res = await call('POST', '/auth/login', { email: `${who}@test.com`, password: 'secret123' });
    assert.equal(res.status, 200);
    tokens[who] = res.data.token;
  }
  const bad = await call('POST', '/auth/login', { email: 'admin@test.com', password: 'wrong' });
  assert.equal(bad.status, 401);
});

test('future purchase date is rejected on create and update', async () => {
  const created = await call('POST', '/assets', asset(1, { purchaseDate: '2020-01-01' }), tokens.admin);
  assert.equal(created.status, 201);
  assetId = created.data._id;
  const post = await call('POST', '/assets', asset(2, { purchaseDate: '2999-01-01' }), tokens.admin);
  assert.equal(post.status, 400);
  assert.equal(post.data.message, 'Purchase date cannot be in the future');
  const put = await call('PUT', `/assets/${assetId}`, { purchaseDate: '2999-01-01' }, tokens.admin);
  assert.equal(put.status, 400);
});

test('an assigned asset cannot be assigned again', async () => {
  const body = { assignedTo: 'Alok', department: 'IT' };
  assert.equal((await call('PATCH', `/assets/${assetId}/assign`, body, tokens.admin)).status, 200);
  assert.equal((await call('PATCH', `/assets/${assetId}/assign`, body, tokens.admin)).status, 409);
});

test('a viewer cannot delete an asset', async () => {
  assert.equal((await call('DELETE', `/assets/${assetId}`, null, tokens.viewer)).status, 403);
  assert.equal((await call('GET', '/assets', null, tokens.viewer)).data.length, 1);
});
