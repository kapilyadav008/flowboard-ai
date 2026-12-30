import { randomUUID } from 'node:crypto';
import { Board } from '../models/Board.js';
import { AppError } from '../utils/AppError.js';

const DEFAULT_LISTS = [
  { title: 'To Do', status: 'todo' },
  { title: 'In Progress', status: 'in_progress' },
  { title: 'Review', status: 'review' },
  { title: 'Done', status: 'done' },
];

async function throwBoardMutationError({ boardId, workspaceId, expectedVersion, listId, cardId }) {
  const existing = await Board.findOne({ _id: boardId, workspaceId })
    .select('version lists.id lists.cards.id')
    .lean();

  if (!existing) {
    throw new AppError(404, 'BOARD_NOT_FOUND', 'Board not found.');
  }

  if (existing.version !== expectedVersion) {
    throw new AppError(
      409,
      'VERSION_CONFLICT',
      'Board was modified by another request. Please refresh and try again.',
      { currentVersion: existing.version, expectedVersion }
    );
  }

  if (listId) {
    const list = existing.lists.find((l) => l.id === listId);
    if (!list) {
      throw new AppError(404, 'LIST_NOT_FOUND', 'List not found.');
    }
    if (cardId && !list.cards.some((c) => c.id === cardId)) {
      throw new AppError(404, 'CARD_NOT_FOUND', 'Card not found.');
    }
  }

  throw new AppError(409, 'VERSION_CONFLICT', 'Could not apply board update due to a conflict.');
}

async function throwMoveCardError({
  boardId,
  workspaceId,
  expectedVersion,
  sourceListId,
  targetListId,
  cardId,
  targetIndex,
}) {
  const existing = await Board.findOne({ _id: boardId, workspaceId })
    .select('version lists.id lists.cards.id')
    .lean();

  if (!existing) {
    throw new AppError(404, 'BOARD_NOT_FOUND', 'Board not found.');
  }

  if (existing.version !== expectedVersion) {
    throw new AppError(
      409,
      'VERSION_CONFLICT',
      'Board was modified by another request. Please refresh and try again.',
      { currentVersion: existing.version, expectedVersion }
    );
  }

  const sourceList = existing.lists.find((l) => l.id === sourceListId);
  if (!sourceList) {
    throw new AppError(404, 'LIST_NOT_FOUND', 'Source list not found.');
  }

  if (!sourceList.cards.some((c) => c.id === cardId)) {
    throw new AppError(404, 'CARD_NOT_FOUND', 'Card not found in source list.');
  }

  const targetList = existing.lists.find((l) => l.id === targetListId);
  if (!targetList) {
    throw new AppError(404, 'LIST_NOT_FOUND', 'Destination list not found.');
  }

  const maxIndex =
    sourceListId === targetListId ? sourceList.cards.length - 1 : targetList.cards.length;

  if (targetIndex < 0 || targetIndex > maxIndex) {
    throw new AppError(
      400,
      'INVALID_TARGET_INDEX',
      `Target index must be between 0 and ${maxIndex}.`,
      { min: 0, max: maxIndex, targetIndex }
    );
  }

  throw new AppError(409, 'VERSION_CONFLICT', 'Could not move card due to a conflict.');
}

export async function listBoards(workspaceId) {
  return Board.find({ workspaceId }).sort({ updatedAt: -1 });
}

export async function createBoard(workspaceId, { title, description, lists }) {
  const initialLists = (lists ?? DEFAULT_LISTS).map((list) => ({
    id: randomUUID(),
    title: list.title,
    status: list.status ?? 'custom',
    cards: [],
  }));

  return Board.create({
    workspaceId,
    title,
    description: description ?? '',
    lists: initialLists,
    version: 1,
  });
}

export async function getBoardById(workspaceId, boardId) {
  const board = await Board.findOne({ _id: boardId, workspaceId });
  if (!board) {
    throw new AppError(404, 'BOARD_NOT_FOUND', 'Board not found.');
  }
  return board;
}

export async function updateBoard(workspaceId, boardId, { version, title, description }) {
  const setFields = {};
  if (title !== undefined) setFields.title = title;
  if (description !== undefined) setFields.description = description;

  const updated = await Board.findOneAndUpdate(
    { _id: boardId, workspaceId, version },
    { $set: setFields, $inc: { version: 1 } },
    { returnDocument: 'after', runValidators: true }
  );

  if (!updated) {
    await throwBoardMutationError({ boardId, workspaceId, expectedVersion: version });
  }

  return updated;
}

