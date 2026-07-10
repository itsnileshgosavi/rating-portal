import express from "express";
import { CustomRequest } from "../index";

export const requireRole = (roles: string[]) => {
  return (
    req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ): void => {
    const user = (req as CustomRequest).user;
    if (!user || !roles.includes(user.role)) {
      res
        .status(403)
        .json({ error: "Unauthorized access: insufficient role permissions" });
      return;
    }
    next();
  };
};
