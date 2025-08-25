import { Router } from 'express';
import { protect } from '../middleware/auth';
import { UserController } from '../controllers/UserController';

const router = Router();

router.get('/me', protect, UserController.getUser);
router.get('/', protect, UserController.getAllUser);




export default router;