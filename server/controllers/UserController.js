  import User from '../models/User.js';
  import bcrypt from 'bcryptjs';
  import jwt from 'jsonwebtoken';
  import nodemailer from 'nodemailer';
  import dotenv from 'dotenv';
  import asyncHandler from 'express-async-handler';
  import crypto from 'crypto';
  // import protect  from '../middleware/protect.js';

  dotenv.config();

  // Email transporter configuration
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL,
      pass: process.env.APP_PASSWORD,
    },
  });

  transporter.verify((error) => {
    if (error) {
      console.error('SMTP Connection Error:', error);
    } else {
      console.log('SMTP Server is ready to send emails');
    }
  });

  // Helper function to send emails
  const sendEmail = async (to, subject, html) => {
    try {
      const mailOptions = {
        from: `"Your App" <${process.env.EMAIL}>`,
        to,
        subject,
        html,
      };
      await transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Email sending error:', error);
    }
  };

  export const registerUser = async (req, res) => {
    try {
      const { name, email, password, role } = req.body;

      if (!name || !email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Please provide all required fields',
        });
      }

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Email already registered',
        });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // // For admin registration, set isApproved to false
      // const isApproved = role === 'admin' ? false : true;

      const newUser = new User({
        name,
        email,
        password,
        role,
        isApproved: role === 'admin' ? false : true,
      });
      await newUser.save();

      const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE,
      });

      // Send different emails based on user role
      if (role === 'admin') {
        await sendEmail(
          email,
          'Admin Registration Pending Approval',
          `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2e7d32;">Welcome ${name}!</h2>
            <p>Thank you for registering as an admin. Your account is pending approval.</p>
            <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin-top: 20px;">
              <h3 style="color: #333;">Your Account Details:</h3>
              <p><strong>Name:</strong> ${name}</p>
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>Status:</strong> Pending Approval</p>
            </div>
            <p style="margin-top: 20px;">You will receive another email once your admin access is approved.</p>
          </div>
          `
        );
      } else {
        await sendEmail(
          email,
          'Registration Successful',
          `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2e7d32;">Welcome ${name}!</h2>
            <p>Thank you for registering with us. Your account has been successfully created.</p>
            <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin-top: 20px;">
              <h3 style="color: #333;">Your Account Details:</h3>
              <p><strong>Name:</strong> ${name}</p>
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>Account Type:</strong> ${role || 'User'}</p>
            </div>
            <p style="margin-top: 20px;">You can now login to your account and start using our services.</p>
          </div>
          `
        );
      }

      return res.status(201).json({
        success: true,
        message: role === 'admin'
          ? 'Admin registration submitted for approval'
          : 'Registration successful! Confirmation email sent.',
        token,
        user: {
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          isApproved: newUser.isApproved,
        },
      });
    } catch (error) {
      console.error('Registration error:', error);
      return res.status(500).json({
        success: false,
        message: 'Registration failed',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  };




  export const loginUser = async (req, res) => {
    try {
      const { email, password } = req.body;
      console.log('Login request:', { email, password }); // Log incoming credentials

      const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
      console.log('User found:', user); // Log user from DB

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password',
        });
      }


      console.log('Stored hash:', user.password); // Log stored hash

      const isMatch = await bcrypt.compare(password, user.password);
      console.log('Password match result:', isMatch); // Log comparison result

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password',
        });
      }

      

      // Check admin approval
      if (user.role && user.role.toLowerCase() === 'admin' && !user.isApproved) {
        return res.status(403).json({
          success: false,
          message: 'Admin access not yet approved',
        });
      }
      

       // Check if officer has department assigned
    if (user.role.toLowerCase() === 'officer' && !user.department) {
      return res.status(403).json({
        success: false,
        message: 'Officer account not properly configured - missing department',
      });
    }

      
      // Generate JWT token
      const token = jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      // Prepare user data for response
      const userData = user.toObject();
      delete userData.password;

      res.status(200).json({
        success: true,
        message: 'Login successful',
        token,
        user: {
          ...userData,
          id: userData._id,
          department: userData.department || null
        }
      });
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({
        success: false,
        message: 'Something went wrong during login',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined,
      });
    }
  };




  import { sendResetCodeEmail } from '../utils/sendEmail.js';

  // 1. Send reset code
  export const sendResetCode = async (req, res) => {
    const { email } = req.body;
    try {
      const user = await User.findOne({ email });
      if (!user) return res.status(404).json({ message: 'User not found' });
  
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      user.resetCode = code;
      user.resetCodeExpiry = Date.now() + 10 * 60 * 1000; // 10 minutes
      await user.save();
  
      await sendResetCodeEmail(email, code); // ✅ Call the sendResetCodeEmail here
  
      res.status(200).json({ message: 'Verification code sent to email' });
    } catch (error) {
      console.error('Error sending code:', error);
      res.status(500).json({ message: 'Server error' });
    }
  };
  
  // 2. Reset password using code
  export const forgotPassword = async (req, res) => {
    const { email, code, newPassword, confirmPassword } = req.body;
  
    if (!email || !code || !newPassword || !confirmPassword) {
      return res.status(400).json({ message: 'All fields are required' });
    }
  
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }
  
    try {
      const user = await User.findOne({ email });
   
      if (!user || user.resetCode !== code || Date.now() > user.resetCodeExpiry) {
        return res.status(400).json({ message: 'Invalid or expired code' });
      }
      console.log('User found:', user); // Log user from DB
      console.log('Reset code:', user.resetCode); // Log reset code for debugging
      console.log('Reset code expiry:', user.resetCodeExpiry); // Log expiry time for debugging

      user.password = newPassword;
      console.log('New password hashed successfully'); // Log successful hashing
      user.resetCode = undefined;
      user.resetCodeExpiry = undefined;
      await user.save();
  
      res.status(200).json({ message: 'Password reset successful' });
    } catch (error) {
      console.error('Error resetting password:', error);
      res.status(500).json({ message: 'Server error' });
    }
  };