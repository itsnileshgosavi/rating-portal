import express from "express";
import { prisma } from "../../db";
import { rateStoreSchema, validateRequest } from "../../validation";
import { authenticateToken } from "../../middleware/authentication";
import { requireRole } from "../../middleware/role";
import { CustomRequest } from "../../index";

const router = express.Router();

// Auth middleware + role check
router.use(authenticateToken, requireRole(["USER"]));

// View list of registered stores with user's submitted ratings
router.get("/stores", async (req, res) => {
  try {
    const currentUser = (req as CustomRequest).user!;
    const { search, sortBy, sortOrder } = req.query;

    const stores = await prisma.store.findMany({
      include: {
        ratings: true,
      },
    });

    let storesWithRating = stores.map((store) => {
      const sum = store.ratings.reduce((acc, r) => acc + r.value, 0);
      const overallRating =
        store.ratings.length > 0
          ? Number((sum / store.ratings.length).toFixed(2))
          : 0;

      const myRatingObj = store.ratings.find(
        (r) => r.userId === currentUser.id,
      );
      const myRating = myRatingObj ? myRatingObj.value : null;

      return {
        id: store.id,
        name: store.name,
        address: store.address,
        overallRating,
        myRating,
      };
    });

    if (search) {
      const query = (search as string).toLowerCase();
      storesWithRating = storesWithRating.filter(
        (s) =>
          s.name.toLowerCase().includes(query) ||
          s.address.toLowerCase().includes(query),
      );
    }

    if (sortBy) {
      const order = sortOrder === "desc" ? -1 : 1;
      storesWithRating.sort((a: any, b: any) => {
        let valA = a[sortBy as string];
        let valB = b[sortBy as string];

        if (valA === null || valA === undefined) valA = -1;
        if (valB === null || valB === undefined) valB = -1;

        if (typeof valA === "string" && typeof valB === "string") {
          return valA.localeCompare(valB) * order;
        }
        return (valA > valB ? 1 : -1) * order;
      });
    }

    res.json(storesWithRating);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Submit / modify rating
router.post("/stores/:id/rate", async (req, res) => {
  try {
    const currentUser = (req as CustomRequest).user!;
    const storeId = Number(req.params.id);
    const { value } = req.body;

    const validationError = validateRequest(rateStoreSchema, { value });
    if (validationError) {
      res.status(400).json({ error: validationError });
      return;
    }

    const parsedValue = Number(value);

    const store = await prisma.store.findUnique({ where: { id: storeId } });
    if (!store) {
      res.status(404).json({ error: "Store not found" });
      return;
    }

    // Upsert rating
    const rating = await prisma.rating.upsert({
      where: {
        userId_storeId: {
          userId: currentUser.id,
          storeId,
        },
      },
      update: {
        value: parsedValue,
      },
      create: {
        userId: currentUser.id,
        storeId,
        value: parsedValue,
      },
    });

    res.json(rating);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
