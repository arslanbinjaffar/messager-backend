import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/AuthService';

export const protect = (req: Request, res: Response, next: NextFunction): void => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    res.status(401).json({ message: 'No token provided' });
    return;
  }
  try {
    const decoded = AuthService.verifyToken(token);
    (req as any).userId = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};  

export const roleGuard = (roles: string[]) => (req: Request, res: Response, next: NextFunction): void => {
  // Implementation for role-based auth if needed
  next();
};