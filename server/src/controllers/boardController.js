import * as boardService from '../services/boardService.js';

export async function getBoards(req, res) {
  const boards = await boardService.listBoards(req.workspace._id);
  res.status(200).json({
    success: true,
    data: boards,
  });
}

export async function createBoard(req, res) {
  const board = await boardService.createBoard(req.workspace._id, req.validated.body);
  res.status(201).json({
    success: true,
    data: board,
  });
}

export async function getBoard(req, res) {
  const board = await boardService.getBoardById(req.workspace._id, req.validated.params.boardId);
  res.status(200).json({
    success: true,
    data: board,
  });
}

export async function updateBoard(req, res) {
  const board = await boardService.updateBoard(
    req.workspace._id,
    req.validated.params.boardId,
    req.validated.body
  );
  res.status(200).json({
    success: true,
    data: board,
  });
}

export async function deleteBoard(req, res) {
  const result = await boardService.deleteBoard(
    req.workspace._id,
    req.validated.params.boardId,
    req.validated.query
  );
  res.status(200).json({
    success: true,
    data: result,
  });
}
