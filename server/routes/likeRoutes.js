// routes/likeRoutes.js
import express from 'express';
import verifyToken from '../middleware/verifyToken.js';
import { toggleLike } from '../controllers/likeController.js';

const router = express.Router();

// ✅ FIXED route path (no /complaints prefix needed)
router.post('/:complaintId/like', verifyToken, toggleLike);

export default router;
