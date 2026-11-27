import { Router } from 'express';

import { authenticate, requireAdmin } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import {
  assignSchema,
  prioritySchema,
  statusSchema,
  ticketIdSchema,
  ticketQuerySchema,
} from '../middlewares/schemas/ticket.js';
import { adminController } from '../controllers/admin.controller.js';
import { dashboardController } from '../controllers/dashboard.controller.js';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/dashboard', dashboardController.admin);
router.get('/tickets', validate(ticketQuerySchema, 'query'), adminController.listTickets);
router.get('/admins', adminController.listAdmins);
router.get('/tickets/:ticketId', validate(ticketIdSchema, 'params'), adminController.getTicket);
router.patch(
  '/tickets/:ticketId/status',
  validate(ticketIdSchema, 'params'),
  validate(statusSchema),
  adminController.updateStatus,
);
router.patch(
  '/tickets/:ticketId/priority',
  validate(ticketIdSchema, 'params'),
  validate(prioritySchema),
  adminController.updatePriority,
);
router.patch(
  '/tickets/:ticketId/assign',
  validate(ticketIdSchema, 'params'),
  validate(assignSchema),
  adminController.assign,
);

export default router;
