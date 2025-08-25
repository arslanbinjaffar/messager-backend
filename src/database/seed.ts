import { prisma } from "./db";
import { hash } from "bcrypt";
const AdminAcess = async () => {
  try {
    const admin = await prisma.user.findUnique({
      where: {
        email: "admin@quicklegals.com",
      },
    });
    if (admin) {
      console.log("Admin already exists");
      return admin;
    }
    const createdAdmin = await prisma.user.create({
      data: {
        email: "admin@quicklegals.com",
        password: await hash("admin123", 10),
        role: "ADMIN",
        name: "Admin",
        PhoneNumber: "1234567890",
      },
    });
    console.log(createdAdmin, "created sucessfully");
    return createdAdmin;
  } catch (error) {
    console.log(error, "something went wrong");
  }
};

AdminAcess();
