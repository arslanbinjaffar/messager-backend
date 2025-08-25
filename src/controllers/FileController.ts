import { Request, Response } from 'express';
import { uploadFile } from '../services/FileService';
import { upload } from '../services/FileService';

export class FileController {
  static async upload(req: Request, res: Response): Promise<void> {
    try {
      await new Promise((resolve, reject) => {
        upload.single('file')(req, res, (err) => {
          if (err) reject(err);
          else resolve(undefined);
        });
      });

      const file = req.file as Express.Multer.File;
      if (!file) {
        res.status(400).json({ message: 'No file provided' });
        return;
      }
      const url = await uploadFile(file);
      res.status(200).json({ url });
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  }
}