import Comment from '../models/Comment.js';
import Complaint from '../models/Complaint.js';
import mongoose from 'mongoose';

export const addComment = async (req, res) => {
  try {
    const { complaintId } = req.params;
    const { content } = req.body;
    const userId = req.user.id;

    if (!content) {
      return res.status(400).json({ error: 'Comment cannot be empty' });
    }

    if (!mongoose.Types.ObjectId.isValid(complaintId)) {
      return res.status(400).json({ error: 'Invalid complaint ID' });
    }

    const comment = new Comment({
      complaintId,
      content,
      author: userId
    });

    await comment.save();

    const populatedComment = await Comment.findById(comment._id)
      .populate('author', 'name _id profilePicture');

    await Complaint.findByIdAndUpdate(
      complaintId,
      { $push: { comments: comment._id } },
      { new: true }
    );

    return res.status(201).json({
      message: 'Comment added successfully',
      comment: populatedComment
    });

  } catch (error) {
    console.error('Add comment error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};



// export const getComments = async (req, res) => {
//   try {
//     const { complaintId } = req.params;

//     const comments = await Comment.find({ complaint: complaintId })
//       .sort({ createdAt: -1 })
//       .populate('author', 'name profilePicture');

//     res.status(200).json({ comments });
//   } catch (error) {
//     console.error('Error fetching comments:', error);
//     res.status(500).json({ error: 'Failed to fetch comments' });
//   }
// };
export const getComments = async (req, res) => {
  try {
    const { complaintId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(complaintId)) {
      return res.status(400).json({ error: 'Invalid complaint ID' });
    }

    const comments = await Comment.find({ complaintId })
      .sort({ createdAt: -1 })
      .populate('author', 'name email profilePicture')
      .lean();

    res.status(200).json({ 
      success: true,
      comments: comments.map(comment => ({
        ...comment,
        author: comment.author || { name: 'Unknown User' },
        content: comment.content || 'No comment text'
      }))
    });
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch comments' });
  }
};
