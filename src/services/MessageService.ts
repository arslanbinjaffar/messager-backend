import { PrismaClient, MessageType } from '@prisma/client';
import { uploadFile } from './FileService';
import { createNotification } from './NotificationService'; // Assuming NotificationService is implemented next

const prisma = new PrismaClient();

export async function sendMessage(chatId: string, senderId: string, content: string, type: MessageType = MessageType.TEXT, files?: Express.Multer.File[]) {
  let attachments: string[] = [];

  if (files && files.length > 0) { 
    attachments = await Promise.all(files.map(file => uploadFile(file)));
  }

  const message = await prisma.message.create({
    data: {
      chatId,
      senderId,
      content,
      type,
    },
  });

  // Notify participants (excluding sender)
  const participants = await prisma.chatParticipant.findMany({
    where: { chatId, NOT: { userId: senderId } },
    select: { userId: true },
  });

  // for (const { userId } of participants) {
  //   await createNotification(userId, 'NEW_MESSAGE', `New message in chat ${chatId}`, { messageId: message.id });
  // }

  return message;
}  

export async function markMessageAsRead(messageId: string, userId: string) {
  // Assuming a read receipts system, perhaps add to a readBy array
  await prisma.message.update({
    where: { id: messageId },
    data: {
      readBy: {
        push: userId,
      },
    },
  });
}  
// Add more methods as needed




export async function getChatMessages(chatId:string){
  const messages=await prisma.message.findMany({
    where:{
      chatId
    },
    include:{
      sender:true
    }, 
    orderBy:{
      createdAt:'asc'
    }
  })  
  return messages
}