import jwt from 'jsonwebtoken';
import { UserModel } from '../models/schemas.js';

const JWT_SECRET = process.env.JWT_SECRET || 'chronomind_secret_key_123';

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);

      req.user = await UserModel.findById(decoded.id);
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'User associated with token not found' });
      }

      next();
    } catch (error) {
      console.error('JWT validation error:', error);
      return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
};

export const adminOnly = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next();
  } else {
    res.status(403).json({ success: false, message: 'Access denied, administrator role required' });
  }
};
