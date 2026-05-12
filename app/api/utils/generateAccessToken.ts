import jwt from "jsonwebtoken";

export const generateAccessToken = (
  userId: string,
  email: string,
  role: string
) => {

  return jwt.sign(
    {
      userId,
      email,
      role,
    },
    process.env.ACCESS_TOKEN_SECRET as string,
    {
      expiresIn: "15m",
    }
  );
};