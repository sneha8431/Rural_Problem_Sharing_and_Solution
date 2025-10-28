import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import fs from 'fs';
import path, { dirname } from 'path';
import { fileURLToPath } from 'url';
import bodyParser from 'body-parser';

import UserRoute from './routes/UserRoute.js';
import complaintRouter from './routes/complaintRoutes.js';
import departmentRouter from './routes/departmentRoutes.js';
import commentRoutes from './routes/commentRoutes.js';
import likeRoutes from './routes/likeRoutes.js';
import cmpRouter from './routes/fetchcomplaint.js';
import contactRoutes from './routes/contactRoutes.js';
import notificationRoute from './routes/notificationRoute.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:3000', // frontend URL
  credentials: true
}));
app.use(bodyParser.json());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Serve all uploads statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


// MongoDB connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGOURL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  }
};
connectDB();

// Uploads folder path inside server folder
const uploadsDir = path.join(__dirname, 'uploads');
console.log(uploadsDir)
// Ensure uploads folder exists inside server folder
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Routes
app.use('/api/notifications', notificationRoute); // ✅ Register notification route
app.use('/api/user', UserRoute);
app.use('/api/complaints', complaintRouter);
app.use('/api/complaints', likeRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/departments', departmentRouter);
app.use('/department/complaints', cmpRouter);
app.use('/api/contact', contactRoutes); 


// Serve uploads folder statically from inside server folder
// app.use('/uploads', express.static(uploadsDir));

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
