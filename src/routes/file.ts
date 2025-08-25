import { Router } from 'express';
import { FileController } from '../controllers/FileController';
import { protect } from '../middleware/auth';

const router = Router();

router.post('/', protect, FileController.upload);

export default router;