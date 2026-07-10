import express from "express";
import { prisma } from "../../db";
import { authenticateToken } from "../../middleware/authentication";
import { requireRole } from "../../middleware/role";
import { CustomRequest } from "../../index";

const router = express.Router();

// Auth middleware + role check
router.use(authenticateToken, requireRole(["STORE_OWNER"]));

// Dashboard details
router.get("/dashboard", async (req, res) => {
  try {
    const currentUser = (req as CustomRequest).user!;
    const { sortBy, sortOrder } = req.query;

    const store = await prisma.store.findUnique({
      where: { ownerId: currentUser.id },
      include: {
        ratings: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!store) {
      res.json({
        hasStore: false,
        message: "No store has been assigned to this owner yet.",
      });
      return;
    }

    const sum = store.ratings.reduce((acc, r) => acc + r.value, 0);
    const averageRating =
      store.ratings.length > 0
        ? Number((sum / store.ratings.length).toFixed(2))
        : 0;

    let customerRatings = store.ratings.map((r) => ({
      ratingId: r.id,
      value: r.value,
      createdAt: r.createdAt,
      userName: r.user.name,
      userEmail: r.user.email,
    }));

    if (sortBy) {
      const order = sortOrder === "desc" ? -1 : 1;
      customerRatings.sort((a: any, b: any) => {
        let valA = a[sortBy as string];
        let valB = b[sortBy as string];

        if (sortBy === "date") {
          valA = new Date(a.createdAt).getTime();
          valB = new Date(b.createdAt).getTime();
        }

        if (typeof valA === "string" && typeof valB === "string") {
          return valA.localeCompare(valB) * order;
        }
        return (valA > valB ? 1 : -1) * order;
      });
    }

    res.json({
      hasStore: true,
      storeName: store.name,
      averageRating,
      ratings: customerRatings,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
