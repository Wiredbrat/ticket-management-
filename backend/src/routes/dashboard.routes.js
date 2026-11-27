import { Router } from 'express';

import { authenticate, requireAdmin } from '../middlewares/auth.js';
import { dashboardController } from '../controllers/dashboard.controller.js';

const router = Router();

router.get('/user', authenticate, dashboardController.user);
router.get('/admin', authenticate, requireAdmin, dashboardController.admin);

export default router;