export async function deleteBoard(workspaceId, boardId, { version } = {}) {
  const filter = { _id: boardId, workspaceId };
  if (version !== undefined) {
    filter.version = version;
  }

  const deleted = await Board.findOneAndDelete(filter);
  if (!deleted) {
    if (version !== undefined) {
      await throwBoardMutationError({ boardId, workspaceId, expectedVersion: version });
    }
    throw new AppError(404, 'BOARD_NOT_FOUND', 'Board not found.');
  }

  return { id: deleted._id.toString() };
}

export async function createList(workspaceId, boardId, { version, title, status }) {
  const newList = {
    id: randomUUID(),
    title,
    status: status ?? 'custom',
    cards: [],
  };

  const updated = await Board.findOneAndUpdate(
    { _id: boardId, workspaceId, version },
    { $push: { lists: newList }, $inc: { version: 1 } },
    { returnDocument: 'after', runValidators: true }
  );

  if (!updated) {
    await throwBoardMutationError({ boardId, workspaceId, expectedVersion: version });
  }

  return {
    board: updated,
    list: updated.lists.find((l) => l.id === newList.id),
  };
}

export async function updateList(workspaceId, boardId, listId, { version, title, status }) {
  const setFields = {};
  if (title !== undefined) setFields['lists.$.title'] = title;
  if (status !== undefined) setFields['lists.$.status'] = status;

  const updated = await Board.findOneAndUpdate(
    { _id: boardId, workspaceId, version, 'lists.id': listId },
    { $set: setFields, $inc: { version: 1 } },
    { returnDocument: 'after', runValidators: true }
  );

  if (!updated) {
    await throwBoardMutationError({ boardId, workspaceId, expectedVersion: version, listId });
  }

  return {
    board: updated,
    list: updated.lists.find((l) => l.id === listId),
  };
}

export async function deleteList(workspaceId, boardId, listId, { version }) {
  const updated = await Board.findOneAndUpdate(
    { _id: boardId, workspaceId, version, 'lists.id': listId },
    { $pull: { lists: { id: listId } }, $inc: { version: 1 } },
    { returnDocument: 'after' }
  );

  if (!updated) {
    await throwBoardMutationError({ boardId, workspaceId, expectedVersion: version, listId });
  }

  return updated;
}

export async function createCard(
  workspaceId,
  boardId,
  listId,
  { version, title, description, priority, dueDate }
) {
  const now = new Date();
  const newCard = {
    id: randomUUID(),
    title,
    description: description ?? '',
    priority: priority ?? 'medium',
    dueDate: dueDate ?? null,
    createdAt: now,
    updatedAt: now,
  };

  const updated = await Board.findOneAndUpdate(
    { _id: boardId, workspaceId, version, 'lists.id': listId },
    { $push: { 'lists.$.cards': newCard }, $inc: { version: 1 } },
    { returnDocument: 'after', runValidators: true }
  );

  if (!updated) {
    await throwBoardMutationError({ boardId, workspaceId, expectedVersion: version, listId });
  }

  const list = updated.lists.find((l) => l.id === listId);
  return {
    board: updated,
    card: list.cards.find((c) => c.id === newCard.id),
  };
}

export async function updateCard(
  workspaceId,
  boardId,
  listId,
  cardId,
  { version, title, description, priority, dueDate }
) {
  const setFields = {
    'lists.$[list].cards.$[card].updatedAt': new Date(),
  };
  if (title !== undefined) setFields['lists.$[list].cards.$[card].title'] = title;
  if (description !== undefined) setFields['lists.$[list].cards.$[card].description'] = description;
  if (priority !== undefined) setFields['lists.$[list].cards.$[card].priority'] = priority;
  if (dueDate !== undefined) setFields['lists.$[list].cards.$[card].dueDate'] = dueDate;

  const updated = await Board.findOneAndUpdate(
    {
      _id: boardId,
      workspaceId,
      version,
      lists: { $elemMatch: { id: listId, 'cards.id': cardId } },
    },
    { $set: setFields, $inc: { version: 1 } },
    {
      returnDocument: 'after',
      runValidators: true,
      arrayFilters: [{ 'list.id': listId }, { 'card.id': cardId }],
    }
  );

  if (!updated) {
    await throwBoardMutationError({
      boardId,
      workspaceId,
      expectedVersion: version,
      listId,
      cardId,
    });
  }

  const list = updated.lists.find((l) => l.id === listId);
  return {
    board: updated,
    card: list.cards.find((c) => c.id === cardId),
  };
}

