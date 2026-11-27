import { Router } from 'express';

import { authenticate } from '../middlewares/auth.js';
import { userController } from '../controllers/user.controller.js';

const router = Router();

router.get('/me', authenticate, userController.me);

export default router;
