import express from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../../db";
import {
  adminCreateUserSchema,
  adminCreateStoreSchema,
  validateRequest,
} from "../../validation";
import { authenticateToken } from "../../middleware/authentication";
import { requireRole } from "../../middleware/role";

const router = express.Router();

// Apply auth and role middleware to all admin routes
router.use(authenticateToken, requireRole(["ADMIN"]));

// Dashboard statistics route
router.get("/dashboard", async (req, res) => {
  try {
    const totalUsers = await prisma.user.count();
    const totalStores = await prisma.store.count();
    const totalRatings = await prisma.rating.count();

    res.json({
      totalUsers,
      totalStores,
      totalRatings,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Add new user
router.post("/users", async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    if (!name || !email || !password || !address || !role) {
      res.status(400).json({ error: "All fields are required" });
      return;
    }

    const validationError = validateRequest(adminCreateUserSchema, req.body);
    if (validationError) {
      res.status(400).json({ error: validationError });
      return;
    }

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
        role: role as any,
      },
    });

    const { password: _, ...userWithoutPassword } = newUser;
    res.status(201).json(userWithoutPassword);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Add new store
router.post("/stores", async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;

    if (!name || !email || !address) {
      res.status(400).json({ error: "Name, email, and address are required" });
      return;
    }

    const validationError = validateRequest(adminCreateStoreSchema, req.body);
    if (validationError) {
      res.status(400).json({ error: validationError });
      return;
    }

    const existingStore = await prisma.store.findUnique({ where: { email } });
    if (existingStore) {
      res.status(400).json({ error: "Store email is already registered" });
      return;
    }

    let parsedOwnerId: number | null = null;
    if (ownerId) {
      parsedOwnerId = Number(ownerId);
      const ownerUser = await prisma.user.findUnique({
        where: { id: parsedOwnerId },
      });
      if (!ownerUser || ownerUser.role !== "STORE_OWNER") {
        res.status(400).json({
          error: "Assigned owner must be a user with the STORE_OWNER role",
        });
        return;
      }

      // Checking if store owner already owns a store
      const alreadyOwned = await prisma.store.findUnique({
        where: { ownerId: parsedOwnerId },
      });
      if (alreadyOwned) {
        res.status(400).json({
          error: "This store owner is already assigned to another store",
        });
        return;
      }
    }

    const newStore = await prisma.store.create({
      data: {
        name,
        email,
        address,
        ownerId: parsedOwnerId,
      },
    });

    res.status(201).json(newStore);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// View store list
router.get("/stores", async (req, res) => {
  try {
    const { search, sortBy, sortOrder } = req.query;

    const stores = await prisma.store.findMany({
      include: {
        ratings: true,
      },
    });

    const storesWithRating = stores.map((store) => {
      const sum = store.ratings.reduce((acc, r) => acc + r.value, 0);
      const rating =
        store.ratings.length > 0
          ? Number((sum / store.ratings.length).toFixed(2))
          : 0;
      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        rating,
      };
    });

    let filtered = storesWithRating;
    if (search) {
      const query = (search as string).toLowerCase();
      filtered = storesWithRating.filter(
        (s) =>
          s.name.toLowerCase().includes(query) ||
          s.email.toLowerCase().includes(query) ||
          s.address.toLowerCase().includes(query),
      );
    }

    if (sortBy) {
      const order = sortOrder === "desc" ? -1 : 1;
      filtered.sort((a: any, b: any) => {
        let valA = a[sortBy as string];
        let valB = b[sortBy as string];

        if (typeof valA === "string" && typeof valB === "string") {
          return valA.localeCompare(valB) * order;
        }
        return (valA > valB ? 1 : -1) * order;
      });
    }

    res.json(filtered);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// View normal and admin users list
router.get("/users", async (req, res) => {
  try {
    const { search, role, sortBy, sortOrder } = req.query;

    const users = await prisma.user.findMany({
      where: role ? { role: role as any } : undefined,
    });

    const mappedUsers = users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      address: u.address,
      role: u.role,
    }));

    let filtered = mappedUsers;
    if (search) {
      const query = (search as string).toLowerCase();
      filtered = mappedUsers.filter(
        (u) =>
          u.name.toLowerCase().includes(query) ||
          u.email.toLowerCase().includes(query) ||
          u.address.toLowerCase().includes(query),
      );
    }

    if (sortBy) {
      const order = sortOrder === "desc" ? -1 : 1;
      filtered.sort((a: any, b: any) => {
        let valA = a[sortBy as string];
        let valB = b[sortBy as string];

        if (typeof valA === "string" && typeof valB === "string") {
          return valA.localeCompare(valB) * order;
        }
        return (valA > valB ? 1 : -1) * order;
      });
    }

    res.json(filtered);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get store owners who do not own a store yet
router.get("/owners-without-stores", async (req, res) => {
  try {
    const owners = await prisma.user.findMany({
      where: {
        role: "STORE_OWNER",
        store: null,
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });
    res.json(owners);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// View user details
router.get("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findUnique({
      where: { id: Number(id) },
      include: {
        store: {
          include: {
            ratings: true,
          },
        },
      },
    });

    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    let rating = null;
    if (user.role === "STORE_OWNER" && user.store) {
      const sum = user.store.ratings.reduce((acc, r) => acc + r.value, 0);
      rating =
        user.store.ratings.length > 0
          ? Number((sum / user.store.ratings.length).toFixed(2))
          : 0;
    }

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.address,
      role: user.role,
      rating,
      storeName: user.store?.name || null,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
