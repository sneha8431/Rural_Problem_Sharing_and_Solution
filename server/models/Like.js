import mongoose from 'mongoose';

const likeSchema = new mongoose.Schema({
  complaintId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Complaint',
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

// Prevent a user liking the same complaint multiple times
likeSchema.index({ complaintId: 1, userId: 1 }, { unique: true });

export default mongoose.model('Like', likeSchema);