import { Router } from 'express';

import { authenticate } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { ticketIdSchema } from '../middlewares/schemas/ticket.js';
import { createCommentSchema } from '../middlewares/schemas/comment.js';
import { commentController } from '../controllers/comment.controller.js';

const router = Router();

router.use(authenticate);
router.get('/:ticketId/comments', validate(ticketIdSchema, 'params'), commentController.list);
router.post(
  '/:ticketId/comments',
  validate(ticketIdSchema, 'params'),
  validate(createCommentSchema),
  commentController.add,
);

export default router;
