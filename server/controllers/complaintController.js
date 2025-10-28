import mongoose from 'mongoose';
import Complaint from '../models/Complaint.js';
import Department from '../models/Department.js';
import User from '../models/User.js';
import { sendEmail } from '../utils/email.js';
import path from 'path';
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);



export const createComplaint = async (req, res) => {
  try {
    const { title, description, department: deptName, location } = req.body;
    const user = req.user; // Populated by verifyToken middleware

    // Validate input
    if (!title || !description || !deptName) {
      return res.status(400).json({ error: 'Title, description, and department are required' });
    }

    // Find department by name
    const department = await Department.findOne({ name: deptName });
    if (!department) {
      return res.status(400).json({ error: 'Invalid department selected' });
    }

    // Find officers in the department
    const officers = await User.find({ role: 'officer', department: department._id });

    // Assign the first available officer (can be improved with round-robin, load balancing, etc.)
    const assignedOfficer = officers.length > 0 ? officers[0]._id : null;

    // Process uploaded files
    const mediaFiles = (req.files || []).map(file => ({
  _id: new mongoose.Types.ObjectId(),
  filename: file.filename,
  path: `uploads/complaints/${file.filename}`, // ✅ FIXED HERE
  mimetype: file.mimetype,
  size: file.size
}));

    // Create the complaint document
    const complaint = new Complaint({
      title,
      description,
      department: department._id,
      location,
      createdBy: user._id,
      assignedOfficer,
      media: mediaFiles
    });

    await complaint.save();

    // Send email to assigned officer
    if (assignedOfficer) {
      const officerUser = await User.findById(assignedOfficer);
      if (officerUser) {
        await sendEmail({
          to: officerUser.email,
          subject: 'New Complaint Assigned',
          text: `Dear ${officerUser.name},\n\nYou have been assigned a new complaint titled "${title}".\nDescription: ${description}.\nLocation: ${location}.\n\nPlease check your dashboard.\n\nThank you.`
        });
      }
    }

    res.status(201).json({
      success: true,
      message: 'Complaint created successfully',
      complaint
    });

  } catch (error) {
    console.error('Complaint creation error:', error);
    res.status(500).json({ error: 'Server error while creating complaint' });
  }
};

export const getAllComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .sort('-createdAt')
      .populate('department')
      .populate('assignedOfficer', 'name email');

    const complaintsWithMediaUrls = complaints.map(complaint => ({
      ...complaint.toObject(),
      media: complaint.media.map(file => {
        const normalizedPath = file.path.replace(/\\/g, '/'); // ensure forward slashes
        return {
          _id: file._id,
          filename: file.filename,
          path: normalizedPath,
          mimetype: file.mimetype,
          size: file.size,
          url: `${req.protocol}://${req.get('host')}/${normalizedPath}` // ✅ use full path
        };
      })
    }));

    res.status(200).json({
      success: true,
      count: complaints.length,
      data: complaintsWithMediaUrls
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};



export const updateComplaint = async (req, res) => {
  try {
    const { status } = req.body;

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!complaint) {
      return res.status(404).json({ success: false, error: 'Complaint not found' });
    }

    const updatedComplaint = await Complaint.findById(complaint._id)
      .populate('createdBy', 'name email')
      .lean();

    res.status(200).json({
      success: true,
      data: updatedComplaint,
      message: 'Complaint status updated successfully'
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

export const deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndDelete(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, error: 'Complaint not found' });
    }
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

export const getComplaintById = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, error: 'Invalid complaint ID format' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, error: 'Complaint not found' });

    const complaintObj = complaint.toObject();

    if (complaintObj.media?.length > 0) {
      complaintObj.media = complaintObj.media.map(mediaItem => ({
        ...mediaItem,
        url: `${req.protocol}://${req.get('host')}/uploads/${mediaItem.filename}`
      }));
    }

    return res.status(200).json({ success: true, data: complaintObj });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Server Error' });
  }
};
// ✅ Officer-specific filtering logic
export const getComplaints = async (req, res) => {
  try {
    let complaintsQuery;
    const user = req.user;

    if (user.role === 'admin') {
      complaintsQuery = {};
    } else if (user.role === 'officer') {
      complaintsQuery = { assignedOfficer: user._id };
    } else {
      complaintsQuery = { createdBy: user._id };
    }

    const complaints = await Complaint.find(complaintsQuery)
      .populate('createdBy', 'name email')
      .populate('department', 'name')
      .populate('assignedOfficer', 'name email')
      .sort({ createdAt: -1 });

    const withUrls = complaints.map(complaint => ({
      ...complaint.toObject(),
      media: complaint.media.map(file => ({
        ...file,
        url: `${req.protocol}://${req.get('host')}/uploads/${file.filename}`
      }))
    }));

    res.status(200).json({
      success: true,
      count: withUrls.length,
      data: withUrls
    });
  } catch (error) {
    console.error('Error fetching complaints:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
}; 


export const getMyComplaints = async (req, res) => {
  try {
    console.log("getmycomplaints entered with userId:");
    const userId = req.user._id;
    console.log(userId);

    const complaints = await Complaint.find({ createdBy: userId })
      .populate('department', 'name')
      .populate('assignedOfficer', 'name email')
      .sort({ createdAt: -1 });

    const complaintsWithUrls = complaints.map(complaint => {
      const complaintObj = complaint.toObject();

      // Add full media URL to each media file
      complaintObj.media = complaintObj.media.map(file => ({
        ...file,
        url: `${req.protocol}://${req.get('host')}/${file.path.replace(/\\/g, '/')}`  // path-safe
      }));

      return complaintObj;
    });

    res.status(200).json({
      success: true,
      count: complaintsWithUrls.length,
      data: complaintsWithUrls
    });

  } catch (error) {
    console.error('Error fetching user complaints:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching user complaints'
    });
  }
};
