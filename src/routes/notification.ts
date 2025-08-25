import { Router } from 'express';
import { NotificationController } from '../controllers/NotificationController';
import { protect } from '../middleware/auth';

const router = Router();

router.get('/notifications', protect, NotificationController.getNotifications);
router.put('/notifications/:notificationId/read', protect, NotificationController.markAsRead);

export default router;