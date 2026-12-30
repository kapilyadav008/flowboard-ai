import { Router } from 'express';
import {
  getBoards,
  createBoard,
  getBoard,
  updateBoard,
  deleteBoard,
} from '../controllers/boardController.js';
import { createList, updateList, deleteList } from '../controllers/listController.js';
import { createCard, updateCard, deleteCard, moveCard } from '../controllers/cardController.js';
import { generateBoardSummary } from '../controllers/summaryController.js';
import { aiSummaryRateLimiter } from '../middleware/rateLimiter.js';
import { authWorkspace } from '../middleware/authWorkspace.js';
import { validate } from '../middleware/validate.js';
import {
  boardIdParamsSchema,
  createBoardBodySchema,
  updateBoardBodySchema,
  deleteBoardQuerySchema,
} from '../schemas/boardSchemas.js';
import {
  listParamsSchema,
  createListBodySchema,
  updateListBodySchema,
  deleteListBodySchema,
} from '../schemas/listSchemas.js';
import {
  cardParamsSchema,
  createCardBodySchema,
  updateCardBodySchema,
  deleteCardBodySchema,
  moveCardParamsSchema,
  moveCardBodySchema,
} from '../schemas/cardSchemas.js';

const router = Router();

router.use(authWorkspace);

// Boards
router.get('/', getBoards);
router.post('/', validate({ body: createBoardBodySchema }), createBoard);
router.get('/:boardId', validate({ params: boardIdParamsSchema }), getBoard);
router.patch(
  '/:boardId',
  validate({ params: boardIdParamsSchema, body: updateBoardBodySchema }),
  updateBoard
);
router.delete(
  '/:boardId',
  validate({ params: boardIdParamsSchema, query: deleteBoardQuerySchema }),
  deleteBoard
);
router.post(
  '/:boardId/summary',
  aiSummaryRateLimiter,
  validate({ params: boardIdParamsSchema }),
  generateBoardSummary
);

// Lists
router.post(
  '/:boardId/lists',
  validate({ params: boardIdParamsSchema, body: createListBodySchema }),
  createList
);
router.patch(
  '/:boardId/lists/:listId',
  validate({ params: listParamsSchema, body: updateListBodySchema }),
  updateList
);
router.delete(
  '/:boardId/lists/:listId',
  validate({ params: listParamsSchema, body: deleteListBodySchema }),
  deleteList
);

// Cards
router.patch(
  '/:boardId/cards/:cardId/move',
  validate({ params: moveCardParamsSchema, body: moveCardBodySchema }),
  moveCard
);
router.post(
  '/:boardId/lists/:listId/cards',
  validate({ params: listParamsSchema, body: createCardBodySchema }),
  createCard
);
router.patch(
  '/:boardId/lists/:listId/cards/:cardId',
  validate({ params: cardParamsSchema, body: updateCardBodySchema }),
  updateCard
);
router.delete(
  '/:boardId/lists/:listId/cards/:cardId',
  validate({ params: cardParamsSchema, body: deleteCardBodySchema }),
  deleteCard
);

export default router;
