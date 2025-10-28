import express from 'express';
import Department from '../models/Department.js';
import User from '../models/User.js';
import bcrypt from 'bcrypt';
import verifyToken from '../middleware/verifyToken.js';
import nodemailer from 'nodemailer';
import mongoose from 'mongoose';


const router = express.Router();

// --- Email transporter setup ---
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL,
    pass: process.env.APP_PASSWORD,
  },
});

// --- Public Routes ---

// Create a new department
router.post('/', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'Department name is required' });

    const existing = await Department.findOne({ name });
    if (existing) return res.status(400).json({ error: 'Department already exists' });

    const department = new Department({ name });
    await department.save();

    res.status(201).json(department);
  } catch (err) {
    console.error('Create department error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/', async (req, res) => {
  try {
    const departments = await Department.find();

    const departmentsWithOfficers = await Promise.all(
      departments.map(async (dept) => {
        const officers = await User.find({ department: dept._id, role: 'officer' }).select('-password');
        return { ...dept.toObject(), officers };
      })
    );

    res.json(departmentsWithOfficers);
  } catch (err) {
    console.error('Get departments with officers error:', err);
    res.status(500).json({ error: 'Failed to load departments' });
  }
});

// Add officer to department and send email
router.post('/:id/officers', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const department = await Department.findById(req.params.id);
    if (!department) return res.status(404).json({ error: 'Department not found' });

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: 'User with this email already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);

    const officerUser = new User({
      name,
      email,
      password,
      role: 'officer',
      department: department._id,
    });

    await officerUser.save();

    // Send email notification
    const mailOptions = {
      from: process.env.EMAIL,
      to: email,
      subject: 'Department Officer Assignment',
      html: `
        <h3>Congratulations ${name}!</h3>
        <p>You have been assigned as an officer to the <strong>${department.name}</strong> department.</p>
        <p>Please log in using your credentials:</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Password:</strong> ${password}</p>
        <br/>
        <p>Thank you,<br/>Admin Team</p>
      `,
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error('Email sending failed:', error);
      } else {
        console.log('Email sent:', info.response);
      }
    });

    res.status(201).json({ message: 'Officer created', officerUser });
  } catch (err) {
    console.error('Add officer error:', err);
    res.status(500).json({ error: 'Failed to add officer' });
  }
});

// Get officers of a department (excluding passwords)
router.get('/:id/officers', async (req, res) => {
  try {
    const { id } = req.params;
    const officers = await User.find({ department: id, role: 'officer' }).select('-password');
    res.json(officers);
  } catch (err) {
    console.error('Get officers error:', err);
    res.status(500).json({ error: 'Failed to load officers' });
  }
});

// --- Protected Routes ---
router.use(verifyToken);

// Delete department and all officers linked to it
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Delete department
    await Department.findByIdAndDelete(id);

    // Delete all officers assigned to this department
    await User.deleteMany({ department: id, role: 'officer' });

    res.json({ message: 'Department and its officers deleted' });
  } catch (err) {
    console.error('Delete department error:', err);
    res.status(500).json({ error: 'Error deleting department' });
  }
});

router.delete('/:deptId/officers/:officerId', async (req, res) => {
  try {
    const { deptId, officerId } = req.params;

    // Check valid ObjectIds
    if (!mongoose.Types.ObjectId.isValid(deptId)) {
      return res.status(400).json({ error: 'Invalid department ID' });
    }
    if (!mongoose.Types.ObjectId.isValid(officerId)) {
      return res.status(400).json({ error: 'Invalid officer ID' });
    }

    // Check department exists
    const department = await Department.findById(deptId);
    if (!department) {
      return res.status(404).json({ error: 'Department not found' });
    }

    // Check officer exists with matching department
    const officer = await User.findOne({
      _id: officerId,
      department: deptId,
      role: 'officer',
    });

    if (!officer) {
      return res.status(404).json({ error: 'Officer not found in this department' });
    }

    // Delete officer
    await officer.deleteOne();

    res.json({ message: 'Officer removed successfully' });

  } catch (err) {
    console.error('Remove officer error:', err);
    res.status(500).json({
      error: 'Failed to remove officer',
      details: err.message,
    });
  }
});







export default router;