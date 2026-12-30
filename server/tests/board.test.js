process.env.NODE_ENV = 'test';

import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { startTestDB, clearTestDB, stopTestDB } from './helpers/testDb.js';
import { createApp } from '../src/app.js';
import { Board } from '../src/models/Board.js';

describe('Boards, Lists, Cards API & Isolation', () => {
  const app = createApp();
  let tokenA;
  let tokenB;

  before(async () => {
    await startTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
    const wsA = await request(app).post('/api/workspaces').send({ label: 'Workspace A' });
    const wsB = await request(app).post('/api/workspaces').send({ label: 'Workspace B' });
    tokenA = wsA.body.data.token;
    tokenB = wsB.body.data.token;
  });

  after(async () => {
    await stopTestDB();
  });

  async function createSampleBoard(token = tokenA, payload = { title: 'Product Roadmap' }) {
    const res = await request(app)
      .post('/api/boards')
      .set('Authorization', `Bearer ${token}`)
      .send(payload);
    assert.equal(res.status, 201);
    return res.body.data;
  }

  it('creates, reads, updates, and deletes a board with persistence', async () => {
    const created = await createSampleBoard(tokenA, {
      title: 'Sprint 1',
      description: 'Initial sprint planning',
    });

    assert.equal(created.title, 'Sprint 1');
    assert.equal(created.description, 'Initial sprint planning');
    assert.equal(created.version, 1);
    assert.equal(created.lists.length, 4);
    assert.ok(created.createdAt);
    assert.ok(created.updatedAt);

    // Verify persisted in MongoDB
    const persisted = await Board.findById(created.id);
    assert.ok(persisted);
    assert.equal(persisted.title, 'Sprint 1');

    // Update board with version check
    const patchRes = await request(app)
      .patch(`/api/boards/${created.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ version: 1, title: 'Sprint 1 - Updated' });

    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.data.title, 'Sprint 1 - Updated');
    assert.equal(patchRes.body.data.version, 2);

    // List boards
    const listRes = await request(app)
      .get('/api/boards')
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data.length, 1);

    // Delete board
    const delRes = await request(app)
      .delete(`/api/boards/${created.id}?version=2`)
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(delRes.status, 200);
    assert.equal(delRes.body.data.id, created.id);

    const afterDel = await request(app)
      .get(`/api/boards/${created.id}`)
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(afterDel.status, 404);
  });

  it('supports full list and card CRUD with ordered storage and timestamps', async () => {
    const board = await createSampleBoard(tokenA, {
      title: 'Engineering',
      lists: [],
    });
    assert.equal(board.lists.length, 0);

    // Create list
    const createListRes = await request(app)
      .post(`/api/boards/${board.id}/lists`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ version: board.version, title: 'Backlog', status: 'todo' });

    assert.equal(createListRes.status, 201);
    const list = createListRes.body.data.list;
    let currentVersion = createListRes.body.data.board.version;
    assert.ok(list.id);
    assert.equal(list.title, 'Backlog');
    assert.equal(list.status, 'todo');
    assert.equal(currentVersion, 2);

    // Update list
    const updateListRes = await request(app)
      .patch(`/api/boards/${board.id}/lists/${list.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ version: currentVersion, title: 'Ready', status: 'in_progress' });

    assert.equal(updateListRes.status, 200);
    assert.equal(updateListRes.body.data.list.title, 'Ready');
    assert.equal(updateListRes.body.data.list.status, 'in_progress');
    currentVersion = updateListRes.body.data.board.version;

    // Create card
    const dueDate = '2027-01-15T12:00:00.000Z';
    const createCardRes = await request(app)
      .post(`/api/boards/${board.id}/lists/${list.id}/cards`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        version: currentVersion,
        title: 'Implement auth middleware',
        description: 'Verify SHA-256 token hash',
        priority: 'high',
        dueDate,
      });

    assert.equal(createCardRes.status, 201);
    const card = createCardRes.body.data.card;
    currentVersion = createCardRes.body.data.board.version;
    assert.ok(card.id);
    assert.equal(card.title, 'Implement auth middleware');
    assert.equal(card.priority, 'high');
    assert.equal(card.dueDate, dueDate);
    assert.ok(card.createdAt);
    assert.ok(card.updatedAt);

    // Update card
    const updateCardRes = await request(app)
      .patch(`/api/boards/${board.id}/lists/${list.id}/cards/${card.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ version: currentVersion, priority: 'urgent', dueDate: null });

    assert.equal(updateCardRes.status, 200);
    assert.equal(updateCardRes.body.data.card.priority, 'urgent');
    assert.equal(updateCardRes.body.data.card.dueDate, null);
    currentVersion = updateCardRes.body.data.board.version;

    // Delete card
    const deleteCardRes = await request(app)
      .delete(`/api/boards/${board.id}/lists/${list.id}/cards/${card.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ version: currentVersion });

    assert.equal(deleteCardRes.status, 200);
    assert.equal(deleteCardRes.body.data.lists[0].cards.length, 0);
    currentVersion = deleteCardRes.body.data.version;

    // Delete list
    const deleteListRes = await request(app)
      .delete(`/api/boards/${board.id}/lists/${list.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ version: currentVersion });

    assert.equal(deleteListRes.status, 200);
    assert.equal(deleteListRes.body.data.lists.length, 0);
  });

  it('prevents concurrent overwrites with atomic version checks', async () => {
    const board = await createSampleBoard();

    const [res1, res2] = await Promise.all([
      request(app)
        .patch(`/api/boards/${board.id}`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ version: 1, title: 'Update One' }),
      request(app)
        .patch(`/api/boards/${board.id}`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ version: 1, title: 'Update Two' }),
    ]);

    const statuses = [res1.status, res2.status].sort();
    assert.deepEqual(statuses, [200, 409]);

    const conflict = res1.status === 409 ? res1 : res2;
    assert.equal(conflict.body.error.code, 'VERSION_CONFLICT');
    assert.equal(conflict.body.error.details.currentVersion, 2);
  });

  it('validates input and returns 400 with structured details', async () => {
    const missingTitle = await request(app)
      .post('/api/boards')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ description: 'No title here' });
    assert.equal(missingTitle.status, 400);
    assert.equal(missingTitle.body.error.code, 'VALIDATION_ERROR');

    const badId = await request(app)
      .get('/api/boards/not-an-object-id')
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(badId.status, 400);
    assert.equal(badId.body.error.code, 'VALIDATION_ERROR');

    const board = await createSampleBoard();
    const listId = board.lists[0].id;

    const badPriority = await request(app)
      .post(`/api/boards/${board.id}/lists/${listId}/cards`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ version: 1, title: 'Task', priority: 'extreme' });
    assert.equal(badPriority.status, 400);
    assert.equal(badPriority.body.error.code, 'VALIDATION_ERROR');

    const emptyPatch = await request(app)
      .patch(`/api/boards/${board.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ version: 1 });
    assert.equal(emptyPatch.status, 400);
    assert.equal(emptyPatch.body.error.code, 'VALIDATION_ERROR');
  });

  it('strictly isolates boards, lists, and cards between workspaces', async () => {
    const boardA = await createSampleBoard(tokenA, { title: 'Secret Board A' });
    const listId = boardA.lists[0].id;

    // Workspace B lists boards -> empty
    const listB = await request(app)
      .get('/api/boards')
      .set('Authorization', `Bearer ${tokenB}`);
    assert.equal(listB.status, 200);
    assert.equal(listB.body.data.length, 0);

    // Workspace B cannot get, update, or delete board A
    const getB = await request(app)
      .get(`/api/boards/${boardA.id}`)
      .set('Authorization', `Bearer ${tokenB}`);
    assert.equal(getB.status, 404);

    const patchB = await request(app)
      .patch(`/api/boards/${boardA.id}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ version: 1, title: 'Hijacked' });
    assert.equal(patchB.status, 404);

    const deleteB = await request(app)
      .delete(`/api/boards/${boardA.id}`)
      .set('Authorization', `Bearer ${tokenB}`);
    assert.equal(deleteB.status, 404);

    // Workspace B cannot mutate lists or cards on board A
    const addCardB = await request(app)
      .post(`/api/boards/${boardA.id}/lists/${listId}/cards`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ version: 1, title: 'Injected Card' });
    assert.equal(addCardB.status, 404);

    // Verify board A is untouched
    const verifyA = await request(app)
      .get(`/api/boards/${boardA.id}`)
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(verifyA.status, 200);
    assert.equal(verifyA.body.data.title, 'Secret Board A');
    assert.equal(verifyA.body.data.version, 1);
    assert.equal(verifyA.body.data.lists[0].cards.length, 0);
  });
});
