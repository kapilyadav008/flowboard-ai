import * as boardService from '../services/boardService.js';

export async function createCard(req, res) {
  const result = await boardService.createCard(
    req.workspace._id,
    req.validated.params.boardId,
    req.validated.params.listId,
    req.validated.body
  );
  res.status(201).json({
    success: true,
    data: result,
  });
}

export async function updateCard(req, res) {
  const result = await boardService.updateCard(
    req.workspace._id,
    req.validated.params.boardId,
    req.validated.params.listId,
    req.validated.params.cardId,
    req.validated.body
  );
  res.status(200).json({
    success: true,
    data: result,
  });
}

export async function deleteCard(req, res) {
  const board = await boardService.deleteCard(
    req.workspace._id,
    req.validated.params.boardId,
    req.validated.params.listId,
    req.validated.params.cardId,
    req.validated.body
  );
  res.status(200).json({
    success: true,
    data: board,
  });
}

export async function moveCard(req, res) {
  const board = await boardService.moveCard(
    req.workspace._id,
    req.validated.params.boardId,
    req.validated.params.cardId,
    req.validated.body
  );
  res.status(200).json({
    success: true,
    data: board,
  });
}
