import { asyncHandler } from '../utils/asyncHandler.js';
import { success } from '../utils/apiResponse.js';
import { commentService } from '../services/comment.service.js';

export const commentController = {
  add: asyncHandler(async (req, res) => {
    const comment = await commentService.add(
      req.params.ticketId,
      req.user,
      req.body.message,
    );
    success(res, {
      data: { comment },
      message: 'Comment added successfully',
      statusCode: 201,
    });
  }),

  list: asyncHandler(async (req, res) => {
    const comments = await commentService.list(req.params.ticketId, req.user);
    success(res, { data: { comments } });
  }),
};