export async function deleteCard(workspaceId, boardId, listId, cardId, { version }) {
  const updated = await Board.findOneAndUpdate(
    {
      _id: boardId,
      workspaceId,
      version,
      lists: { $elemMatch: { id: listId, 'cards.id': cardId } },
    },
    { $pull: { 'lists.$.cards': { id: cardId } }, $inc: { version: 1 } },
    { returnDocument: 'after' }
  );

  if (!updated) {
    await throwBoardMutationError({
      boardId,
      workspaceId,
      expectedVersion: version,
      listId,
      cardId,
    });
  }

  return updated;
}

export async function moveCard(
  workspaceId,
  boardId,
  cardId,
  { sourceListId, targetListId, targetIndex, version }
) {
  const now = new Date();
  const isSameList = sourceListId === targetListId;

  const targetListCardsExpr = {
    $ifNull: [
      {
        $first: {
          $map: {
            input: {
              $filter: {
                input: '$lists',
                as: 'l',
                cond: { $eq: ['$$l.id', targetListId] },
              },
            },
            as: 'tl',
            in: '$$tl.cards',
          },
        },
      },
      [],
    ],
  };

  const maxIndexExpr = isSameList
    ? { $subtract: [{ $size: targetListCardsExpr }, 1] }
    : { $size: targetListCardsExpr };

  const filter = {
    _id: boardId,
    workspaceId,
    version,
    lists: isSameList
      ? { $elemMatch: { id: sourceListId, 'cards.id': cardId } }
      : {
          $all: [
            { $elemMatch: { id: sourceListId, 'cards.id': cardId } },
            { $elemMatch: { id: targetListId } },
          ],
        },
    $expr: {
      $and: [{ $gte: [targetIndex, 0] }, { $lte: [targetIndex, maxIndexExpr] }],
    },
  };

  const movePipeline = [
    {
      $set: {
        __movedCard: {
          $first: {
            $filter: {
              input: {
                $first: {
                  $map: {
                    input: {
                      $filter: {
                        input: '$lists',
                        as: 'l',
                        cond: { $eq: ['$$l.id', sourceListId] },
                      },
                    },
                    as: 'sl',
                    in: '$$sl.cards',
                  },
                },
              },
              as: 'c',
              cond: { $eq: ['$$c.id', cardId] },
            },
          },
        },
      },
    },
    {
      $set: {
        lists: {
          $map: {
            input: '$lists',
            as: 'l',
            in: {
              $let: {
                vars: {
                  cleanedCards: {
                    $cond: [
                      { $eq: ['$$l.id', sourceListId] },
                      {
                        $filter: {
                          input: '$$l.cards',
                          as: 'c',
                          cond: { $ne: ['$$c.id', cardId] },
                        },
                      },
                      '$$l.cards',
                    ],
                  },
                },
                in: {
                  $cond: [
                    { $eq: ['$$l.id', targetListId] },
                    {
                      $mergeObjects: [
                        '$$l',
                        {
                          cards: {
                            $concatArrays: [
                              {
                                $cond: [
                                  { $eq: [targetIndex, 0] },
                                  [],
                                  { $slice: ['$$cleanedCards', 0, targetIndex] },
                                ],
                              },
                              [
                                {
                                  $mergeObjects: ['$__movedCard', { updatedAt: now }],
                                },
                              ],
                              {
                                $cond: [
                                  { $gte: [targetIndex, { $size: '$$cleanedCards' }] },
                                  [],
                                  {
                                    $slice: [
                                      '$$cleanedCards',
                                      targetIndex,
                                      { $size: '$$cleanedCards' },
                                    ],
                                  },
                                ],
                              },
                            ],
                          },
                        },
                      ],
                    },
                    {
                      $mergeObjects: ['$$l', { cards: '$$cleanedCards' }],
                    },
                  ],
                },
              },
            },
          },
        },
        version: { $add: ['$version', 1] },
        updatedAt: now,
      },
    },
    { $unset: '__movedCard' },
  ];

  const updated = await Board.findOneAndUpdate(filter, movePipeline, {
    returnDocument: 'after',
    updatePipeline: true,
  });

  if (!updated) {
    await throwMoveCardError({
      boardId,
      workspaceId,
      expectedVersion: version,
      sourceListId,
      targetListId,
      cardId,
      targetIndex,
    });
  }

  return updated;
}
