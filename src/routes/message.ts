import { Router } from 'express';
import { MessageController } from '../controllers/MessageController';
import { protect } from '../middleware/auth';

const router = Router();

router.post('/', protect, MessageController.send);
router.put('/:messageId/read', protect, MessageController.markAsRead);
router.get('/', MessageController.getChatMessages);

export default router; 