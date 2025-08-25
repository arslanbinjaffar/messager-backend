import { Router } from 'express';
import { ChatController } from '../controllers/ChatController';
import { protect } from '../middleware/auth';

const router = Router();

router.post('/', protect, ChatController.create);
router.get('/', protect, ChatController.getUserChats);
router.get('/:chatId', protect, ChatController.getChatById);

export default router;