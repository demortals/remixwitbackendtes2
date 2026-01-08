import { Request, Response, NextFunction } from 'express';
import { Session } from 'express-session';
import { prisma } from './prisma.js';

// Extend session data
declare module 'express-session' {
  interface SessionData {
    userId?: string;
    role?: string;
  }
}

// Extend Express Request type to include user
export interface AuthedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    firstName: string | null;
    lastName: string | null;
  };
}

// Middleware to check if user is authenticated
export const requireAuth = (req: AuthedRequest, res: Response, next: NextFunction) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
  next();
};

// Middleware to check if user is admin
export const requireAdmin = async (req: AuthedRequest, res: Response, next: NextFunction) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: req.session.userId },
      select: {
        id: true,
        email: true,
        role: true,
        firstName: true,
        lastName: true
      }
    });

    if (!user || user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Admin check error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};