import { randomBytes } from 'crypto';
import { hash } from 'bcryptjs';

// Generate random password (8 characters)
const generatePassword = () => {
  return randomBytes(4).toString('hex');
};

// Hash password
const hashPassword = async (password) => {
  return await hash(password, 10);
};

export default {
  generatePassword,
  hashPassword
};




export const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Ensure your JWT contains the user info including role and department
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};
