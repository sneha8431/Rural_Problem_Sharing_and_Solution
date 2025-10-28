import ContactMessage from '../models/ContactMessage.js';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const submitMessage = async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    const newMessage = new ContactMessage({ name, email, phone, subject, message });
    await newMessage.save();

    res.status(201).json({ message: 'Message submitted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
};

export const getAllMessages = async (req, res) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
};



export const verifyAdmin = async (req, res, next) => {
    const authHeader = req.headers.authorization;
  
    if (authHeader && authHeader.startsWith('Bearer')) {
      const token = authHeader.split(' ')[1];
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);
  
        if (!user || user.role !== 'admin') {
          return res.status(401).json({ error: 'Not authorized as admin' });
        }
  
        req.user = user; // attach user to request
        next();
      } catch (err) {
        return res.status(401).json({ error: 'Invalid or expired token' });
      }
    } else {
      return res.status(401).json({ error: 'No token provided' });
    }
  };