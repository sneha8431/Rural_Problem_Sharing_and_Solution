import Notification from '../models/Notification.js';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Department from '../models/Department.js';
// Create notification (Admin)
export const createNotification = async (req, res) => {
  try {
    const { title, message, department } = req.body;

    // ✅ Optional: Validate that the department exists
    const isValid = await Department.findById(department);
    if (!isValid) {
      return res.status(400).json({ error: 'Invalid department ID' });
    }

    const newNotification = new Notification({
      title,
      message,
      department,              // 👈 Already an ObjectId
      createdBy: req.user._id, // ✅ Comes from middleware
    });

    await newNotification.save();
    res.status(201).json({ message: 'Notification created successfully' });
  } catch (error) {
    console.error('Notification creation error:', error);
    res.status(500).json({ error: 'Failed to create notification' });
  }
};



// Admin gets all notifications
export const getAllNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching notifications', error });
  }
};



export const getNotificationsByDepartment = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user || user.role.toLowerCase() !== 'officer') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const department = user.department;
    console.log("User Department:", department);


    const notifications = await Notification.find({ department })
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, notifications });
  } catch (error) {
    console.error('Error getting notifications:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};


// export const getNotificationsByDepartment = async (req, res) => {
//   try {
//     // Step 1: Get the logged-in officer and populate department
//     const user = await User.findById(req.user._id).populate('department');

//     if (!user || user.role.toLowerCase() !== 'officer') {
//       return res.status(403).json({ success: false, message: 'Access denied' });
//     }

//     const departmentName = user.department.name; // Assuming your Department schema has 'name'

//     // Step 2: Fetch notifications matching the officer's department name
//     const notifications = await Notification.find({ department: departmentName })
//       .sort({ createdAt: -1 });

//     res.status(200).json({ success: true, notifications });
//   } catch (error) {
//     console.error('Error getting notifications:', error);
//     res.status(500).json({ success: false, message: 'Server error' });
//   }
// };




export const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Token verification error:', error);
    res.status(401).json({ message: 'Invalid token' });
  }
};



export const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admins only.' });
  }
  next();
};






