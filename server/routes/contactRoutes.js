import express from 'express';
import { submitMessage, getAllMessages, verifyAdmin } from '../controllers/contactController.js';


const router = express.Router();

router.post('/submit', submitMessage);
router.get('/all', verifyAdmin, getAllMessages); // Only admin can access

export default router;
