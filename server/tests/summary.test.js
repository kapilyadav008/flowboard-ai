process.env.NODE_ENV = 'test';

import { describe, it, before, after, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { startTestDB, clearTestDB, stopTestDB } from './helpers/testDb.js';
import { createApp } from '../src/app.js';
import {
  computeBoardStats,
  setSummaryProvider,
  clearSummaryCache,
} from '../src/services/summaryService.js';

describe('POST /api/boards/:boardId/summary', () => {
  const app = createApp();
  let tokenA;
  let tokenB;

  before(async () => {
    await startTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
    clearSummaryCache();
    setSummaryProvider(null);
    const wsA = await request(app).post('/api/workspaces').send({ label: 'Workspace A' });
    const wsB = await request(app).post('/api/workspaces').send({ label: 'Workspace B' });
    tokenA = wsA.body.data.token;
    tokenB = wsB.body.data.token;
  });

  afterEach(() => {
    setSummaryProvider(null);
    clearSummaryCache();
  });

  after(async () => {
    await stopTestDB();
  });

  async function seedPopulatedBoard(token = tokenA) {
    const createRes = await request(app)
      .post('/api/boards')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Release Board',
        description: 'Q1 launch tasks',
        lists: [
          { title: 'To Do', status: 'todo' },
          { title: 'In Progress', status: 'in_progress' },
          { title: 'Review', status: 'review' },
          { title: 'Done', status: 'done' },
        ],
      });

    let board = createRes.body.data;
    const [todo, inProgress, review, done] = board.lists;

    const cardsToAdd = [
      { listId: todo.id, title: 'Fix billing bug', priority: 'urgent', dueDate: '2020-01-10T00:00:00.000Z' },
      { listId: inProgress.id, title: 'Ship docs', priority: 'high', dueDate: '2099-05-01T00:00:00.000Z' },
      { listId: review.id, title: 'Design QA', priority: 'medium', dueDate: null },
      { listId: done.id, title: 'Setup repo', priority: 'urgent', dueDate: '2020-01-01T00:00:00.000Z' },
    ];

    for (const card of cardsToAdd) {
      const res = await request(app)
        .post(`/api/boards/${board.id}/lists/${card.listId}/cards`)
        .set('Authorization', `Bearer ${token}`)
        .send({ version: board.version, ...card });
      assert.equal(res.status, 201);
      board = res.body.data.board;
    }

    return board;
  }

  it('calculates board statistics accurately', () => {
    const now = new Date('2026-12-30T12:00:00.000Z');
    const stats = computeBoardStats(
      {
        lists: [
          {
            status: 'todo',
            cards: [
              { priority: 'urgent', dueDate: '2026-12-20T00:00:00.000Z' }, // overdue + high/urgent
              { priority: 'low', dueDate: '2026-12-30T00:00:00.000Z' }, // due today (not overdue)
            ],
          },
          {
            status: 'in_progress',
            cards: [{ priority: 'high', dueDate: null }], // in progress + high/urgent
          },
          {
            status: 'review',
            cards: [{ priority: 'medium', dueDate: '2026-12-29T00:00:00.000Z' }], // in progress + overdue
          },
          {
            status: 'done',
            cards: [
              { priority: 'urgent', dueDate: '2026-12-01T00:00:00.000Z' }, // completed (ignored for overdue/pending)
              { priority: 'low', dueDate: null },
            ],
          },
        ],
      },
      now
    );

    assert.deepEqual(stats, {
      totalTasks: 6,
      completedTasks: 2,
      inProgressTasks: 2,
      remainingTasks: 4,
      highPriorityPendingTasks: 2,
      overdueTasks: 2,
      completionPercentage: 33,
    });
  });

  it('handles empty boards without calling Gemini', async () => {
    let called = false;
    setSummaryProvider(async () => {
      called = true;
      return '{}';
    });

    const createRes = await request(app)
      .post('/api/boards')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ title: 'Empty Board' });
    const board = createRes.body.data;

    const res = await request(app)
      .post(`/api/boards/${board.id}/summary`)
      .set('Authorization', `Bearer ${tokenA}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(called, false);
    assert.equal(res.body.data.empty, true);
    assert.equal(res.body.data.overview, null);
    assert.deepEqual(res.body.data.risks, []);
    assert.deepEqual(res.body.data.nextSteps, []);
    assert.equal(res.body.data.boardVersion, board.version);
    assert.equal(res.body.data.stats.totalTasks, 0);
  });

  it('returns validated structured summary and caches by board version', async () => {
    let callCount = 0;
    setSummaryProvider(async ({ prompt }) => {
      callCount += 1;
      assert.ok(prompt.includes('<board_data>'));
      assert.ok(prompt.includes('Release Board'));
      return JSON.stringify({
        overview: '1 of 4 tasks is complete with 2 items actively moving.',
        risks: ['Fix billing bug is urgent and overdue.'],
        nextSteps: ['Resolve Fix billing bug immediately before shipping docs.'],
      });
    });

    const board = await seedPopulatedBoard();

    const first = await request(app)
      .post(`/api/boards/${board.id}/summary`)
      .set('Authorization', `Bearer ${tokenA}`);

    assert.equal(first.status, 200);
    assert.equal(first.body.data.empty, false);
    assert.equal(first.body.data.cached, false);
    assert.equal(first.body.data.boardVersion, board.version);
    assert.ok(first.body.data.generatedAt);
    assert.ok(first.body.data.model);
    assert.equal(first.body.data.stats.totalTasks, 4);
    assert.equal(first.body.data.stats.completedTasks, 1);
    assert.equal(first.body.data.stats.inProgressTasks, 2);
    assert.equal(first.body.data.stats.highPriorityPendingTasks, 2);
    assert.equal(first.body.data.stats.overdueTasks, 1);
    assert.equal(callCount, 1);

    // Same version -> served from cache
    const second = await request(app)
      .post(`/api/boards/${board.id}/summary`)
      .set('Authorization', `Bearer ${tokenA}`);

    assert.equal(second.status, 200);
    assert.equal(second.body.data.cached, true);
    assert.equal(callCount, 1);

    // Bump board version -> cache invalidated
    const rename = await request(app)
      .patch(`/api/boards/${board.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ version: board.version, title: 'Release Board v2' });
    assert.equal(rename.status, 200);

    const third = await request(app)
      .post(`/api/boards/${board.id}/summary`)
      .set('Authorization', `Bearer ${tokenA}`);

    assert.equal(third.status, 200);
    assert.equal(third.body.data.cached, false);
    assert.equal(third.body.data.boardVersion, rename.body.data.version);
    assert.equal(callCount, 2);
  });

  it('deduplicates concurrent summary requests for the same board version', async () => {
    let callCount = 0;
    setSummaryProvider(async () => {
      callCount += 1;
      await new Promise((resolve) => setTimeout(resolve, 60));
      return JSON.stringify({
        overview: 'Concurrent request shared response.',
        risks: [],
        nextSteps: ['Keep moving tasks forward.'],
      });
    });

    const board = await seedPopulatedBoard();

    const [r1, r2] = await Promise.all([
      request(app)
        .post(`/api/boards/${board.id}/summary`)
        .set('Authorization', `Bearer ${tokenA}`),
      request(app)
        .post(`/api/boards/${board.id}/summary`)
        .set('Authorization', `Bearer ${tokenA}`),
    ]);

    assert.equal(r1.status, 200);
    assert.equal(r2.status, 200);
    assert.equal(callCount, 1);
  });

  it('handles malformed JSON and schema-invalid responses gracefully', async () => {
    const board = await seedPopulatedBoard();

    setSummaryProvider(async () => 'not valid json {{{');
    const badJson = await request(app)
      .post(`/api/boards/${board.id}/summary`)
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(badJson.status, 502);
    assert.equal(badJson.body.error.code, 'AI_INVALID_RESPONSE');

    setSummaryProvider(async () => JSON.stringify({ overview: '' }));
    const badSchema = await request(app)
      .post(`/api/boards/${board.id}/summary`)
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(badSchema.status, 502);
    assert.equal(badSchema.body.error.code, 'AI_INVALID_RESPONSE');
  });

  it('maps Gemini provider failures to clear HTTP errors', async () => {
    const board = await seedPopulatedBoard();

    setSummaryProvider(async () => {
      const err = new Error('RESOURCE_EXHAUSTED quota exceeded');
      err.status = 429;
      throw err;
    });
    const quota = await request(app)
      .post(`/api/boards/${board.id}/summary`)
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(quota.status, 429);
    assert.equal(quota.body.error.code, 'AI_QUOTA_EXCEEDED');

    setSummaryProvider(async () => {
      const err = new Error('model not found');
      err.status = 404;
      throw err;
    });
    const missingModel = await request(app)
      .post(`/api/boards/${board.id}/summary`)
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(missingModel.status, 503);
    assert.equal(missingModel.body.error.code, 'AI_MODEL_UNAVAILABLE');

    setSummaryProvider(async () => {
      const err = new Error('Request timed out');
      err.name = 'AbortError';
      throw err;
    });
    const timeout = await request(app)
      .post(`/api/boards/${board.id}/summary`)
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(timeout.status, 504);
    assert.equal(timeout.body.error.code, 'AI_TIMEOUT');
  });

  it('enforces workspace authorization', async () => {
    const board = await seedPopulatedBoard(tokenA);

    const noAuth = await request(app).post(`/api/boards/${board.id}/summary`);
    assert.equal(noAuth.status, 401);

    const otherWs = await request(app)
      .post(`/api/boards/${board.id}/summary`)
      .set('Authorization', `Bearer ${tokenB}`);
    assert.equal(otherWs.status, 404);
  });
});
