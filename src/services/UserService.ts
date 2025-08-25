import { User } from '@prisma/client';
import { prisma } from '../database/db';


export class UserService {
  static async getUser(userId:string): Promise<{user: User }> {

    const user = await prisma.user.findUnique({
      where: {
        id:userId
      }
    });
    return { user };
  }
static async getAllUser(): Promise<{user: User[] }> {   

    const users = await prisma.user.findMany({
     
    });
    return users ;
  }
  

  
}