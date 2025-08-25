import { Request, Response } from 'express';
import { UserService } from '../services/UserService';



export class UserController {
  static async getUser(req: Request, res: Response): Promise<void> {
    try {
        const userId=(req as any)?.userId || ""
      const user= await UserService.getUser(userId);
      res.status(200).json({user });
    } catch (error) {
      res.status(401).json({ message: (error as Error).message });
    }
  }
  static async getAllUser(req: Request, res: Response): Promise<void> {
    try {
      const users= await UserService.getAllUser();
      res.status(200).json({users});
    } catch (error) {
      res.status(401).json({ message: (error as Error).message });
    }
  }
  
}