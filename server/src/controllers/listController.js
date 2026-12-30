import * as boardService from '../services/boardService.js';

export async function createList(req, res) {
  const result = await boardService.createList(
    req.workspace._id,
    req.validated.params.boardId,
    req.validated.body
  );
  res.status(201).json({
    success: true,
    data: result,
  });
}

export async function updateList(req, res) {
  const result = await boardService.updateList(
    req.workspace._id,
    req.validated.params.boardId,
    req.validated.params.listId,
    req.validated.body
  );
  res.status(200).json({
    success: true,
    data: result,
  });
}

export async function deleteList(req, res) {
  const board = await boardService.deleteList(
    req.workspace._id,
    req.validated.params.boardId,
    req.validated.params.listId,
    req.validated.body
  );
  res.status(200).json({
    success: true,
    data: board,
  });
}
