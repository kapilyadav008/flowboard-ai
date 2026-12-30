process.env.NODE_ENV = 'test';

import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { startTestDB, clearTestDB, stopTestDB } from './helpers/testDb.js';
import { createApp } from '../src/app.js';
import { Workspace } from '../src/models/Workspace.js';
import { hashAccessToken } from '../src/utils/crypto.js';

describe('Health and Workspace API', () => {
  const app = createApp();

  before(async () => {
    await startTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  after(async () => {
    await stopTestDB();
  });

  it('GET /api/health returns ok and database connected', async () => {
    const res = await request(app).get('/api/health');

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'ok');
    assert.equal(res.body.data.database, 'connected');
    assert.ok(res.body.data.timestamp);
  });

  it('POST /api/workspaces creates a guest workspace and stores only token hash', async () => {
    const res = await request(app)
      .post('/api/workspaces')
      .send({ label: 'Reviewer Workspace' });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);

    const { workspace, token } = res.body.data;
    assert.ok(workspace.id);
    assert.equal(workspace.label, 'Reviewer Workspace');
    assert.equal(workspace.tokenHash, undefined);
    assert.equal(typeof token, 'string');
    assert.ok(token.length >= 32);

    const stored = await Workspace.findById(workspace.id).select('+tokenHash');
    assert.ok(stored);
    assert.notEqual(stored.tokenHash, token);
    assert.equal(stored.tokenHash, hashAccessToken(token));
  });

  it('GET /api/workspaces/me authenticates with a valid Bearer token', async () => {
    const createRes = await request(app).post('/api/workspaces').send({});
    const { workspace, token } = createRes.body.data;

    const meRes = await request(app)
      .get('/api/workspaces/me')
      .set('Authorization', `Bearer ${token}`);

    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.success, true);
    assert.equal(meRes.body.data.id, workspace.id);
    assert.equal(meRes.body.data.tokenHash, undefined);
  });

  it('rejects missing, malformed, or invalid workspace tokens with 401', async () => {
    const missing = await request(app).get('/api/workspaces/me');
    assert.equal(missing.status, 401);
    assert.equal(missing.body.error.code, 'UNAUTHORIZED');

    const malformed = await request(app)
      .get('/api/workspaces/me')
      .set('Authorization', 'Token abc123');
    assert.equal(malformed.status, 401);

    const invalid = await request(app)
      .get('/api/workspaces/me')
      .set('Authorization', 'Bearer non-existent-token-value');
    assert.equal(invalid.status, 401);
    assert.equal(invalid.body.error.code, 'UNAUTHORIZED');
  });

  it('sets security headers via Helmet', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.ok(res.headers['x-frame-options']);
  });
});
