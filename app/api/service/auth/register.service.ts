import bcrypt from "bcrypt";
import { registerRepository } from "../../repositories/auth/register.repositories";

export const registerService = async (userData: {
  name: string;
  email: string;
  phone: string;
  password: string;
}) => {

  const hashedPassword = await bcrypt.hash(userData.password, 10);

  const user = await registerRepository({
    ...userData,
    password: hashedPassword,
  });

  return user;
};