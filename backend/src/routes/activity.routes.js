import { Router } from 'express';

import { authenticate } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { ticketIdSchema } from '../middlewares/schemas/ticket.js';
import { activityController } from '../controllers/activity.controller.js';

const router = Router();

router.use(authenticate);
router.get('/:ticketId/activity', validate(ticketIdSchema, 'params'), activityController.list);

export default router;
