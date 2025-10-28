import User from '../models/User.js';
import asyncHandler from 'express-async-handler';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import bcrypt from 'bcryptjs';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Helper function to delete old avatar if it's not the default
const deleteOldAvatar = (avatarUrl) => {
  if (avatarUrl && !avatarUrl.includes('randomuser.me')) {
    const filename = avatarUrl.split('/').pop();
    const filePath = path.join(__dirname, '../uploads/avatars', filename);
    
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
};

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('-password -__v');
  
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  res.status(200).json({
    success: true,
    data: user
  });
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const { name, email, phone, bio } = req.body; 

  if (name) user.name = name;
  if (email) user.email = email;
  if (phone) user.phone = phone;
  if (bio) user.bio = bio;

  const updatedUser = await user.save();

  res.status(200).json({
    success: true,
    data: {
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      bio: updatedUser.bio,
      avatar: updatedUser.avatar,
      role: updatedUser.role,
      isApproved: updatedUser.isApproved,
      department: updatedUser.department
    }
  });
});

// @desc    Update user avatar
// @route   POST /api/users/avatar
// @access  Private
const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('Please upload a file');
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Delete old avatar if it exists and not default
  deleteOldAvatar(user.avatar);

  user.avatar = `/uploads/avatars/${req.file.filename}`;
  await user.save();

  res.status(200).json({
    success: true,
    avatar: user.avatar
  });
});

// @desc    Change password
// @route   PUT /api/users/password
// @access  Private

const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  const { currentPassword, newPassword } = req.body;

  // ✅ Compare current password with hashed password in DB
  const isMatch = await bcrypt.compare(currentPassword, user.password);
  console.log('Password match:', isMatch);

  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Current password is incorrect' });
  }

  // ✅ Set new password — schema hook will hash it
  user.password = newPassword;

  await user.save();

  return res.status(200).json({
    success: true,
    message: 'Password updated successfully',
  });
});


export { getUserProfile, updateUserProfile, updateAvatar, changePassword };