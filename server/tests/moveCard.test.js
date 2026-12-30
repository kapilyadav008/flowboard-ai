process.env.NODE_ENV = 'test';

import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { startTestDB, clearTestDB, stopTestDB } from './helpers/testDb.js';
import { createApp } from '../src/app.js';

describe('PATCH /api/boards/:boardId/cards/:cardId/move', () => {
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

  function collectAllCardIds(board) {
    return board.lists.flatMap((list) => list.cards.map((card) => card.id)).sort();
  }

  async function seedBoard() {
    const createRes = await request(app)
      .post('/api/boards')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'Move Test Board',
        lists: [
          { title: 'To Do', status: 'todo' },
          { title: 'In Progress', status: 'in_progress' },
          { title: 'Done', status: 'done' },
        ],
      });
    let board = createRes.body.data;
    const [todo, inProgress, done] = board.lists;

    const cardIds = {};
    for (const [key, listId, title] of [
      ['a', todo.id, 'Card A'],
      ['b', todo.id, 'Card B'],
      ['c', todo.id, 'Card C'],
      ['d', inProgress.id, 'Card D'],
    ]) {
      const res = await request(app)
        .post(`/api/boards/${board.id}/lists/${listId}/cards`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ version: board.version, title });
      assert.equal(res.status, 201);
      board = res.body.data.board;
      cardIds[key] = res.body.data.card.id;
    }

    return { board, listIds: { todo: todo.id, inProgress: inProgress.id, done: done.id }, cardIds };
  }

  it('reorders cards within the same list (first and last positions)', async () => {
    const { board, listIds, cardIds } = await seedBoard();
    const initialIds = collectAllCardIds(board);

    // Move first card (A) to last position (2)
    const toLast = await request(app)
      .patch(`/api/boards/${board.id}/cards/${cardIds.a}/move`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        sourceListId: listIds.todo,
        targetListId: listIds.todo,
        targetIndex: 2,
        version: board.version,
      });

    assert.equal(toLast.status, 200);
    assert.equal(toLast.body.data.version, board.version + 1);
    assert.deepEqual(
      toLast.body.data.lists[0].cards.map((c) => c.id),
      [cardIds.b, cardIds.c, cardIds.a]
    );
    assert.deepEqual(collectAllCardIds(toLast.body.data), initialIds);

    // Move last card (A) back to first position (0)
    const toFirst = await request(app)
      .patch(`/api/boards/${board.id}/cards/${cardIds.a}/move`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        sourceListId: listIds.todo,
        targetListId: listIds.todo,
        targetIndex: 0,
        version: toLast.body.data.version,
      });

    assert.equal(toFirst.status, 200);
    assert.deepEqual(
      toFirst.body.data.lists[0].cards.map((c) => c.id),
      [cardIds.a, cardIds.b, cardIds.c]
    );
    assert.deepEqual(collectAllCardIds(toFirst.body.data), initialIds);
  });

  it('moves cards across lists to first, last, and empty destination lists without losing or duplicating cards', async () => {
    const { board, listIds, cardIds } = await seedBoard();
    const initialIds = collectAllCardIds(board);

    // Move Card B from To Do -> In Progress at index 0 (first)
    const moveFirst = await request(app)
      .patch(`/api/boards/${board.id}/cards/${cardIds.b}/move`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        sourceListId: listIds.todo,
        targetListId: listIds.inProgress,
        targetIndex: 0,
        version: board.version,
      });

    assert.equal(moveFirst.status, 200);
    assert.deepEqual(
      moveFirst.body.data.lists[0].cards.map((c) => c.id),
      [cardIds.a, cardIds.c]
    );
    assert.deepEqual(
      moveFirst.body.data.lists[1].cards.map((c) => c.id),
      [cardIds.b, cardIds.d]
    );
    assert.deepEqual(collectAllCardIds(moveFirst.body.data), initialIds);

    // Move Card A from To Do -> In Progress at index 2 (last)
    const moveLast = await request(app)
      .patch(`/api/boards/${board.id}/cards/${cardIds.a}/move`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        sourceListId: listIds.todo,
        targetListId: listIds.inProgress,
        targetIndex: 2,
        version: moveFirst.body.data.version,
      });

    assert.equal(moveLast.status, 200);
    assert.deepEqual(
      moveLast.body.data.lists[1].cards.map((c) => c.id),
      [cardIds.b, cardIds.d, cardIds.a]
    );
    assert.deepEqual(collectAllCardIds(moveLast.body.data), initialIds);

    // Move Card C into empty Done list at index 0
    const moveEmpty = await request(app)
      .patch(`/api/boards/${board.id}/cards/${cardIds.c}/move`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        sourceListId: listIds.todo,
        targetListId: listIds.done,
        targetIndex: 0,
        version: moveLast.body.data.version,
      });

    assert.equal(moveEmpty.status, 200);
    assert.equal(moveEmpty.body.data.lists[0].cards.length, 0);
    assert.deepEqual(
      moveEmpty.body.data.lists[2].cards.map((c) => c.id),
      [cardIds.c]
    );
    assert.deepEqual(collectAllCardIds(moveEmpty.body.data), initialIds);

    // Verify persistence with a fresh GET
    const getRes = await request(app)
      .get(`/api/boards/${board.id}`)
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(getRes.status, 200);
    assert.deepEqual(collectAllCardIds(getRes.body.data), initialIds);
    assert.deepEqual(
      getRes.body.data.lists[2].cards.map((c) => c.id),
      [cardIds.c]
    );
  });

  it('rejects invalid destination list or out-of-range target index', async () => {
    const { board, listIds, cardIds } = await seedBoard();

    const missingTarget = await request(app)
      .patch(`/api/boards/${board.id}/cards/${cardIds.a}/move`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        sourceListId: listIds.todo,
        targetListId: 'does-not-exist',
        targetIndex: 0,
        version: board.version,
      });
    assert.equal(missingTarget.status, 404);
    assert.equal(missingTarget.body.error.code, 'LIST_NOT_FOUND');

    const tooHighSame = await request(app)
      .patch(`/api/boards/${board.id}/cards/${cardIds.a}/move`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        sourceListId: listIds.todo,
        targetListId: listIds.todo,
        targetIndex: 3, // max is 2 for same list of length 3
        version: board.version,
      });
    assert.equal(tooHighSame.status, 400);
    assert.equal(tooHighSame.body.error.code, 'INVALID_TARGET_INDEX');

    const tooHighEmpty = await request(app)
      .patch(`/api/boards/${board.id}/cards/${cardIds.a}/move`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        sourceListId: listIds.todo,
        targetListId: listIds.done,
        targetIndex: 1, // max is 0 for empty list
        version: board.version,
      });
    assert.equal(tooHighEmpty.status, 400);
    assert.equal(tooHighEmpty.body.error.code, 'INVALID_TARGET_INDEX');

    const negative = await request(app)
      .patch(`/api/boards/${board.id}/cards/${cardIds.a}/move`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        sourceListId: listIds.todo,
        targetListId: listIds.done,
        targetIndex: -1,
        version: board.version,
      });
    assert.equal(negative.status, 400);
    assert.equal(negative.body.error.code, 'VALIDATION_ERROR');
  });

  it('rejects stale board version and prevents concurrent move overwrites', async () => {
    const { board, listIds, cardIds } = await seedBoard();
    const initialIds = collectAllCardIds(board);

    const stale = await request(app)
      .patch(`/api/boards/${board.id}/cards/${cardIds.a}/move`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        sourceListId: listIds.todo,
        targetListId: listIds.done,
        targetIndex: 0,
        version: board.version - 1,
      });
    assert.equal(stale.status, 409);
    assert.equal(stale.body.error.code, 'VERSION_CONFLICT');
    assert.equal(stale.body.error.details.currentVersion, board.version);

    const [m1, m2] = await Promise.all([
      request(app)
        .patch(`/api/boards/${board.id}/cards/${cardIds.a}/move`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          sourceListId: listIds.todo,
          targetListId: listIds.done,
          targetIndex: 0,
          version: board.version,
        }),
      request(app)
        .patch(`/api/boards/${board.id}/cards/${cardIds.b}/move`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          sourceListId: listIds.todo,
          targetListId: listIds.inProgress,
          targetIndex: 0,
          version: board.version,
        }),
    ]);

    assert.deepEqual([m1.status, m2.status].sort(), [200, 409]);

    const verify = await request(app)
      .get(`/api/boards/${board.id}`)
      .set('Authorization', `Bearer ${tokenA}`);
    assert.deepEqual(collectAllCardIds(verify.body.data), initialIds);
  });

  it('blocks unauthorized workspace access', async () => {
    const { board, listIds, cardIds } = await seedBoard();

    const noAuth = await request(app)
      .patch(`/api/boards/${board.id}/cards/${cardIds.a}/move`)
      .send({
        sourceListId: listIds.todo,
        targetListId: listIds.done,
        targetIndex: 0,
        version: board.version,
      });
    assert.equal(noAuth.status, 401);

    const otherWorkspace = await request(app)
      .patch(`/api/boards/${board.id}/cards/${cardIds.a}/move`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({
        sourceListId: listIds.todo,
        targetListId: listIds.done,
        targetIndex: 0,
        version: board.version,
      });
    assert.equal(otherWorkspace.status, 404);
  });
});
