import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import fs from 'fs';

import authMiddleware from '../middleware/authMiddleware.js';
import verifyToken from '../middleware/verifyToken.js';
import Complaint from '../models/Complaint.js';
import User from '../models/User.js';
import {
  createComplaint,
  deleteComplaint,
  getAllComplaints,
  getComplaintById,
  getMyComplaints,
  updateComplaint
} from '../controllers/complaintController.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Ensure uploads/complaints folder exists
const complaintsUploadsDir = path.join(__dirname, '../uploads/complaints');
if (!fs.existsSync(complaintsUploadsDir)) {
  fs.mkdirSync(complaintsUploadsDir, { recursive: true });
}

// Multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, complaintsUploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

// Multer file filter: image or video only + store custom size limit
const fileFilter = (req, file, cb) => {
  const isImage = file.mimetype.startsWith('image/');
  const isVideo = file.mimetype.startsWith('video/');

  if (!isImage && !isVideo) {
    return cb(new Error('Only image and video files are allowed'), false);
  }

  // Set custom size limit to file object
  file._customSizeLimit = isImage
    ? 10 * 1024 * 1024 // 10MB for images
    : 100 * 1024 * 1024; // 100MB for videos

  cb(null, true);
};

// Multer upload config (no global fileSize limit)
const upload = multer({
  storage,
  fileFilter,
});

// Custom middleware to check file sizes per file
const checkFileSizes = (req, res, next) => {
  if (!req.files) return next();

  for (const file of req.files) {
    if (file.size > file._customSizeLimit) {
      return res.status(400).json({
        success: false,
        message: `${file.originalname} exceeds allowed size limit`
      });
    }
  }

  next();
};

// Routes
router.get("/usercomplaints",authMiddleware, getMyComplaints);
// Public: Get all complaints
router.get('/', getAllComplaints);

// Get complaint by ID
router.get('/:id', getComplaintById);

// Create complaint with media (max 5 files), token required
router.post(
  '/',
  verifyToken,
  upload.array('media', 5),
  checkFileSizes,
  createComplaint
);

// Update complaint (auth protected)
router.put('/:id', authMiddleware, updateComplaint);

// Delete complaint (auth protected)
router.delete('/:id', authMiddleware, deleteComplaint);





// Update your controller
router.get('/mycomplaints', verifyToken, async (req, res) => {
  try {
    const complaints = await Complaint.find({ createdBy: req.user._id })
      .populate('createdBy', 'name')
      .populate('department', 'name')
      .populate('assignedOfficer', 'name')
      .populate({
        path: 'comments',
        populate: {
          path: 'author',
          select: 'name email'
        }
      })
      .sort({ createdAt: -1 });

    res.status(200).json({ data: complaints });
  } catch (error) {
    console.error('Error fetching complaints:', error);
    res.status(500).json({ message: 'Server error' });
  }
});



// Officer: Get complaints for logged-in officer’s department
router.get('/department', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('department');

    if (!user || user.role !== 'officer') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const complaints = await Complaint.find({ department: user.department._id })
      .populate('department')
      .populate('assignedOfficer')
      .populate('createdBy');

    res.json(complaints);
  } catch (err) {
    console.error('Error fetching department complaints:', err);
    res.status(500).json({ error: 'Failed to fetch complaints' });
  }
});





// routes/complaints.js
router.get('/stats', verifyToken, async (req, res) => {
  try {
    const all = await Complaint.find({});
    const stats = {
      total: all.length,
      pending: all.filter(c => c.status === 'Pending').length,
      resolved: all.filter(c => c.status === 'Resolved').length,
      inProgress: all.filter(c => c.status === 'In Progress').length,
      rejected: all.filter(c => c.status === 'Rejected').length
    };
    res.status(200).json(stats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching stats', error: err });
  }
});



export default router;


