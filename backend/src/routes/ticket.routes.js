import { Router } from 'express';

import { authenticate } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import {
  createTicketSchema,
  ticketIdSchema,
  ticketQuerySchema,
  updateTicketSchema,
} from '../middlewares/schemas/ticket.js';
import { ticketController } from '../controllers/ticket.controller.js';

const router = Router();

router.use(authenticate);

router.post('/', validate(createTicketSchema), ticketController.create);
router.get('/my-tickets', validate(ticketQuerySchema, 'query'), ticketController.myTickets);
router.get('/:ticketId', validate(ticketIdSchema, 'params'), ticketController.getById);
router.patch(
  '/:ticketId',
  validate(ticketIdSchema, 'params'),
  validate(updateTicketSchema),
  ticketController.update,
);
router.delete('/:ticketId', validate(ticketIdSchema, 'params'), ticketController.remove);

export default router;
