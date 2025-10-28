import express from 'express';
import { createNotification, getAllNotifications, getNotificationsByDepartment, isAdmin, verifyToken } from '../controllers/notificationController.js';
import authMiddleware from '../middleware/authMiddleware.js';


const router = express.Router();

router.post('/create', verifyToken, createNotification);

// Admin can view all notifications
router.get('/', verifyToken, isAdmin, getAllNotifications);

// Officer gets only their department's notifications
router.get('/mydepartment', authMiddleware, getNotificationsByDepartment);
export default router;
