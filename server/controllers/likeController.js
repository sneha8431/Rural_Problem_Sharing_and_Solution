import mongoose from 'mongoose';
import Complaint from '../models/Complaint.js';

export const toggleLike = async (req, res) => {
  const userId = req.body.userId || req.user.id;
  const { complaintId } = req.params;

  try {
    if (!mongoose.Types.ObjectId.isValid(complaintId)) {
      return res.status(400).json({ error: 'Invalid complaint ID' });
    }

    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found' });
    }

    const alreadyLiked = complaint.likes.some(
      (id) => id.toString() === userId
    );

    if (alreadyLiked) {
      complaint.likes = complaint.likes.filter((id) => id.toString() !== userId);
    } else {
      complaint.likes.push(userId);
    }

    await complaint.save();

    res.status(200).json({
      success: true,
      message: alreadyLiked ? 'Unliked' : 'Liked',
      likeCount: complaint.likes.length,
      likes: complaint.likes,
      likedByUser: !alreadyLiked,
    });
  } catch (error) {
    console.error('Toggle like error:', error);
    res.status(500).json({ error: 'Failed to update like. Please try again.' });
  }
};
