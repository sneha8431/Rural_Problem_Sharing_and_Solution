// middleware/adminMiddleware.js
const adminMiddleware = (req, res, next) => {
    // Check if user is authenticated and is an admin
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
  
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
  
    next();
  };
  
  export default adminMiddleware;