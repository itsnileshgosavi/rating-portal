import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../../db";
import {
  signupSchema,
  changePasswordSchema,
  validateRequest,
} from "../../validation";
import { authenticateToken } from "../../middleware/authentication";
import { CustomRequest } from "../../index";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "roxiler-super-secret-key-12345";

// Normal User Signup
router.post("/signup", async (req, res) => {
  try {
    const { name, email, address, password } = req.body;

    if (!name || !email || !address || !password) {
      res.status(400).json({ error: "All fields are required" });
      return;
    }

    const validationError = validateRequest(signupSchema, req.body);
    if (validationError) {
      res.status(400).json({ error: validationError });
      return;
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      res.status(400).json({ error: "Email is already registered" });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        address,
        password: hashedPassword,
        role: "USER",
      },
    });

    const { password: _, ...userWithoutPassword } = newUser;
    res.status(201).json(userWithoutPassword);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Single Login for all
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required" });
      return;
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: "8h" },
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Change Password Route
router.post("/change-password", authenticateToken, async (req, res) => {
  try {
    const currentUser = (req as CustomRequest).user!;
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      res
        .status(400)
        .json({ error: "Old password and new password are required" });
      return;
    }

    const validationError = validateRequest(changePasswordSchema, req.body);
    if (validationError) {
      res.status(400).json({ error: validationError });
      return;
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: currentUser.id },
    });
    if (!dbUser) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    const isMatch = await bcrypt.compare(oldPassword, dbUser.password);
    if (!isMatch) {
      res.status(400).json({ error: "Incorrect old password" });
      return;
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: currentUser.id },
      data: { password: hashedNewPassword },
    });

    res.json({ message: "Password updated successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
