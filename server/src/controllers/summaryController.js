import { generateBoardSummary as generateSummaryService } from '../services/summaryService.js';

export async function generateBoardSummary(req, res) {
  const summary = await generateSummaryService(
    req.workspace._id,
    req.validated.params.boardId
  );

  res.status(200).json({
    success: true,
    data: summary,
  });
}
