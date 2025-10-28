// routes/authRoutes.js
import express from 'express';
import {     forgotPassword, loginUser, registerUser, sendResetCode, } from '../controllers/UserController.js';

import { changePassword, getUserProfile, updateAvatar, updateUserProfile } from '../controllers/userControl.js';
import upload from '../middleware/multerConfig.js';
// import authMiddleware from '../middleware/authMiddleware.js';
import { protect } from '../middleware/protect.js';
// import upload from '../middleware/upload.js';
const router = express.Router();

// User registration route
router.post('/register', registerUser);

// Login route for users, admins, and officers
router.post('/login', loginUser);

router.post('/send-code', sendResetCode); // Sends email with code
router.post('/forgot-password', forgotPassword); // Resets password
// router.route('/profile')
//   .get(protect, getUserProfile)
//   .put(protect, updateUserProfile);

// // Get current user data
// router.get('/me', authMiddleware, getCurrentUser);

// Admin approval routes
// router.get('/pending-admins', authMiddleware, getPendingAdmins);
// router.put('/approve-admin/:id', authMiddleware, approveAdmin);
// router.put('/reject-admin/:id', authMiddleware, rejectAdmin);

router.route('/profile')
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile);

router.route('/avatar')
  .post(protect, upload.single('avatar'), updateAvatar);

router.route('/password')
  .put(protect,changePassword );









export default router;
