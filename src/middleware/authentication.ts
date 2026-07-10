import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import { CustomRequest } from "../index";

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.error(
    "JWT_SECRET is not defined in .env file, please add in .env file",
  );
  throw new Error("JWT_SECRET is not defined");
}

// Authentication Middleware
export const authenticateToken = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    res.status(401).json({ error: "Access token is missing" });
    return;
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      res.status(403).json({ error: "Invalid or expired token" });
      return;
    }
    (req as CustomRequest).user = decoded as any;
    next();
  });
};
