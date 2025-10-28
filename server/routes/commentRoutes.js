// // routes/commentRoutes.js
// import express from 'express';
// import verifyToken from '../middleware/verifyToken.js';
// import { addComment, getComments } from '../controllers/commentController.js';

// const commentRoutes = express.Router();
// commentRoutes.post('/:complaintId', verifyToken, addComment);

// // ✅ GET route for fetching comments of a complaint
// commentRoutes.get('/:complaintId/comments', verifyToken, getComments);

// export default commentRoutes;
import express from 'express';
import { getComments, addComment } from '../controllers/CommentController.js';
import verifyToken from '../middleware/verifyToken.js';

const commentRoutes = express.Router();

// Add comment
commentRoutes.post('/:complaintId', verifyToken, addComment);

// Get comments for a complaint
commentRoutes.get('/:complaintId', getComments);

export default commentRoutes;