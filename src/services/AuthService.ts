import { User } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../database/db';

const JWT_SECRET = process.env.JWT_SECRET || 'secret';
const blacklist = new Set<string>();

export class AuthService {
  static async register(username: string, email: string, password: string): Promise<{ token: string; user: User }> {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { username, email, password: hashedPassword },
    });
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
    return { token, user };
  }

  static async login(email: string, password: string): Promise<{ token: string; user: User }> {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new Error('Invalid credentials');
    }
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
    return { token, user };
  }

  static logout(token: string): void {
    blacklist.add(token);
  }

  static isTokenBlacklisted(token: string): boolean {
    return blacklist.has(token);
  }

  static verifyToken(token: string): any {
    if (this.isTokenBlacklisted(token)) throw new Error('Token invalidated');
    return jwt.verify(token, JWT_SECRET);
  }
}