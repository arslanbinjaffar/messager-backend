import { Request, Response } from 'express';
import { AuthService } from '../services/AuthService';
import { z } from 'zod';

const registerSchema = z.object({
  username: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(8),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export class AuthController {
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const { username, email, password } = registerSchema.parse(req.body);
      const { token, user } = await AuthService.register(username, email, password);
      res.status(201).json({ token, user });
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = loginSchema.parse(req.body);
      const { token, user } = await AuthService.login(email, password);
      res.status(200).json({ token, user });
    } catch (error) {
      res.status(401).json({ message: (error as Error).message });
    }
  }

  static logout(req: Request, res: Response): void {
    const token = req.headers.authorization?.split(' ')[1];
    if (token) {
      AuthService.logout(token);
      res.status(200).json({ message: 'Logged out successfully' });
    } else {
      res.status(400).json({ message: 'No token provided' });
    }
  }
}